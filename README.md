# Vean

Generador de outfits. Ver el plan técnico completo en
[`Generador de Outfits — Plan Técnico y Propuesta.md`](./Generador%20de%20Outfits%20—%20Plan%20Técnico%20y%20Propuesta.md).

## Estructura

- `api/` — Node 22 + TypeScript + Express 5 + Prisma 7 (Clean Architecture: `domain` / `infrastructure` / `presentation`).
- `app/` — React 19 + Vite + TypeScript + React Router 7.
- `services/vision/` — worker Python (FastAPI + `rembg`) para remoción de fondo. Corre en su propio contenedor.

Dos carpetas independientes, no un monorepo: `api/` sirve el build de `app/` bajo un solo origen y un solo despliegue.

## Arrancar el proyecto (cada vez que te sientes a trabajar)

Con todo ya instalado y configurado (ver "Desarrollo local" abajo si es la primera vez), el orden es:

```bash
# 1. Tu contenedor de Postgres (si no lo dejas corriendo siempre)
docker start Postgre

# 2. El worker de vision — tarda ~30-60s en arrancar (carga el modelo en CPU),
#    y SIN esto las prendas se quedan atascadas en "Fallo el procesamiento"
docker start vean-vision
# si el contenedor no existe todavia (primera vez):
# docker run -d --name vean-vision -p 8000:8000 vean-vision

# 3. API + worker de procesamiento de prendas + frontend, todo junto
npm run dev
```

Abre `http://localhost:5173`. Para apagar todo: `Ctrl+C` en la terminal de `npm run dev`, y `docker stop vean-vision`.

## Desarrollo local (primera vez)

1. Instalar dependencias:

   ```bash
   npm run install:all
   ```

2. Copiar `api/.env.example` a `api/.env` y completar `DATABASE_URL` con tu Postgres (contenedor propio en desarrollo, Neon en producción).

3. Generar el cliente de Prisma y aplicar migraciones:

   ```bash
   cd api && npm run prisma:generate && npm run prisma:migrate
   ```

4. Construir la imagen del worker de visión (una sola vez):

   ```bash
   docker build -t vean-vision -f services/vision/Dockerfile services/vision
   ```

5. De aquí en adelante, seguir los pasos de "Arrancar el proyecto" arriba.

## Build de producción (un solo servidor)

```bash
npm run build
npm start          # API
npm run start:worker   # worker de procesamiento, proceso aparte
```

`npm run build` compila `app/`, copia el resultado a `api/public/` y compila `api/`. Express sirve la API bajo `/api` y el SPA en todo lo demás. El worker (`start:worker`) es un proceso independiente que consume la cola `prenda.procesar` — en Railway corre como un segundo servicio dentro del mismo proyecto.

## Worker de visión (recorte de fondo)

Expone `POST /remove` (recibe una imagen, devuelve PNG con alfa) y `GET /health` en `http://localhost:8000`. El modelo (`isnet-general-use`) queda horneado en la imagen desde el build, pero el contenedor igual tarda ~30-60s en arrancar (carga del modelo en memoria en CPU) — es normal, no es un error. **Si no está corriendo, cualquier prenda subida se queda en "Fallo el procesamiento".**

También se puede levantar junto con `api` y `worker` vía `docker compose up` (usa `docker-compose.yml`), pero durante desarrollo local es mas simple manejarlo suelto con `docker start/run vean-vision` como en "Arrancar el proyecto".

## Pipeline de procesamiento de prenda

Al confirmar una subida, `api/` encola un job `prenda.procesar` en `pg-boss`. El worker (`api/src/worker.ts`) lo consume y: descarga el original de R2, lo normaliza (EXIF, sRGB), llama al worker de visión para remover el fondo, recorta al bounding box del alfa con 4% de margen, calcula `calidadrecorte`, extrae color (K-means en LAB) y patrón, sube `cutout.webp` y `thumb.webp`, y marca la prenda `READY` con esos atributos (o `FAILED` si algo falla, sin dejar el registro a medias). Todo corregible después desde la ficha de la prenda (`PUT /api/prendas/:id/atributos`).

## Motor de outfits

`POST /api/outfits/generate` (body: `ocasion`, `clima`, `cantidad` opcional 1-10) corre las tres etapas puras de `api/src/domain/use-cases/outfit/scoring/` — sin Prisma ni Express, solo con pruebas unitarias (`npm test` en `api/`):

1. **`generar-candidatos.ts`** — producto cartesiano top × bottom × (abrigo/calzado/accesorio opcionales), podado con filtros duros (clima, distancia de formalidad a la ocasión, vetos, repetición reciente).
2. **`puntuar-outfit.ts`** + **`reglas.ts`** — puntaje 0-100 como suma ponderada de siete reglas puras (armonía de color, contraste de luminosidad, coherencia de formalidad, ajuste a la ocasión, aptitud al clima, equilibrio de patrones, novedad). Los pesos viven en `Preferencia.pesos` (fila creada con los valores globales por defecto la primera vez que un usuario genera outfits).
3. **`diversificar.ts`** — selección voraz con penalización por similitud (MMR) para que las propuestas no sean la misma combinación con el zapato cambiado, más las restricciones de que ninguna prenda aparezca en más de 3 propuestas y de rescatar una prenda poco usada cuando es posible.

Cada propuesta se guarda como `Outfit` + `OutfitItem` (con `puntaje` y `desglose` por regla, para poder explicarle al usuario por qué se sugirió). `GET /api/outfits` lista lo generado, `GET /api/outfits/guardados` filtra por los que tienen feedback `GUARDADO`, `GET /api/outfits/:id` trae uno solo (usado para sondear si ya tiene flat-lay) y `POST /api/outfits/:id/feedback` registra la señal (`LIKE`, `GUARDADO`, `USADO`, etc.); un `USADO` incrementa `vecesusada` y actualiza `ultimouso` de cada prenda del outfit, y cada señal mueve los pesos del usuario (ver "Personalización" abajo).

### Prendas base (anclar prendas)

`POST /api/outfits/generate` acepta `prendasAncladas?: number[]` — ids de prendas que el usuario fijó a mano desde el panel "Elegir prendas base" del Generador. En `generar-candidatos.ts`, una prenda anclada reemplaza por completo las opciones normales de su slot: no pasa por los filtros duros de clima/formalidad/repetición reciente (el usuario ya decidió que la quiere) y, si su slot es opcional (abrigo/calzado/accesorio), deja de serlo — el outfit no puede omitirla. Los vetos de pares siguen aplicando incluso entre dos prendas ancladas. Si no se ancla nada, el comportamiento es exactamente el de antes.

## Flat-lay del outfit

Al guardar cada propuesta, `GenerateOutfits` encola un job `outfit.render` (mismo patrón que `prenda.procesar`). El worker lo consume con `RenderizarOutfit`, que arma la clave de caché `u/{usuarioid}/outfits/composite/{sha256(prendaIds ordenados)}-v{rendererVersion}.webp` — si ya existe en R2 no se vuelve a componer, así que regenerar el mismo outfit muchas veces no cuesta nada. Si no existe, `FlatLayRenderer` (`api/src/infrastructure/rendering/flatlay.renderer.impl.ts`) compone con `sharp` un lienzo de 1080×1350: cada slot tiene una caja fija (con traslape intencional entre abrigo/top y entre top/bottom, como en una prenda real), cada recorte se escala preservando aspecto y lleva una sombra suave (alfa desenfocado, desplazado 8px, opacidad 0.18), y el fondo se deriva del matiz del top a saturación 0.06 / luminosidad 0.94. Si el render falla, el outfit se queda sin `objectkeycomposite` y el frontend muestra la grilla de prendas sueltas en vez de romperse.

En el frontend, `OutfitDetalleModal` sondea `GET /api/outfits/:id` cada 2s (hasta 8 intentos) si abre el detalle antes de que el composite esté listo, y muestra el flat-lay como imagen principal en cuanto aparece.

## Personalización

Lo único que cambia por usuario son los siete pesos de `Preferencia.pesos` y una lista de vetos — nada de eso vive en el motor de scoring, que sigue siendo el mismo para todos.

- **Presets de onboarding** (`domain/entitites/preferencia.entity.ts`): 6 perfiles de estilo (clásico, casual, deportivo, arreglado, minimalista, colorido), cada uno una variación del vector por defecto. `POST /api/preferencias/perfil` combina de 1 a 3 perfiles (promedio + `clipYRenormalizar`).
- **Diez pares A/B**: `GET /api/preferencias/onboarding/par` genera dos outfits reales del clóset del usuario (sin guardarlos como `Outfit`) y `POST /api/preferencias/onboarding/elegir` mueve los pesos como si el ganador hubiera recibido un `LIKE`. El endpoint acepta `?excluir=id-id,id-id` (claves de combinaciones ya mostradas en la sesión de onboarding) y sortea el par entre el top ~40% de candidatos restantes — sin esto, con pesos que apenas se mueven entre rondas, siempre salía el mismo par.
- **Aprendizaje por feedback** (`domain/use-cases/outfit/scoring/aprendizaje.ts`): cada señal en `POST /api/outfits/:id/feedback` aplica la regla tipo perceptrón `w_r += η·s·y·(f_r(o) - f̄(o))` sobre el `desglose` ya guardado en el outfit, acotado a `[0.02, 0.45]` y renormalizado. Tope de 20 actualizaciones de pesos por día (el feedback en sí siempre se registra).
- **Colores vetados** (`domain/use-cases/outfit/scoring/colores-vetados.ts`): al tercer descarte (`OMITIDO`/`DISLIKE`) de un outfit con el mismo matiz (±15°), ese rango queda vetado y resta 25 puntos fijos a cualquier outfit futuro que lo incluya — es una penalización aparte, no una de las siete reglas ponderadas.
- **Propuesta exploratoria**: en cada generación, una de las propuestas sale siempre de los pesos globales por defecto (no de los del usuario), salvaguarda contra el colapso de diversidad si los pesos convergen demasiado.
- **Ajuste manual** (`PUT /api/preferencias`, pantalla "Mi estilo"): reusa las mismas invariantes de acotamiento y renormalización; `POST /api/preferencias/reiniciar` vuelve al preset del perfil elegido.
- **Vetos explícitos entre prendas** (`VetosPanel.tsx` en "Mi estilo"): `POST /api/preferencias/vetos` y `DELETE /api/preferencias/vetos` (body `{prendaIdA, prendaIdB}`) agregan o quitan un par de `paresvetados` — simétrico (`mismoVetoPar` en `preferencia.entity.ts` trata A-B y B-A como el mismo veto) e idempotente. `GET /api/preferencias` devuelve `paresvetadosDetalle` con la imagen de cada prenda ya resuelta, para no tener que hidratarlas aparte en el frontend. El motor ya respetaba `paresvetados` como filtro duro desde la Fase 4; esto solo agrega la pantalla para crearlos a mano.

**Pendiente, fuera de esta fase**: la señal implícita "pasó de largo en la lista" (tabla de señales del plan técnico, peso 0.15) no está implementada — requeriría trackear impresiones/scroll, no solo acciones explícitas.

## Roadmap

Ver la sección "Roadmap y decisiones abiertas" del plan técnico. Fase actual: **6 — Personalización**, completada.
