import { useMemo, useState } from 'react';
import api from '../../api/axios';
import { PrendaCard, type Prenda } from '../../components/prenda/PrendaCard';
import { ConfirmarEliminarPrendaModal } from '../../components/prenda/ConfirmarEliminarPrendaModal';
import { FichaPrendaModal, type CambiosAtributos } from '../../components/prenda/FichaPrendaModal';
import { getSkipDeleteConfirm } from '../../utils/prendaPrefs';
import { useClosetData } from './useClosetData';
import { useClosetFilters } from './useClosetFilters';
import { useSubirPrenda } from './useSubirPrenda';
import { CategoryPills } from './CategoryPills';
import { SubirPrendaModal } from './SubirPrendaModal';
import styles from './Closet.module.css';

export default function Closet() {
  const { prendas, categorias, isLoading, error, fetchData } = useClosetData();
  const { categoriaSlug, setCategoriaSlug, prendasFiltradas, conteos } = useClosetFilters(prendas, categorias);
  const { subir, subiendo, progreso, error: errorSubida } = useSubirPrenda(fetchData);
  const [showModal, setShowModal] = useState(false);
  const [prendaAEliminar, setPrendaAEliminar] = useState<Prenda | null>(null);
  const [prendaEnFicha, setPrendaEnFicha] = useState<Prenda | null>(null);

  const eliminarPrenda = async (id: number) => {
    await api.delete(`/prendas/${id}`);
    await fetchData();
  };

  const handleSolicitarEliminar = (prenda: Prenda) => {
    setPrendaEnFicha(null);
    if (getSkipDeleteConfirm()) {
      eliminarPrenda(prenda.id).catch((err) => console.error(err));
      return;
    }
    setPrendaAEliminar(prenda);
  };

  const handleGuardarAtributos = async (id: number, cambios: CambiosAtributos) => {
    await api.put(`/prendas/${id}/atributos`, cambios);
    await fetchData();
  };

  const infoPorSubcategoria = useMemo(() => {
    const mapa = new Map<number, { subcategoria: string; categoria: string }>();
    categorias.forEach((c) => {
      c.subcategorias.forEach((s) => mapa.set(s.id, { subcategoria: s.slug, categoria: c.slug }));
    });
    return mapa;
  }, [categorias]);

  return (
    <div>
      <div className={styles.header}>
        <h2 className={styles.heading}>Mi Clóset</h2>
      </div>

      <div className={styles.actions}>
        <button type="button" className={styles.uploadButton} onClick={() => setShowModal(true)}>
          <span className="material-symbols-outlined">photo_camera</span>
          Fotografiar prenda
        </button>
      </div>

      <CategoryPills
        categorias={categorias}
        categoriaSlug={categoriaSlug}
        conteos={conteos}
        onSelect={setCategoriaSlug}
      />

      {error && <p className={styles.error}>{error}</p>}

      {!isLoading && prendasFiltradas.length === 0 && (
        <p className={styles.empty}>Todavia no tienes prendas en esta categoria.</p>
      )}

      <div className={styles.grid}>
        {prendasFiltradas.map((p) => {
          const info = infoPorSubcategoria.get(p.subcategoriaid);
          return (
            <PrendaCard
              key={p.id}
              prenda={p}
              nombreSubcategoria={info?.subcategoria ?? ''}
              nombreCategoria={info?.categoria ?? ''}
              onAbrirFicha={setPrendaEnFicha}
            />
          );
        })}
      </div>

      <SubirPrendaModal
        show={showModal}
        categorias={categorias}
        subiendo={subiendo}
        progreso={progreso}
        error={errorSubida}
        onClose={() => setShowModal(false)}
        onSubir={subir}
      />

      <ConfirmarEliminarPrendaModal
        prenda={prendaAEliminar}
        nombreSubcategoria={
          prendaAEliminar ? (infoPorSubcategoria.get(prendaAEliminar.subcategoriaid)?.subcategoria ?? '') : ''
        }
        nombreCategoria={
          prendaAEliminar ? (infoPorSubcategoria.get(prendaAEliminar.subcategoriaid)?.categoria ?? '') : ''
        }
        onConfirm={() => eliminarPrenda(prendaAEliminar!.id)}
        onCancel={() => setPrendaAEliminar(null)}
      />

      <FichaPrendaModal
        prenda={prendaEnFicha}
        nombreSubcategoria={
          prendaEnFicha ? (infoPorSubcategoria.get(prendaEnFicha.subcategoriaid)?.subcategoria ?? '') : ''
        }
        nombreCategoria={
          prendaEnFicha ? (infoPorSubcategoria.get(prendaEnFicha.subcategoriaid)?.categoria ?? '') : ''
        }
        onCerrar={() => setPrendaEnFicha(null)}
        onGuardar={handleGuardarAtributos}
        onSolicitarEliminar={handleSolicitarEliminar}
      />
    </div>
  );
}
