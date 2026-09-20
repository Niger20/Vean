import type { OpcionOnboarding } from './types';
import styles from './OnboardingPar.module.css';

interface OnboardingParProps {
  ronda: number;
  rondasTotal: number;
  a: OpcionOnboarding;
  b: OpcionOnboarding;
  enviando: boolean;
  onElegir: (opcion: OpcionOnboarding) => void;
}

const SLOT_ORDEN = ['top', 'bottom', 'abrigo', 'calzado', 'accesorio'];

export function OnboardingPar({ ronda, rondasTotal, a, b, enviando, onElegir }: OnboardingParProps) {
  const tarjeta = (opcion: OpcionOnboarding, etiqueta: string) => {
    const prendas = [...opcion.prendas].sort((x, y) => SLOT_ORDEN.indexOf(x.slot) - SLOT_ORDEN.indexOf(y.slot));

    return (
      <button type="button" className={styles.tarjeta} disabled={enviando} onClick={() => onElegir(opcion)}>
        <span className={styles.tarjetaEtiqueta}>{etiqueta}</span>
        <div className={styles.prendas}>
          {prendas.map((p) => (
            <img key={p.id} className={styles.prendaImg} src={p.imageUrl} alt={p.slot} />
          ))}
        </div>
      </button>
    );
  };

  return (
    <div className={styles.contenedor}>
      <div className={styles.progreso}>
        <span className={styles.progresoTexto}>
          Comparacion {ronda + 1} de {rondasTotal}
        </span>
        <div className={styles.barra}>
          <div className={styles.barraRelleno} style={{ width: `${(ronda / rondasTotal) * 100}%` }} />
        </div>
      </div>

      <p className={styles.pregunta}>¿Cual de estos dos te pondrias?</p>

      <div className={styles.opciones}>
        {tarjeta(a, 'A')}
        {tarjeta(b, 'B')}
      </div>
    </div>
  );
}
