import { useEffect, useState } from 'react';
import type { Prenda } from './PrendaCard';
import { TrashCanIcon } from './TrashCanIcon';
import { getSkipDeleteConfirm, setSkipDeleteConfirm } from '../../utils/prendaPrefs';
import styles from './ConfirmarEliminarPrendaModal.module.css';

interface ConfirmarEliminarPrendaModalProps {
  prenda: Prenda | null;
  nombreSubcategoria: string;
  nombreCategoria: string;
  onConfirm: () => Promise<void>;
  onCancel: () => void;
}

const DURACION_SALIDA_MS = 180;
const DURACION_EXITO_MS = 900;

export function ConfirmarEliminarPrendaModal({
  prenda,
  nombreSubcategoria,
  nombreCategoria,
  onConfirm,
  onCancel,
}: ConfirmarEliminarPrendaModalProps) {
  const [eliminando, setEliminando] = useState(false);
  const [exito, setExito] = useState(false);
  const [saliendo, setSaliendo] = useState(false);
  const [noVolverAPreguntar, setNoVolverAPreguntar] = useState(getSkipDeleteConfirm);

  useEffect(() => {
    if (prenda) {
      setEliminando(false);
      setExito(false);
      setSaliendo(false);
    }
  }, [prenda]);

  if (!prenda) return null;

  const cerrar = () => {
    setSaliendo(true);
    setTimeout(onCancel, DURACION_SALIDA_MS);
  };

  const confirmar = async () => {
    setEliminando(true);
    try {
      await onConfirm();
      setExito(true);
      setTimeout(onCancel, DURACION_EXITO_MS);
    } catch {
      setEliminando(false);
    }
  };

  const alternarNoPreguntar = () => {
    const nuevo = !noVolverAPreguntar;
    setNoVolverAPreguntar(nuevo);
    setSkipDeleteConfirm(nuevo);
  };

  return (
    <div className={styles.backdrop} onClick={cerrar}>
      <div
        className={`${styles.sheet} ${saliendo ? styles.sheetHidden : ''}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.handle}>
          <span className={styles.handleBar} />
        </div>

        {exito ? (
          <div className={styles.successState}>
            <span className={`material-symbols-outlined ${styles.successIcon}`}>inventory_2</span>
            <p className={styles.successTitle}>Prenda eliminada</p>
            <p className={styles.successDescription}>Ya no aparece en tu clóset ni en el generador de outfits.</p>
          </div>
        ) : (
          <>
            <div className={styles.header}>
              <span className={styles.statusPill}>
                <span className={styles.statusDot} />
                Borrado permanente
              </span>
              <button className={styles.closeButton} onClick={cerrar} aria-label="Cerrar" type="button">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className={styles.iconWrap}>
              <TrashCanIcon />
              <div className={styles.iconFade} />
            </div>

            <h2 className={styles.title}>¿Eliminar del clóset?</h2>
            <p className={styles.description}>
              Esta prenda dejará de aparecer en tu clóset y en el generador de outfits. Las fotos se eliminan
              permanentemente y no se pueden recuperar.
            </p>

            <div className={styles.previewCard}>
              <div className={styles.previewThumb}>
                <img className={styles.previewImg} src={prenda.imageUrl} alt={nombreSubcategoria} />
              </div>
              <div className={styles.previewInfo}>
                <div className={styles.previewTop}>
                  <span className={styles.previewNombre}>{nombreSubcategoria}</span>
                  <span className={styles.previewCategoria}>{nombreCategoria}</span>
                </div>
                <div className={styles.previewMeta}>
                  {prenda.formalidad && <span>Formalidad {prenda.formalidad}/5</span>}
                  {prenda.vecesusada > 0 && (
                    <>
                      <span>·</span>
                      <span>Usada {prenda.vecesusada} veces</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className={styles.toggleRow} onClick={alternarNoPreguntar}>
              <div className={styles.toggleLeft}>
                <span className={`${styles.checkbox} ${noVolverAPreguntar ? styles.checkboxActive : ''}`}>
                  {noVolverAPreguntar && <span className="material-symbols-outlined">check</span>}
                </span>
                <label className={styles.toggleLabel}>No volver a preguntar</label>
              </div>
            </div>

            <div className={styles.actions}>
              <button className={styles.deleteButton} onClick={confirmar} disabled={eliminando} type="button">
                <span className={`material-symbols-outlined ${eliminando ? styles.spin : ''}`}>
                  {eliminando ? 'progress_activity' : 'delete_sweep'}
                </span>
                {eliminando ? 'Eliminando...' : 'Eliminar prenda'}
              </button>
              <button className={styles.cancelButton} onClick={cerrar} type="button">
                Cancelar
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
