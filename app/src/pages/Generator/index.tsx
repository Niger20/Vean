import { useState } from 'react';
import type { Prenda } from '../../components/prenda/PrendaCard';
import { useClosetData } from '../Closet/useClosetData';
import { ContextoBar } from './ContextoBar';
import { OutfitCarousel } from './OutfitCarousel';
import { OutfitDetalleModal } from './OutfitDetalleModal';
import { PrendasBaseSelector } from './PrendasBaseSelector';
import type { Outfit, Slot } from './types';
import { useGenerarOutfits } from './useGenerarOutfits';
import { useOutfitFeedback } from './useOutfitFeedback';
import styles from './Generator.module.css';

export default function Generator() {
  const { ocasion, setOcasion, clima, setClima, outfits, generando, error, yaGenero, generar } = useGenerarOutfits();
  const { enviarFeedback, enviando, enviados } = useOutfitFeedback();
  const { prendas, categorias } = useClosetData();
  const [outfitEnDetalle, setOutfitEnDetalle] = useState<Outfit | null>(null);
  const [mostrarSelector, setMostrarSelector] = useState(false);
  const [ancladas, setAncladas] = useState<Partial<Record<Slot, Prenda>>>({});

  const prendasListas = prendas.filter((p) => p.estado === 'READY');
  const cantidadAnclada = Object.keys(ancladas).length;

  const alternarAncla = (prenda: Prenda, slot: Slot) => {
    setAncladas((prev) => {
      if (prev[slot]?.id === prenda.id) {
        const { [slot]: _quitada, ...resto } = prev;
        return resto;
      }
      return { ...prev, [slot]: prenda };
    });
  };

  const vaciarAnclas = () => setAncladas({});

  const generarConAnclas = () => {
    const ids = Object.values(ancladas)
      .filter((p): p is Prenda => !!p)
      .map((p) => p.id);
    generar(ids);
  };

  return (
    <div>
      <div className={styles.header}>
        <h2 className={styles.heading}>Generador</h2>
      </div>

      <button
        type="button"
        className={styles.baseToggleButton}
        onClick={() => setMostrarSelector((v) => !v)}
      >
        <span className="material-symbols-outlined">push_pin</span>
        {cantidadAnclada > 0 ? `${cantidadAnclada} prenda(s) base` : 'Elegir prendas base (opcional)'}
        <span className="material-symbols-outlined">{mostrarSelector ? 'expand_less' : 'expand_more'}</span>
      </button>

      {mostrarSelector && (
        <div className={styles.baseSelectorWrap}>
          <PrendasBaseSelector
            prendas={prendasListas}
            categorias={categorias}
            ancladas={ancladas}
            onAlternar={alternarAncla}
            onVaciar={vaciarAnclas}
          />
        </div>
      )}

      <ContextoBar
        ocasion={ocasion}
        clima={clima}
        generando={generando}
        onOcasionChange={setOcasion}
        onClimaChange={setClima}
        onGenerar={generarConAnclas}
      />

      {error && <p className={styles.error}>{error}</p>}

      {!error && yaGenero && !generando && outfits.length === 0 && (
        <p className={styles.empty}>No se encontraron combinaciones para esa ocasion y clima.</p>
      )}

      {!yaGenero && !generando && (
        <p className={styles.empty}>Elige ocasion y clima, y genera tus primeras propuestas.</p>
      )}

      <OutfitCarousel
        outfits={outfits}
        enviando={enviando}
        enviados={enviados}
        onFeedback={enviarFeedback}
        onExpandir={setOutfitEnDetalle}
      />

      <OutfitDetalleModal
        outfit={outfitEnDetalle}
        enviando={enviando}
        enviados={enviados}
        onCerrar={() => setOutfitEnDetalle(null)}
        onFeedback={enviarFeedback}
      />
    </div>
  );
}
