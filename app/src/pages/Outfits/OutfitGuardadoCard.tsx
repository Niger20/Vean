import type { Outfit } from '../Generator/types';
import styles from './OutfitGuardadoCard.module.css';

interface OutfitGuardadoCardProps {
  outfit: Outfit;
  onAbrir: (outfit: Outfit) => void;
}

const SLOT_ORDEN = ['top', 'bottom', 'abrigo', 'calzado', 'accesorio'];

const OCASION_ETIQUETA: Record<string, string> = {
  CASA: 'Casa',
  TRABAJO: 'Trabajo',
  ESTUDIO: 'Estudio',
  SALIDA: 'Salida',
  FORMAL: 'Formal',
  DEPORTE: 'Deporte',
};

export function OutfitGuardadoCard({ outfit, onAbrir }: OutfitGuardadoCardProps) {
  const prendas = [...outfit.prendas].sort((a, b) => SLOT_ORDEN.indexOf(a.slot) - SLOT_ORDEN.indexOf(b.slot));

  return (
    <article className={styles.card} onClick={() => onAbrir(outfit)} role="button" tabIndex={0}>
      <div className={styles.puntaje}>{Math.round(outfit.puntaje)}</div>

      {outfit.compositeUrl ? (
        <img className={styles.composite} src={outfit.compositeUrl} alt="Flat-lay del outfit" />
      ) : (
        <div className={styles.prendas}>
          {prendas.map((p) => (
            <img key={p.id} className={styles.prendaImg} src={p.imageUrl} alt={p.slot} />
          ))}
        </div>
      )}

      <span className={styles.etiqueta}>{OCASION_ETIQUETA[outfit.ocasion] ?? outfit.ocasion}</span>
    </article>
  );
}
