import type { Clima, Ocasion } from './types';
import styles from './ContextoBar.module.css';

interface ContextoBarProps {
  ocasion: Ocasion;
  clima: Clima;
  generando: boolean;
  onOcasionChange: (ocasion: Ocasion) => void;
  onClimaChange: (clima: Clima) => void;
  onGenerar: () => void;
}

const OCASIONES: { valor: Ocasion; etiqueta: string }[] = [
  { valor: 'CASA', etiqueta: 'Casa' },
  { valor: 'ESTUDIO', etiqueta: 'Estudio' },
  { valor: 'TRABAJO', etiqueta: 'Trabajo' },
  { valor: 'SALIDA', etiqueta: 'Salida' },
  { valor: 'DEPORTE', etiqueta: 'Deporte' },
  { valor: 'FORMAL', etiqueta: 'Formal' },
];

const CLIMAS: { valor: Clima; etiqueta: string; icono: string }[] = [
  { valor: 'CALOR', etiqueta: 'Calor', icono: 'wb_sunny' },
  { valor: 'FRESCO', etiqueta: 'Fresco', icono: 'air' },
  { valor: 'LLUVIA', etiqueta: 'Lluvia', icono: 'water_drop' },
];

export function ContextoBar({ ocasion, clima, generando, onOcasionChange, onClimaChange, onGenerar }: ContextoBarProps) {
  return (
    <div className={styles.bar}>
      <div className={styles.section}>
        <span className={styles.label}>Ocasion</span>
        <div className={styles.pills}>
          {OCASIONES.map((o) => (
            <button
              key={o.valor}
              type="button"
              className={`${styles.pill} ${ocasion === o.valor ? styles.pillActive : ''}`}
              onClick={() => onOcasionChange(o.valor)}
            >
              {o.etiqueta}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.section}>
        <span className={styles.label}>Clima</span>
        <div className={styles.pills}>
          {CLIMAS.map((c) => (
            <button
              key={c.valor}
              type="button"
              className={`${styles.pill} ${clima === c.valor ? styles.pillActive : ''}`}
              onClick={() => onClimaChange(c.valor)}
            >
              <span className="material-symbols-outlined">{c.icono}</span>
              {c.etiqueta}
            </button>
          ))}
        </div>
      </div>

      <button type="button" className={styles.generarButton} disabled={generando} onClick={onGenerar}>
        <span className="material-symbols-outlined">auto_awesome</span>
        {generando ? 'Generando...' : 'Generar outfits'}
      </button>
    </div>
  );
}
