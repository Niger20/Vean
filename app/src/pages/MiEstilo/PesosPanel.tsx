import { useEffect, useState } from 'react';
import type { ClaveRegla, ColorVetado, Pesos } from './types';
import styles from './PesosPanel.module.css';

interface PesosPanelProps {
  pesos: Pesos;
  coloresvetados: ColorVetado[];
  guardando: boolean;
  onGuardar: (pesos: Pesos) => void;
  onReiniciar: () => void;
  onCambiarPerfil: () => void;
}

const UMBRAL_VETO = 3;

const ETIQUETAS: { clave: ClaveRegla; etiqueta: string }[] = [
  { clave: 'armoniaColor', etiqueta: 'Que los colores combinen' },
  { clave: 'contrasteLuminosidad', etiqueta: 'El contraste entre claro y oscuro' },
  { clave: 'coherenciaFormalidad', etiqueta: 'Que la formalidad sea pareja' },
  { clave: 'ajusteOcasion', etiqueta: 'Que encaje con la ocasion' },
  { clave: 'aptitudClima', etiqueta: 'Que sea apto para el clima' },
  { clave: 'equilibrioPatrones', etiqueta: 'Que los patrones no compitan' },
  { clave: 'novedad', etiqueta: 'Variar y no repetir tanto' },
];

export function PesosPanel({ pesos, coloresvetados, guardando, onGuardar, onReiniciar, onCambiarPerfil }: PesosPanelProps) {
  const [valores, setValores] = useState<Pesos>(pesos);

  useEffect(() => setValores(pesos), [pesos]);

  const cambiar = (clave: ClaveRegla, valor: number) => {
    setValores((prev) => ({ ...prev, [clave]: valor }));
  };

  const huboCambios = ETIQUETAS.some(({ clave }) => Math.abs(valores[clave] - pesos[clave]) > 0.001);
  const vetosActivos = coloresvetados.filter((c) => c.conteo >= UMBRAL_VETO);

  return (
    <div className={styles.contenedor}>
      <div className={styles.encabezado}>
        <h3 className={styles.titulo}>Que tanto te importa</h3>
        <button type="button" className={styles.enlace} onClick={onCambiarPerfil}>
          Cambiar perfil
        </button>
      </div>

      <div className={styles.barras}>
        {ETIQUETAS.map(({ clave, etiqueta }) => (
          <div key={clave} className={styles.fila}>
            <div className={styles.filaEncabezado}>
              <span className={styles.filaEtiqueta}>{etiqueta}</span>
              <span className={styles.filaValor}>{Math.round(valores[clave] * 100)}%</span>
            </div>
            <input
              type="range"
              min={2}
              max={45}
              value={Math.round(valores[clave] * 100)}
              onChange={(e) => cambiar(clave, Number(e.target.value) / 100)}
              className={styles.slider}
            />
          </div>
        ))}
      </div>

      {vetosActivos.length > 0 && (
        <div className={styles.vetos}>
          <span className={styles.vetosTitulo}>Colores que evitas (descartados 3+ veces)</span>
          <div className={styles.vetosLista}>
            {vetosActivos.map((c) => (
              <span key={c.hue} className={styles.vetoChip} style={{ background: `hsl(${c.hue}, 60%, 45%)` }} />
            ))}
          </div>
        </div>
      )}

      <div className={styles.acciones}>
        <button type="button" className={styles.reiniciarButton} onClick={onReiniciar} disabled={guardando}>
          Reiniciar
        </button>
        <button
          type="button"
          className={styles.guardarButton}
          disabled={!huboCambios || guardando}
          onClick={() => onGuardar(valores)}
        >
          {guardando ? 'Guardando...' : 'Guardar cambios'}
        </button>
      </div>
    </div>
  );
}
