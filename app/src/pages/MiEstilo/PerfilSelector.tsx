import { useState } from 'react';
import type { PerfilEstilo } from './types';
import styles from './PerfilSelector.module.css';

interface PerfilSelectorProps {
  guardando: boolean;
  onConfirmar: (perfiles: PerfilEstilo[]) => void;
}

const PERFILES: { valor: PerfilEstilo; etiqueta: string; descripcion: string }[] = [
  { valor: 'clasico', etiqueta: 'Clasico', descripcion: 'Formalidad pareja, poco riesgo' },
  { valor: 'casual', etiqueta: 'Casual', descripcion: 'El balance por defecto' },
  { valor: 'deportivo', etiqueta: 'Deportivo', descripcion: 'Comodo y apto para el clima' },
  { valor: 'arreglado', etiqueta: 'Arreglado', descripcion: 'Siempre a la altura de la ocasion' },
  { valor: 'minimalista', etiqueta: 'Minimalista', descripcion: 'Colores que combinan, sin ruido' },
  { valor: 'colorido', etiqueta: 'Colorido', descripcion: 'Combinaciones y patrones atrevidos' },
];

export function PerfilSelector({ guardando, onConfirmar }: PerfilSelectorProps) {
  const [seleccion, setSeleccion] = useState<PerfilEstilo[]>([]);

  const alternar = (valor: PerfilEstilo) => {
    setSeleccion((prev) => {
      if (prev.includes(valor)) return prev.filter((p) => p !== valor);
      if (prev.length >= 3) return prev;
      return [...prev, valor];
    });
  };

  return (
    <div className={styles.contenedor}>
      <h3 className={styles.titulo}>Como describirias tu estilo</h3>
      <p className={styles.subtitulo}>Elige de 1 a 3. Es solo un punto de partida: se sigue ajustando con tu uso.</p>

      <div className={styles.grid}>
        {PERFILES.map((p) => (
          <button
            key={p.valor}
            type="button"
            className={`${styles.opcion} ${seleccion.includes(p.valor) ? styles.opcionActiva : ''}`}
            onClick={() => alternar(p.valor)}
          >
            <span className={styles.opcionEtiqueta}>{p.etiqueta}</span>
            <span className={styles.opcionDescripcion}>{p.descripcion}</span>
          </button>
        ))}
      </div>

      <button
        type="button"
        className={styles.continuar}
        disabled={seleccion.length === 0 || guardando}
        onClick={() => onConfirmar(seleccion)}
      >
        Continuar
      </button>
    </div>
  );
}
