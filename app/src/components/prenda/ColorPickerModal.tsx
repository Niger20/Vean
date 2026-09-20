import { useEffect, useRef, useState } from 'react';
import { hexToHsl, hslToHex } from '../../utils/color';
import styles from './ColorPickerModal.module.css';

interface ColorPickerModalProps {
  show: boolean;
  colorDetectadoHex: string;
  colorActualHex: string;
  onGuardar: (hex: string) => void;
  onCerrar: () => void;
}

const PRESETS = [
  { hex: '#121212', nombre: 'Negro' },
  { hex: '#FFFFFF', nombre: 'Blanco' },
  { hex: '#8E8E93', nombre: 'Gris' },
  { hex: '#1C2541', nombre: 'Marino' },
  { hex: '#D6CEBE', nombre: 'Beige' },
  { hex: '#4A3525', nombre: 'Café' },
  { hex: '#4A5340', nombre: 'Oliva' },
  { hex: '#4A1525', nombre: 'Burdeos' },
  { hex: '#7BA4C4', nombre: 'Celeste' },
  { hex: '#DDA7A5', nombre: 'Rosa' },
];

const RADIO_RUEDA = 88;

export function ColorPickerModal({ show, colorDetectadoHex, colorActualHex, onGuardar, onCerrar }: ColorPickerModalProps) {
  const [hsl, setHsl] = useState(() => hexToHsl(colorActualHex));
  const [arrastrando, setArrastrando] = useState(false);
  const wheelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (show) setHsl(hexToHsl(colorActualHex));
  }, [show, colorActualHex]);

  if (!show) return null;

  const hexElegido = hslToHex(hsl.h, hsl.s, hsl.l);
  const presetActivo = PRESETS.find((p) => p.hex === hexElegido);

  const actualizarDesdePunto = (clientX: number, clientY: number) => {
    const rueda = wheelRef.current;
    if (!rueda) return;
    const rect = rueda.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = clientX - cx;
    const dy = clientY - cy;

    const distancia = Math.min(Math.sqrt(dx * dx + dy * dy), RADIO_RUEDA);
    const saturacion = distancia / RADIO_RUEDA;

    let angulo = (Math.atan2(dx, -dy) * 180) / Math.PI;
    if (angulo < 0) angulo += 360;

    setHsl((prev) => ({ ...prev, h: angulo, s: saturacion }));
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setArrastrando(true);
    actualizarDesdePunto(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!arrastrando) return;
    actualizarDesdePunto(e.clientX, e.clientY);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    setArrastrando(false);
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  const anguloRad = (hsl.h * Math.PI) / 180;
  const radioPip = hsl.s * RADIO_RUEDA;
  const pipX = radioPip * Math.sin(anguloRad);
  const pipY = -radioPip * Math.cos(anguloRad);

  const elegirPreset = (hex: string) => setHsl(hexToHsl(hex));

  const restablecer = () => setHsl(hexToHsl(colorDetectadoHex));

  return (
    <div className={styles.backdrop} onClick={onCerrar}>
      <div className={styles.sheet} onClick={(e) => e.stopPropagation()}>
        <div className={styles.topBar}>
          <span />
          <div className={styles.handle} />
          <button className={styles.closeButton} onClick={onCerrar} aria-label="Cerrar" type="button">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className={styles.header}>
          <h2 className={styles.title}>Ajustar color</h2>
          <p className={styles.subtitle}>Toca el tono más parecido a tu prenda real</p>
        </div>

        <div className={styles.comparativa}>
          <div className={styles.comparativaLado}>
            <div className={styles.swatchChica} style={{ background: colorDetectadoHex }} />
            <div>
              <span className={styles.comparativaEtiqueta}>Detectado</span>
              <p className={styles.comparativaValor}>{colorDetectadoHex}</p>
            </div>
          </div>
          <div className={styles.comparativaFlecha}>
            <span className="material-symbols-outlined">arrow_forward</span>
          </div>
          <div className={`${styles.comparativaLado} ${styles.comparativaLadoDerecho}`}>
            <div>
              <span className={`${styles.comparativaEtiqueta} ${styles.comparativaEtiquetaActiva}`}>Elegido</span>
              <p className={styles.comparativaValor}>{presetActivo?.nombre ?? hexElegido}</p>
            </div>
            <div className={styles.swatchChica} style={{ background: hexElegido }} />
          </div>
        </div>

        <div className={styles.wheelWrap}>
          <div
            ref={wheelRef}
            className={styles.wheel}
            style={{
              background:
                'conic-gradient(from 0deg, #ff3b30, #ff9500, #ffcc00, #34c759, #00c7be, #32ade6, #007aff, #5856d6, #af52de, #ff2d55, #ff3b30)',
            }}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
          >
            <div className={styles.wheelOverlayLight} />
            <div className={styles.wheelOverlayDark} />
            <div className={styles.pip} style={{ transform: `translate(${pipX}px, ${pipY}px)` }}>
              <div className={styles.pipCenter} />
            </div>
          </div>
        </div>

        <div className={styles.shadeRow}>
          <div className={styles.shadeLabels}>
            <span>
              <span className="material-symbols-outlined">dark_mode</span> Más oscuro
            </span>
            <span>
              Más claro <span className="material-symbols-outlined">light_mode</span>
            </span>
          </div>
          <input
            className={styles.rangeInput}
            type="range"
            min={0}
            max={100}
            value={Math.round(hsl.l * 100)}
            onChange={(e) => setHsl((prev) => ({ ...prev, l: Number(e.target.value) / 100 }))}
          />
        </div>

        <div className={styles.presetsRow}>
          <div className={styles.presetsHeader}>
            <span className={styles.presetsTitle}>Colores comunes</span>
            <span className={styles.presetsHint}>Un toque</span>
          </div>
          <div className={styles.presetsGrid}>
            {PRESETS.map((p) => (
              <button
                key={p.hex}
                type="button"
                className={`${styles.presetSwatch} ${presetActivo?.hex === p.hex ? styles.presetSwatchActivo : ''}`}
                style={{ background: p.hex }}
                onClick={() => elegirPreset(p.hex)}
              >
                <span className={styles.presetLabel} style={{ color: esClaro(p.hex) ? '#111' : '#fff' }}>
                  {p.nombre}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className={styles.actions}>
          <button className={styles.resetButton} onClick={restablecer} type="button">
            <span className="material-symbols-outlined">undo</span>
            Restablecer
          </button>
          <button className={styles.applyButton} onClick={() => onGuardar(hexElegido)} type="button">
            <span className="material-symbols-outlined">check</span>
            Guardar color
          </button>
        </div>
      </div>
    </div>
  );
}

function esClaro(hex: string): boolean {
  const { l } = hexToHsl(hex);
  return l > 0.6;
}
