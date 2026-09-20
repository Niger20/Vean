import { useMemo, useState } from 'react';
import type { Prenda } from '../../components/prenda/PrendaCard';
import type { Categoria } from '../Closet/types';
import type { Slot } from './types';
import styles from './PrendasBaseSelector.module.css';

interface PrendasBaseSelectorProps {
  prendas: Prenda[];
  categorias: Categoria[];
  ancladas: Partial<Record<Slot, Prenda>>;
  onAlternar: (prenda: Prenda, slot: Slot) => void;
  onVaciar: () => void;
}

const SLOT_ETIQUETA: Record<Slot, string> = {
  top: 'Arriba',
  bottom: 'Abajo',
  abrigo: 'Abrigo',
  calzado: 'Calzado',
  accesorio: 'Accesorio',
};

export function PrendasBaseSelector({ prendas, categorias, ancladas, onAlternar, onVaciar }: PrendasBaseSelectorProps) {
  const [categoriaFiltro, setCategoriaFiltro] = useState('todas');

  const infoPorSubcategoria = useMemo(() => {
    const mapa = new Map<number, { slot: Slot; categoriaSlug: string }>();
    categorias.forEach((c) => c.subcategorias.forEach((s) => mapa.set(s.id, { slot: c.slug as Slot, categoriaSlug: c.slug })));
    return mapa;
  }, [categorias]);

  const prendasFiltradas = useMemo(() => {
    if (categoriaFiltro === 'todas') return prendas;
    return prendas.filter((p) => infoPorSubcategoria.get(p.subcategoriaid)?.categoriaSlug === categoriaFiltro);
  }, [prendas, categoriaFiltro, infoPorSubcategoria]);

  const entradasAncladas = (Object.entries(ancladas) as [Slot, Prenda | undefined][]).filter(
    (entrada): entrada is [Slot, Prenda] => !!entrada[1],
  );

  return (
    <div className={styles.contenedor}>
      {entradasAncladas.length > 0 && (
        <div className={styles.bandeja}>
          <div className={styles.bandejaChips}>
            {entradasAncladas.map(([slot, prenda]) => (
              <span key={slot} className={styles.chip}>
                <img className={styles.chipImg} src={prenda.imageUrl} alt={SLOT_ETIQUETA[slot]} />
                <span className={styles.chipEtiqueta}>{SLOT_ETIQUETA[slot]}</span>
                <button
                  type="button"
                  className={styles.chipQuitar}
                  onClick={() => onAlternar(prenda, slot)}
                  aria-label={`Quitar ${SLOT_ETIQUETA[slot]}`}
                >
                  <span className="material-symbols-outlined">close</span>
                </button>
              </span>
            ))}
          </div>
          <button type="button" className={styles.vaciarButton} onClick={onVaciar}>
            Vaciar
          </button>
        </div>
      )}

      <div className={styles.filtros}>
        <button
          type="button"
          className={`${styles.pill} ${categoriaFiltro === 'todas' ? styles.pillActiva : ''}`}
          onClick={() => setCategoriaFiltro('todas')}
        >
          Todas
        </button>
        {categorias.map((c) => (
          <button
            key={c.slug}
            type="button"
            className={`${styles.pill} ${categoriaFiltro === c.slug ? styles.pillActiva : ''}`}
            onClick={() => setCategoriaFiltro(c.slug)}
          >
            {c.slug}
          </button>
        ))}
      </div>

      {prendasFiltradas.length === 0 ? (
        <p className={styles.vacio}>No tienes prendas listas en esta categoria.</p>
      ) : (
        <div className={styles.grid}>
          {prendasFiltradas.map((p) => {
            const info = infoPorSubcategoria.get(p.subcategoriaid);
            if (!info) return null;
            const seleccionada = ancladas[info.slot]?.id === p.id;

            return (
              <button
                key={p.id}
                type="button"
                className={`${styles.card} ${seleccionada ? styles.cardActiva : ''}`}
                onClick={() => onAlternar(p, info.slot)}
              >
                <div className={styles.imgWrap}>
                  <img className={styles.img} src={p.imageUrl} alt={SLOT_ETIQUETA[info.slot]} />
                  {seleccionada && (
                    <span className={styles.check}>
                      <span className="material-symbols-outlined">check</span>
                    </span>
                  )}
                </div>
                <span className={styles.etiqueta}>{SLOT_ETIQUETA[info.slot]}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
