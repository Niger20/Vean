import type { Outfit, SenalFeedback } from './types';
import styles from './OutfitCarousel.module.css';

interface OutfitCarouselProps {
  outfits: Outfit[];
  enviando: number | null;
  enviados: Record<number, SenalFeedback>;
  onFeedback: (outfitId: number, senal: SenalFeedback) => void;
  onExpandir: (outfit: Outfit) => void;
}

const SLOT_ORDEN = ['top', 'bottom', 'abrigo', 'calzado', 'accesorio'];

const SLOT_ETIQUETA: Record<string, string> = {
  top: 'Arriba',
  bottom: 'Abajo',
  abrigo: 'Abrigo',
  calzado: 'Calzado',
  accesorio: 'Accesorio',
};

const EXPLICACION_REGLA: Record<string, string> = {
  armoniaColor: 'los colores combinan',
  contrasteLuminosidad: 'buen contraste de tonos',
  coherenciaFormalidad: 'la formalidad es pareja',
  ajusteOcasion: 'encaja con la ocasion',
  aptitudClima: 'es apto para el clima',
  equilibrioPatrones: 'los patrones no compiten entre si',
  novedad: 'no lo has usado mucho ultimamente',
};

function explicar(desglose: Record<string, number>): string {
  const mejores = Object.entries(desglose)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 2)
    .map(([clave]) => EXPLICACION_REGLA[clave] ?? clave);
  return mejores.length > 0 ? `Porque ${mejores.join(' y ')}` : '';
}

const ACCIONES: { senal: SenalFeedback; icono: string; etiqueta: string }[] = [
  { senal: 'LIKE', icono: 'thumb_up', etiqueta: 'Me gusta' },
  { senal: 'GUARDADO', icono: 'bookmark', etiqueta: 'Guardar' },
  { senal: 'USADO', icono: 'check_circle', etiqueta: 'Lo use hoy' },
  { senal: 'OMITIDO', icono: 'close', etiqueta: 'No me convence' },
];

export function OutfitCarousel({ outfits, enviando, enviados, onFeedback, onExpandir }: OutfitCarouselProps) {
  if (outfits.length === 0) return null;

  return (
    <div className={styles.grid}>
      {outfits.map((outfit) => {
        const prendas = [...outfit.prendas].sort((a, b) => SLOT_ORDEN.indexOf(a.slot) - SLOT_ORDEN.indexOf(b.slot));
        const senalEnviada = enviados[outfit.id];

        return (
          <article key={outfit.id} className={styles.card}>
            <div
              className={styles.expandible}
              onClick={() => onExpandir(outfit)}
              role="button"
              tabIndex={0}
              aria-label="Ver detalle del outfit"
            >
              <div className={styles.puntaje}>{Math.round(outfit.puntaje)}</div>
              <button className={styles.botonExpandir} type="button" tabIndex={-1} aria-hidden="true">
                <span className="material-symbols-outlined">open_in_full</span>
              </button>

              <div className={styles.prendas}>
                {prendas.map((p) => (
                  <div key={p.id} className={styles.prendaSlot}>
                    <img className={styles.prendaImg} src={p.imageUrl} alt={SLOT_ETIQUETA[p.slot] ?? p.slot} />
                    <span className={styles.prendaLabel}>{SLOT_ETIQUETA[p.slot] ?? p.slot}</span>
                  </div>
                ))}
              </div>

              <p className={styles.explicacion}>{explicar(outfit.desglose)}</p>
            </div>

            <div className={styles.acciones}>
              {ACCIONES.map((a) => (
                <button
                  key={a.senal}
                  type="button"
                  className={`${styles.accionBoton} ${senalEnviada === a.senal ? styles.accionActiva : ''}`}
                  disabled={enviando === outfit.id}
                  onClick={() => onFeedback(outfit.id, a.senal)}
                  aria-label={a.etiqueta}
                >
                  <span className="material-symbols-outlined">{a.icono}</span>
                </button>
              ))}
            </div>
          </article>
        );
      })}
    </div>
  );
}
