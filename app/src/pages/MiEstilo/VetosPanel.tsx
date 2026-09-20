import { useMemo, useState } from 'react';
import type { Prenda } from '../../components/prenda/PrendaCard';
import type { Categoria } from '../Closet/types';
import type { VetoDetalle } from './types';
import styles from './VetosPanel.module.css';

interface VetosPanelProps {
  prendas: Prenda[];
  categorias: Categoria[];
  vetos: VetoDetalle[];
  agregando: boolean;
  quitandoClave: string | null;
  onAgregar: (prendaIdA: number, prendaIdB: number) => void;
  onQuitar: (prendaIdA: number, prendaIdB: number) => void;
}

function claveDe(a: number, b: number): string {
  return a < b ? `${a}-${b}` : `${b}-${a}`;
}

export function VetosPanel({
  prendas,
  categorias,
  vetos,
  agregando,
  quitandoClave,
  onAgregar,
  onQuitar,
}: VetosPanelProps) {
  const [mostrarCreador, setMostrarCreador] = useState(false);
  const [prendaAId, setPrendaAId] = useState<number | null>(null);
  const [prendaBId, setPrendaBId] = useState<number | null>(null);

  const nombrePorSubcategoria = useMemo(() => {
    const mapa = new Map<number, string>();
    categorias.forEach((c) => c.subcategorias.forEach((s) => mapa.set(s.id, s.slug)));
    return mapa;
  }, [categorias]);

  const nombreDe = (p: Prenda) => nombrePorSubcategoria.get(p.subcategoriaid) ?? '';

  const prendaA = prendas.find((p) => p.id === prendaAId) ?? null;
  const prendaB = prendas.find((p) => p.id === prendaBId) ?? null;

  const cerrarCreador = () => {
    setMostrarCreador(false);
    setPrendaAId(null);
    setPrendaBId(null);
  };

  const confirmar = () => {
    if (!prendaAId || !prendaBId || prendaAId === prendaBId) return;
    onAgregar(prendaAId, prendaBId);
    setPrendaAId(null);
    setPrendaBId(null);
    setMostrarCreador(false);
  };

  return (
    <div className={styles.contenedor}>
      <h3 className={styles.titulo}>Pares vetados</h3>

      <button
        type="button"
        className={styles.trigger}
        onClick={() => (mostrarCreador ? cerrarCreador() : setMostrarCreador(true))}
      >
        <span className={styles.triggerIzq}>
          <span className="material-symbols-outlined">add</span>
          Vetar par
        </span>
        <span className="material-symbols-outlined">tune</span>
      </button>

      {mostrarCreador && (
        <div className={styles.creador}>
          <div className={styles.creadorEncabezado}>
            <span className={styles.creadorTitulo}>Nueva combinacion prohibida</span>
            <button type="button" className={styles.creadorCerrar} onClick={cerrarCreador} aria-label="Cerrar">
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>

          <div className={styles.paso}>
            <div className={styles.pasoEncabezado}>
              <span className={styles.pasoEtiqueta}>Paso 1 · Prenda base</span>
              <span className={styles.pasoValor}>{prendaA ? nombreDe(prendaA) : 'Elige una'}</span>
            </div>
            <div className={styles.pills}>
              {prendas.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className={`${styles.pill} ${prendaAId === p.id ? styles.pillActiva : ''}`}
                  onClick={() => setPrendaAId(p.id)}
                >
                  <img className={styles.pillImg} src={p.imageUrl} alt={nombreDe(p)} />
                  <span>{nombreDe(p)}</span>
                </button>
              ))}
            </div>
          </div>

          <div className={styles.divisor}>
            <span>≠</span>
          </div>

          <div className={styles.paso}>
            <div className={styles.pasoEncabezado}>
              <span className={styles.pasoEtiqueta}>Paso 2 · Prenda prohibida</span>
              <span className={styles.pasoValor}>{prendaB ? nombreDe(prendaB) : 'Elige una'}</span>
            </div>
            <div className={styles.pills}>
              {prendas.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className={`${styles.pill} ${prendaBId === p.id ? styles.pillActiva : ''}`}
                  disabled={p.id === prendaAId}
                  onClick={() => setPrendaBId(p.id)}
                >
                  <img className={styles.pillImg} src={p.imageUrl} alt={nombreDe(p)} />
                  <span>{nombreDe(p)}</span>
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            className={styles.confirmarButton}
            disabled={!prendaAId || !prendaBId || agregando}
            onClick={confirmar}
          >
            <span className="material-symbols-outlined">block</span>
            {agregando ? 'Guardando...' : 'Nunca combinar (vetar)'}
          </button>
        </div>
      )}

      {vetos.length === 0 ? (
        <p className={styles.vacio}>No tienes pares vetados todavia.</p>
      ) : (
        <div className={styles.lista}>
          {vetos.map((v) => {
            const clave = claveDe(v.prendaIdA, v.prendaIdB);
            return (
              <div key={clave} className={styles.tarjeta}>
                <button
                  type="button"
                  className={styles.tarjetaEliminar}
                  disabled={quitandoClave === clave}
                  onClick={() => onQuitar(v.prendaIdA, v.prendaIdB)}
                  aria-label="Quitar veto"
                >
                  <span className="material-symbols-outlined">delete</span>
                </button>
                <div className={styles.tarjetaFila}>
                  <div className={styles.tarjetaPrenda}>
                    {v.a && <img className={styles.tarjetaImg} src={v.a.imageUrl} alt="" />}
                  </div>
                  <div className={styles.tarjetaDivisor}>≠</div>
                  <div className={styles.tarjetaPrenda}>
                    {v.b && <img className={styles.tarjetaImg} src={v.b.imageUrl} alt="" />}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
