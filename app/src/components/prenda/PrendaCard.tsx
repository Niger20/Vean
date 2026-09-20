import styles from './PrendaCard.module.css';

export interface Prenda {
  id: number;
  subcategoriaid: number;
  estado: 'UPLOADING' | 'PROCESSING' | 'READY' | 'FAILED';
  imageUrl: string;
  formalidad: number | null;
  climas: string[];
  vecesusada: number;
  patron: 'LISO' | 'RAYA' | 'CUADRO' | 'ESTAMPADO' | null;
  material: string | null;
  colorprimariolab: number[];
  colorprimariohsl: number[];
  colorsecundariolab: number[];
  esneutro: boolean | null;
  calidadrecorte: number | null;
  origenatributos: Record<string, string> | null;
}

interface PrendaCardProps {
  prenda: Prenda;
  nombreSubcategoria: string;
  nombreCategoria: string;
  onAbrirFicha: (prenda: Prenda) => void;
}

const ETIQUETA_CLIMA: Record<string, string> = {
  CALOR: 'Calor',
  LLUVIA: 'Lluvia',
  FRESCO: 'Fresco',
};

const ICONO_CLIMA: Record<string, string> = {
  CALOR: 'wb_sunny',
  LLUVIA: 'water_drop',
  FRESCO: 'air',
};

export function PrendaCard({ prenda, nombreSubcategoria, nombreCategoria, onAbrirFicha }: PrendaCardProps) {
  const abrirFicha = () => onAbrirFicha(prenda);

  if (prenda.estado !== 'READY') {
    return (
      <article className={styles.card} onClick={abrirFicha} role="button" tabIndex={0}>
        <div className={styles.imageWrap}>
          <div className={styles.processing}>
            <span className={`material-symbols-outlined ${styles.processingIcon}`}>autorenew</span>
            <span>{prenda.estado === 'FAILED' ? 'Fallo el procesamiento' : 'Procesando...'}</span>
          </div>
        </div>
        <div className={styles.info}>
          <span className={styles.categoria}>{nombreCategoria}</span>
          <h3 className={styles.nombre}>{nombreSubcategoria}</h3>
        </div>
      </article>
    );
  }

  const clima = prenda.climas[0];

  return (
    <article className={styles.card} onClick={abrirFicha} role="button" tabIndex={0}>
      <div className={styles.imageWrap}>
        {prenda.vecesusada > 0 && <span className={styles.badge}>{prenda.vecesusada}x usado</span>}
        <button className={styles.botonFicha} aria-label="Ver ficha de la prenda" type="button" tabIndex={-1}>
          <span className="material-symbols-outlined">tune</span>
        </button>
        <img className={styles.image} src={prenda.imageUrl} alt={nombreSubcategoria} />
      </div>
      <div className={styles.info}>
        <span className={styles.categoria}>{nombreCategoria}</span>
        <h3 className={styles.nombre}>{nombreSubcategoria}</h3>
        <div className={styles.metaRow}>
          {prenda.formalidad && (
            <span className={styles.formalidad} aria-label={`Formalidad ${prenda.formalidad} de 5`}>
              {'•'.repeat(prenda.formalidad)}
              <span className={styles.formalidadVacia}>{'•'.repeat(5 - prenda.formalidad)}</span>
            </span>
          )}
          {clima && (
            <span className={styles.clima}>
              <span className={`material-symbols-outlined ${styles.climaIcono}`}>{ICONO_CLIMA[clima]}</span>
              {ETIQUETA_CLIMA[clima]}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
