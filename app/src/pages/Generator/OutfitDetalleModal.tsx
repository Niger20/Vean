import { useState } from 'react';
import type { Outfit, SenalFeedback } from './types';
import { useOutfitComposite } from './useOutfitComposite';
import styles from './OutfitDetalleModal.module.css';

interface OutfitDetalleModalProps {
  outfit: Outfit | null;
  enviando: number | null;
  enviados: Record<number, SenalFeedback>;
  onCerrar: () => void;
  onFeedback: (outfitId: number, senal: SenalFeedback) => void;
  /** Si se pasa, la barra de acciones muestra solo "Eliminar" (pantalla de guardados: ya es evidente que se lo pondria). */
  onEliminar?: (outfitId: number) => void | Promise<void>;
}

const SLOT_ORDEN = ['top', 'bottom', 'abrigo', 'calzado', 'accesorio'];

const SLOT_ETIQUETA: Record<string, string> = {
  top: 'Arriba',
  bottom: 'Abajo',
  abrigo: 'Abrigo',
  calzado: 'Calzado',
  accesorio: 'Accesorio',
};

const OCASION_ETIQUETA: Record<string, string> = {
  CASA: 'Casa',
  TRABAJO: 'Trabajo',
  ESTUDIO: 'Estudio',
  SALIDA: 'Salida',
  FORMAL: 'Formal',
  DEPORTE: 'Deporte',
};

const CLIMA_ETIQUETA: Record<string, string> = {
  CALOR: 'Calor',
  FRESCO: 'Fresco',
  LLUVIA: 'Lluvia',
};

const REGLA_ETIQUETA: Record<string, string> = {
  armoniaColor: 'Color',
  contrasteLuminosidad: 'Contraste',
  coherenciaFormalidad: 'Formalidad',
  ajusteOcasion: 'Ocasion',
  aptitudClima: 'Clima',
  equilibrioPatrones: 'Patrones',
  novedad: 'Novedad',
};

const ORDEN_REGLAS = Object.keys(REGLA_ETIQUETA);

export function OutfitDetalleModal({
  outfit: outfitProp,
  enviando,
  enviados,
  onCerrar,
  onFeedback,
  onEliminar,
}: OutfitDetalleModalProps) {
  const outfit = useOutfitComposite(outfitProp);
  const [eliminando, setEliminando] = useState(false);
  if (!outfit) return null;

  const prendas = [...outfit.prendas].sort((a, b) => SLOT_ORDEN.indexOf(a.slot) - SLOT_ORDEN.indexOf(b.slot));
  const [principal, ...secundarias] = prendas;
  const senalEnviada = enviados[outfit.id];
  const ocupado = enviando === outfit.id || eliminando;

  const eliminar = async () => {
    if (!onEliminar) return;
    setEliminando(true);
    try {
      await onEliminar(outfit.id);
    } finally {
      setEliminando(false);
    }
  };

  return (
    <div className={styles.backdrop} onClick={onCerrar}>
      <div className={styles.sheet} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <div className={styles.handle} />
          <div className={styles.headerTop}>
            <div>
              <h2 className={styles.title}>Detalle del outfit</h2>
              <p className={styles.subtitle}>
                {OCASION_ETIQUETA[outfit.ocasion] ?? outfit.ocasion} · {CLIMA_ETIQUETA[outfit.clima] ?? outfit.clima}
              </p>
            </div>
            <button className={styles.closeButton} onClick={onCerrar} aria-label="Cerrar" type="button">
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>

          <div className={styles.statusChip}>
            <span className={styles.statusChipLeft}>
              <span className="material-symbols-outlined">auto_awesome</span>
              Puntaje del outfit
            </span>
            <span className={styles.statusChipRight}>{Math.round(outfit.puntaje)}/100</span>
          </div>
        </div>

        <div className={styles.body}>
          {outfit.compositeUrl ? (
            <div className={styles.compositeRow}>
              <div className={styles.compositeFrame}>
                <img className={styles.compositeImg} src={outfit.compositeUrl} alt="Flat-lay del outfit" />
              </div>
            </div>
          ) : (
            <>
              {principal && (
                <div className={styles.principalRow}>
                  <div className={styles.principalFrame}>
                    <span className={styles.principalLabel}>{SLOT_ETIQUETA[principal.slot] ?? principal.slot}</span>
                    <img className={styles.principalImg} src={principal.imageUrl} alt={SLOT_ETIQUETA[principal.slot]} />
                  </div>
                </div>
              )}

              {secundarias.length > 0 && (
                <div className={styles.secundariasRow}>
                  {secundarias.map((p) => (
                    <div key={p.id} className={styles.secundariaFrame}>
                      <span className={styles.secundariaLabel}>{SLOT_ETIQUETA[p.slot] ?? p.slot}</span>
                      <img className={styles.secundariaImg} src={p.imageUrl} alt={SLOT_ETIQUETA[p.slot]} />
                    </div>
                  ))}
                </div>
              )}

              <p className={styles.componiendoHint}>Componiendo el flat-lay de este outfit...</p>
            </>
          )}

          <div className={styles.section}>
            <div className={styles.sectionHeader}>
              <span className={styles.sectionLabel}>Por que se propuso</span>
              <span className={styles.sectionHint}>7 reglas</span>
            </div>
            <div className={styles.afinidadGrid}>
              {ORDEN_REGLAS.map((clave) => (
                <div key={clave} className={styles.afinidadChip}>
                  <span className={styles.afinidadEtiqueta}>{REGLA_ETIQUETA[clave]}</span>
                  <span className={styles.afinidadValor}>{Math.round((outfit.desglose[clave] ?? 0) * 100)}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className={styles.actions}>
          {onEliminar ? (
            <button className={styles.eliminarButton} type="button" disabled={ocupado} onClick={eliminar}>
              <span className="material-symbols-outlined">delete</span>
              {eliminando ? 'Eliminando...' : 'Eliminar'}
            </button>
          ) : (
            <>
              <button
                className={`${styles.iconButton} ${senalEnviada === 'GUARDADO' ? styles.iconButtonActivo : ''}`}
                type="button"
                disabled={ocupado}
                onClick={() => onFeedback(outfit.id, 'GUARDADO')}
                aria-label="Guardar outfit"
              >
                <span className="material-symbols-outlined">bookmark</span>
              </button>
              <button
                className={`${styles.iconButton} ${senalEnviada === 'OMITIDO' ? styles.iconButtonActivo : ''}`}
                type="button"
                disabled={ocupado}
                onClick={() => onFeedback(outfit.id, 'OMITIDO')}
                aria-label="Descartar outfit"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
              <button
                className={styles.usarButton}
                type="button"
                disabled={ocupado}
                onClick={() => onFeedback(outfit.id, 'USADO')}
              >
                <span className="material-symbols-outlined">check</span>
                {senalEnviada === 'USADO' ? 'Anotado' : 'Me lo pondria'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
