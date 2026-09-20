import { useEffect, useState } from 'react';
import type { Prenda } from './PrendaCard';
import { ColorPickerModal } from './ColorPickerModal';
import { hslToHex } from '../../utils/color';
import styles from './FichaPrendaModal.module.css';

type Patron = 'LISO' | 'RAYA' | 'CUADRO' | 'ESTAMPADO';
type Clima = 'CALOR' | 'LLUVIA' | 'FRESCO';

export interface CambiosAtributos {
  formalidad?: number;
  climas?: Clima[];
  patron?: Patron;
  material?: string | null;
  colorHex?: string;
}

interface FichaPrendaModalProps {
  prenda: Prenda | null;
  nombreSubcategoria: string;
  nombreCategoria: string;
  onCerrar: () => void;
  onGuardar: (id: number, cambios: CambiosAtributos) => Promise<void>;
  onSolicitarEliminar: (prenda: Prenda) => void;
}

const PATRONES: { valor: Patron; etiqueta: string; icono: string }[] = [
  { valor: 'LISO', etiqueta: 'Liso', icono: 'crop_din' },
  { valor: 'RAYA', etiqueta: 'Rayas', icono: 'reorder' },
  { valor: 'CUADRO', etiqueta: 'Cuadros', icono: 'grid_on' },
  { valor: 'ESTAMPADO', etiqueta: 'Estampado', icono: 'grain' },
];

const NIVELES_FORMALIDAD = [
  { nivel: 1, etiqueta: 'Relajado' },
  { nivel: 2, etiqueta: 'Casual' },
  { nivel: 3, etiqueta: 'Smart' },
  { nivel: 4, etiqueta: 'Oficina' },
  { nivel: 5, etiqueta: 'Gala' },
];

const CLIMAS: { valor: Clima; etiqueta: string; icono: string }[] = [
  { valor: 'CALOR', etiqueta: 'Calor', icono: 'wb_sunny' },
  { valor: 'LLUVIA', etiqueta: 'Lluvia', icono: 'water_drop' },
  { valor: 'FRESCO', etiqueta: 'Fresco', icono: 'air' },
];

const ETIQUETA_ORIGEN: Record<string, string> = { inferido: 'Inferido', usuario: 'Usuario' };

export function FichaPrendaModal({
  prenda,
  nombreSubcategoria,
  nombreCategoria,
  onCerrar,
  onGuardar,
  onSolicitarEliminar,
}: FichaPrendaModalProps) {
  const [patron, setPatron] = useState<Patron | null>(null);
  const [formalidad, setFormalidad] = useState<number | null>(null);
  const [climas, setClimas] = useState<Set<Clima>>(new Set());
  const [material, setMaterial] = useState('');
  const [colorHexEditado, setColorHexEditado] = useState<string | null>(null);
  const [mostrarColorPicker, setMostrarColorPicker] = useState(false);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (!prenda) return;
    setPatron(prenda.patron);
    setFormalidad(prenda.formalidad);
    setClimas(new Set(prenda.climas as Clima[]));
    setMaterial(prenda.material ?? '');
    setColorHexEditado(null);
  }, [prenda]);

  if (!prenda) return null;

  const [h, s, l] = prenda.colorprimariohsl;
  const colorDetectadoHex = hslToHex(h ?? 0, s ?? 0, l ?? 0.5);
  const colorMostrado = colorHexEditado ?? colorDetectadoHex;
  const [L, aStar, bStar] = prenda.colorprimariolab;

  const alternarClima = (c: Clima) => {
    setClimas((prev) => {
      const nuevo = new Set(prev);
      if (nuevo.has(c)) nuevo.delete(c);
      else nuevo.add(c);
      return nuevo;
    });
  };

  const guardar = async () => {
    setGuardando(true);
    const cambios: CambiosAtributos = {};
    if (patron !== prenda.patron && patron) cambios.patron = patron;
    if (formalidad !== prenda.formalidad && formalidad) cambios.formalidad = formalidad;
    const climasOriginales = new Set(prenda.climas);
    const climasIguales =
      climas.size === climasOriginales.size && [...climas].every((c) => climasOriginales.has(c));
    if (!climasIguales) cambios.climas = [...climas];
    if (material !== (prenda.material ?? '')) cambios.material = material || null;
    if (colorHexEditado) cambios.colorHex = colorHexEditado;

    try {
      if (Object.keys(cambios).length > 0) {
        await onGuardar(prenda.id, cambios);
      }
      onCerrar();
    } finally {
      setGuardando(false);
    }
  };

  const origen = prenda.origenatributos ?? {};

  return (
    <div className={styles.backdrop} onClick={onCerrar}>
      <div className={styles.sheet} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <div className={styles.handle} />
          <div className={styles.headerTop}>
            <div>
              <div className={styles.titleRow}>
                <h2 className={styles.title}>Ficha de prenda</h2>
              </div>
              <p className={styles.subtitle}>Revisa y corrige lo que la IA detectó</p>
            </div>
            <button className={styles.closeButton} onClick={onCerrar} aria-label="Cerrar" type="button">
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>

          {prenda.calidadrecorte !== null && (
            <div className={styles.statusChip}>
              <span className={styles.statusChipLeft}>
                <span className="material-symbols-outlined">auto_awesome</span>
                Calidad del recorte: {Math.round(prenda.calidadrecorte * 100)}%
              </span>
              <span className={styles.statusChipRight}>rembg</span>
            </div>
          )}
        </div>

        <div className={styles.body}>
          <div className={styles.previewFrame}>
            <img className={styles.previewImg} src={prenda.imageUrl} alt={nombreSubcategoria} />
          </div>

          <div className={styles.readOnlyRow}>
            <span className={styles.readOnlyLabel}>{nombreCategoria}</span>
            <span className={styles.readOnlyValue}>{nombreSubcategoria}</span>
          </div>

          <div className={styles.section}>
            <div className={styles.sectionHeader}>
              <span className={styles.sectionLabel}>Colorimetría (K-means)</span>
              <span className={styles.sectionHint}>CIELAB / HSL</span>
            </div>
            <div className={styles.colorGrid}>
              <div className={styles.colorCard} style={{ gridColumn: '1 / -1' }}>
                <div className={styles.colorCardHead}>
                  <div className={styles.colorSwatch} style={{ background: colorMostrado }} />
                  <div>
                    <div className={styles.colorNombre}>{colorMostrado}</div>
                    <div className={styles.colorMeta}>{prenda.esneutro ? 'Neutro' : 'Cromático'}</div>
                  </div>
                </div>
                <div className={styles.colorFoot}>
                  <span>
                    L*={L?.toFixed(1)} a*={aStar?.toFixed(1)} b*={bStar?.toFixed(1)}
                  </span>
                  <button className={styles.colorAjustarButton} type="button" onClick={() => setMostrarColorPicker(true)}>
                    Ajustar
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className={styles.section}>
            <div className={styles.sectionHeader}>
              <span className={styles.sectionLabel}>Patrón</span>
            </div>
            <div className={styles.patronGrid}>
              {PATRONES.map((p) => (
                <button
                  key={p.valor}
                  type="button"
                  className={`${styles.opcionBoton} ${patron === p.valor ? styles.opcionBotonActivo : ''}`}
                  onClick={() => setPatron(p.valor)}
                >
                  <span className="material-symbols-outlined">{p.icono}</span>
                  {p.etiqueta}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.section}>
            <div className={styles.sectionHeader}>
              <span className={styles.sectionLabel}>Formalidad</span>
            </div>
            <div className={styles.formalidadGrid}>
              {NIVELES_FORMALIDAD.map((n) => (
                <button
                  key={n.nivel}
                  type="button"
                  className={`${styles.opcionBoton} ${formalidad === n.nivel ? styles.opcionBotonActivo : ''}`}
                  onClick={() => setFormalidad(n.nivel)}
                >
                  <span className={styles.formalidadNivel}>{n.nivel}</span>
                  <span className={styles.formalidadEtiqueta}>{n.etiqueta}</span>
                </button>
              ))}
            </div>
          </div>

          <div className={styles.section}>
            <div className={styles.sectionHeader}>
              <span className={styles.sectionLabel}>Aptitud climática</span>
            </div>
            <div className={styles.climaGrid}>
              {CLIMAS.map((c) => (
                <button
                  key={c.valor}
                  type="button"
                  className={`${styles.climaBoton} ${climas.has(c.valor) ? styles.climaBotonActivo : ''}`}
                  onClick={() => alternarClima(c.valor)}
                >
                  <span className="material-symbols-outlined">{c.icono}</span>
                  {c.etiqueta}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.section}>
            <div className={styles.sectionHeader}>
              <span className={styles.sectionLabel}>Material (opcional)</span>
            </div>
            <input
              className={styles.materialInput}
              type="text"
              value={material}
              onChange={(e) => setMaterial(e.target.value)}
              placeholder="Ej. 100% algodón"
            />
          </div>

          <div className={styles.transparenciaBox}>
            <div className={styles.transparenciaHead}>
              <span className="material-symbols-outlined">info</span>
              Impacto en el motor de estilo
            </div>
            <p className={styles.transparenciaTexto}>
              Tus correcciones manuales reemplazan la inferencia automática para siempre en esta prenda.
            </p>
            <div className={styles.transparenciaBadges}>
              <span>Color: {ETIQUETA_ORIGEN[origen.color] ?? 'Inferido'}</span>
              <span>·</span>
              <span>Patrón: {ETIQUETA_ORIGEN[origen.patron] ?? 'Inferido'}</span>
              <span>·</span>
              <span>Formalidad: {ETIQUETA_ORIGEN[origen.formalidad] ?? 'Inferido'}</span>
            </div>
          </div>
        </div>

        <div className={styles.actions}>
          <button className={styles.descartarButton} type="button" onClick={() => onSolicitarEliminar(prenda)}>
            <span className="material-symbols-outlined">delete</span>
            Descartar
          </button>
          <button className={styles.guardarButton} type="button" disabled={guardando} onClick={guardar}>
            {guardando ? 'Guardando...' : 'Guardar cambios'}
            <span className="material-symbols-outlined">arrow_forward</span>
          </button>
        </div>
      </div>

      <ColorPickerModal
        show={mostrarColorPicker}
        colorDetectadoHex={colorDetectadoHex}
        colorActualHex={colorMostrado}
        onGuardar={(hex) => {
          setColorHexEditado(hex);
          setMostrarColorPicker(false);
        }}
        onCerrar={() => setMostrarColorPicker(false)}
      />
    </div>
  );
}
