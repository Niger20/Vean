import { OutfitPuntuado } from './puntuar-outfit';

const LAMBDA_DEFECTO = 35;
const TOPE_APARICIONES_POR_PRENDA = 3;
const UMBRAL_USO_BAJO = 1;

function idsDe(o: OutfitPuntuado): Set<number> {
  return new Set(o.candidato.prendas.map((p) => p.id));
}

function jaccard(a: Set<number>, b: Set<number>): number {
  let interseccion = 0;
  for (const id of a) if (b.has(id)) interseccion++;
  const union = a.size + b.size - interseccion;
  return union === 0 ? 0 : interseccion / union;
}

/**
 * Etapa 3 del motor: selecciona `cantidad` propuestas del ranking con MMR
 * (maximal marginal relevance) para que no sean la misma combinacion con
 * el zapato cambiado. Ademas aplica dos restricciones de presentacion:
 * ninguna prenda aparece en mas de `TOPE_APARICIONES_POR_PRENDA` propuestas,
 * y si es posible al menos una usa una prenda poco usada ("rescatar algo
 * del fondo del closet").
 */
export function diversificar(
  puntuados: OutfitPuntuado[],
  cantidad: number,
  lambda: number = LAMBDA_DEFECTO,
): OutfitPuntuado[] {
  const restantes = [...puntuados].sort((a, b) => b.puntaje - a.puntaje);
  const elegidos: OutfitPuntuado[] = [];
  const idsElegidos: Set<number>[] = [];
  const usosPorPrenda = new Map<number, number>();

  while (elegidos.length < cantidad && restantes.length > 0) {
    let mejorIdx = -1;
    let mejorValor = -Infinity;

    for (let i = 0; i < restantes.length; i++) {
      const candidato = restantes[i];
      const ids = idsDe(candidato);
      const excedeTope = [...ids].some((id) => (usosPorPrenda.get(id) ?? 0) >= TOPE_APARICIONES_POR_PRENDA);
      if (excedeTope) continue;

      const maxSimilitud = idsElegidos.length === 0 ? 0 : Math.max(...idsElegidos.map((e) => jaccard(ids, e)));
      const valor = candidato.puntaje - lambda * maxSimilitud;
      if (valor > mejorValor) {
        mejorValor = valor;
        mejorIdx = i;
      }
    }

    if (mejorIdx === -1) break; // todo lo que queda excede el tope de apariciones

    const [elegido] = restantes.splice(mejorIdx, 1);
    elegidos.push(elegido);
    idsElegidos.push(idsDe(elegido));
    idsDe(elegido).forEach((id) => usosPorPrenda.set(id, (usosPorPrenda.get(id) ?? 0) + 1));
  }

  return rescatarUsoBajo(elegidos, restantes);
}

/** Si ninguna propuesta elegida usa una prenda poco usada, intenta meter una que si lo haga. */
function rescatarUsoBajo(elegidos: OutfitPuntuado[], descartados: OutfitPuntuado[]): OutfitPuntuado[] {
  if (elegidos.length === 0) return elegidos;

  const tieneUsoBajo = (o: OutfitPuntuado) => o.candidato.prendas.some((p) => p.vecesusada <= UMBRAL_USO_BAJO);
  if (elegidos.some(tieneUsoBajo)) return elegidos;

  const candidato = descartados.filter(tieneUsoBajo).sort((a, b) => b.puntaje - a.puntaje)[0];
  if (!candidato) return elegidos;

  const conReemplazo = [...elegidos];
  conReemplazo[conReemplazo.length - 1] = candidato;
  return conReemplazo;
}
