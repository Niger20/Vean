import { useEffect, useMemo, useRef, useState } from 'react';
import { Modal } from '../../components/ui/Modal';
import type { Categoria } from './types';
import styles from './SubirPrendaModal.module.css';

interface SubirPrendaModalProps {
  show: boolean;
  categorias: Categoria[];
  subiendo: boolean;
  progreso: number;
  error: string;
  onClose: () => void;
  onSubir: (file: File, subcategoriaid: number) => void;
}

export function SubirPrendaModal({
  show,
  categorias,
  subiendo,
  progreso,
  error,
  onClose,
  onSubir,
}: SubirPrendaModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [categoriaSlug, setCategoriaSlug] = useState<string | null>(null);
  const [subcategoriaId, setSubcategoriaId] = useState<number | null>(null);

  const eraSubiendo = useRef(false);

  useEffect(() => {
    if (eraSubiendo.current && !subiendo && !error) {
      reset();
      onClose();
    }
    eraSubiendo.current = subiendo;
  }, [subiendo, error]);

  const categoriaActiva = useMemo(
    () => categorias.find((c) => c.slug === categoriaSlug) ?? null,
    [categorias, categoriaSlug],
  );

  const reset = () => {
    setFile(null);
    setPreview(null);
    setCategoriaSlug(null);
    setSubcategoriaId(null);
  };

  const handleClose = () => {
    if (subiendo) return;
    reset();
    onClose();
  };

  const handleFile = (f: File | undefined) => {
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const handleSubmit = () => {
    if (!file || !subcategoriaId) return;
    onSubir(file, subcategoriaId);
  };

  return (
    <Modal show={show} title="Fotografiar prenda" onClose={handleClose}>
      <div className={styles.form}>
        <div className={styles.dropzone}>
          {preview ? (
            <img className={styles.preview} src={preview} alt="Previsualizacion" />
          ) : (
            <>
              <span className="material-symbols-outlined">photo_camera</span>
              <span>Toca para elegir una foto</span>
            </>
          )}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/heic"
            className={styles.fileInput}
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
        </div>

        <div>
          <span className={styles.sectionLabel}>Categoria</span>
          <div className={styles.categoriaGrid}>
            {categorias.map((c) => (
              <button
                key={c.slug}
                type="button"
                className={`${styles.categoriaButton} ${categoriaSlug === c.slug ? styles.categoriaButtonActive : ''}`}
                onClick={() => {
                  setCategoriaSlug(c.slug);
                  setSubcategoriaId(null);
                }}
              >
                {c.slug}
              </button>
            ))}
          </div>

          {categoriaActiva && (
            <>
              <span className={styles.sectionLabel}>Subtipo</span>
              <div className={styles.subcategoriaGrid}>
                {categoriaActiva.subcategorias.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    className={`${styles.subcategoriaPill} ${subcategoriaId === s.id ? styles.subcategoriaPillActive : ''}`}
                    onClick={() => setSubcategoriaId(s.id)}
                  >
                    {s.slug}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        {subiendo && (
          <div className={styles.progressTrack}>
            <div className={styles.progressFill} style={{ width: `${progreso}%` }} />
          </div>
        )}

        {error && <p className={styles.error}>{error}</p>}

        <button
          type="button"
          className={styles.submit}
          disabled={!file || !subcategoriaId || subiendo}
          onClick={handleSubmit}
        >
          {subiendo ? `Subiendo ${progreso}%` : 'Subir prenda'}
        </button>
      </div>
    </Modal>
  );
}
