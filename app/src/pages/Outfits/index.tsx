import { useMemo, useState } from 'react';
import { OutfitDetalleModal } from '../Generator/OutfitDetalleModal';
import type { Outfit } from '../Generator/types';
import { useOutfitFeedback } from '../Generator/useOutfitFeedback';
import { OutfitGuardadoCard } from './OutfitGuardadoCard';
import { useOutfitsGuardados } from './useOutfitsGuardados';
import styles from './Outfits.module.css';

const OCASIONES = ['CASA', 'TRABAJO', 'ESTUDIO', 'SALIDA', 'FORMAL', 'DEPORTE'];

const OCASION_ETIQUETA: Record<string, string> = {
  CASA: 'Casa',
  TRABAJO: 'Trabajo',
  ESTUDIO: 'Estudio',
  SALIDA: 'Salida',
  FORMAL: 'Formal',
  DEPORTE: 'Deporte',
};

export default function Outfits() {
  const { outfits, isLoading, error, eliminarOutfit } = useOutfitsGuardados();
  const { enviarFeedback, enviando, enviados } = useOutfitFeedback();
  const [ocasionFiltro, setOcasionFiltro] = useState('todas');
  const [outfitEnDetalle, setOutfitEnDetalle] = useState<Outfit | null>(null);

  const outfitsFiltrados = useMemo(
    () => (ocasionFiltro === 'todas' ? outfits : outfits.filter((o) => o.ocasion === ocasionFiltro)),
    [outfits, ocasionFiltro],
  );

  return (
    <div>
      <div className={styles.header}>
        <h2 className={styles.heading}>Outfits guardados</h2>
      </div>

      <div className={styles.filtros}>
        <button
          type="button"
          className={`${styles.pill} ${ocasionFiltro === 'todas' ? styles.pillActiva : ''}`}
          onClick={() => setOcasionFiltro('todas')}
        >
          Todas
        </button>
        {OCASIONES.map((o) => (
          <button
            key={o}
            type="button"
            className={`${styles.pill} ${ocasionFiltro === o ? styles.pillActiva : ''}`}
            onClick={() => setOcasionFiltro(o)}
          >
            {OCASION_ETIQUETA[o]}
          </button>
        ))}
      </div>

      {error && <p className={styles.error}>{error}</p>}

      {!isLoading && !error && outfitsFiltrados.length === 0 && (
        <p className={styles.empty}>
          {outfits.length === 0
            ? 'Todavia no guardaste ningun outfit. Toca el icono de guardar en el Generador.'
            : 'No tienes outfits guardados para esta ocasion.'}
        </p>
      )}

      <div className={styles.grid}>
        {outfitsFiltrados.map((outfit) => (
          <OutfitGuardadoCard key={outfit.id} outfit={outfit} onAbrir={setOutfitEnDetalle} />
        ))}
      </div>

      <OutfitDetalleModal
        outfit={outfitEnDetalle}
        enviando={enviando}
        enviados={enviados}
        onCerrar={() => setOutfitEnDetalle(null)}
        onFeedback={enviarFeedback}
        onEliminar={async (outfitId) => {
          await eliminarOutfit(outfitId);
          setOutfitEnDetalle(null);
        }}
      />
    </div>
  );
}
