import styles from './ConfirmarEliminarPrendaModal.module.css';

const KEYFRAMES = `
  @keyframes vean-pulseRing { 0% { r: 52px; opacity: 0.8; } 50% { r: 68px; opacity: 0.15; } 100% { r: 52px; opacity: 0.8; } }
  @keyframes vean-lidFloat { 0%, 100% { transform: translateY(0) rotate(0deg); } 25% { transform: translateY(-7px) rotate(-8deg); } 55% { transform: translateY(-4px) rotate(4deg); } }
  @keyframes vean-trashShake { 0%, 100% { transform: rotate(0deg); } 20% { transform: rotate(-2.5deg); } 35% { transform: rotate(2.5deg); } 50% { transform: rotate(-1.5deg); } 65% { transform: rotate(1.5deg); } }
  @keyframes vean-garmentDisintegrate { 0%, 100% { opacity: 0.9; transform: scale(1) translateY(0); } 35% { opacity: 0.5; transform: scale(0.92) translateY(3px); } 60% { opacity: 0.15; transform: scale(0.7) translateY(8px); } }
  @keyframes vean-particleFloat1 { 0% { transform: translate(0, 0) scale(0.8); opacity: 0; } 30% { opacity: 1; } 100% { transform: translate(-16px, -24px) scale(0.2); opacity: 0; } }
  @keyframes vean-particleFloat2 { 0% { transform: translate(0, 0) scale(0.8); opacity: 0; } 35% { opacity: 1; } 100% { transform: translate(18px, -22px) scale(0.2); opacity: 0; } }
  @keyframes vean-particleFloat3 { 0% { transform: translate(0, 0) scale(0.8); opacity: 0; } 25% { opacity: 1; } 100% { transform: translate(-8px, -28px) scale(0.2); opacity: 0; } }
  .vean-ring-anim { animation: vean-pulseRing 2.8s cubic-bezier(0.4, 0, 0.2, 1) infinite; transform-origin: 80px 80px; }
  .vean-lid-group { animation: vean-lidFloat 2.8s cubic-bezier(0.34, 1.56, 0.64, 1) infinite; transform-origin: 64px 58px; }
  .vean-can-group { animation: vean-trashShake 2.8s ease-in-out infinite; transform-origin: 80px 92px; }
  .vean-garment-ghost { animation: vean-garmentDisintegrate 2.8s ease-in-out infinite; transform-origin: 80px 88px; }
  .vean-p1 { animation: vean-particleFloat1 2.8s ease-out infinite; }
  .vean-p2 { animation: vean-particleFloat2 2.8s ease-out infinite 0.25s; }
  .vean-p3 { animation: vean-particleFloat3 2.8s ease-out infinite 0.5s; }
`;

export function TrashCanIcon() {
  return (
    <svg className={styles.icon} viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <style>{KEYFRAMES}</style>
      </defs>
      <circle cx="80" cy="80" fill="none" r="58" stroke="currentColor" strokeOpacity="0.08" strokeWidth="1" />
      <circle
        className="vean-ring-anim"
        cx="80"
        cy="80"
        fill="none"
        r="54"
        stroke="currentColor"
        strokeDasharray="3 3"
        strokeOpacity="0.3"
      />
      <circle cx="80" cy="80" fill="currentColor" fillOpacity="0.04" r="42" />

      <g
        className="vean-garment-ghost"
        fill="none"
        opacity="0.45"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.2"
      >
        <path d="M72 74 L76 71 C78 73 82 73 84 71 L88 74 L94 77 L90 85 L87 83 L87 96 L73 96 L73 83 L70 85 L66 77 Z" />
        <path d="M76 71 L80 75 L84 71" strokeWidth="1" />
      </g>

      <g fill="currentColor" opacity="0.6">
        <rect className="vean-p1" height="2" rx="0.5" width="2" x="72" y="66" />
        <circle className="vean-p2" cx="88" cy="64" r="1.2" />
        <rect className="vean-p3" height="1.5" rx="0.4" width="1.5" x="80" y="60" />
      </g>

      <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6">
        <g className="vean-lid-group">
          <path d="M74 54 C74 52.2 75.8 51 78 51 L82 51 C84.2 51 86 52.2 86 54" />
          <path d="M62 58 L98 58" strokeWidth="1.8" />
          <path d="M68 58 L70 54 L90 54 L92 58" />
        </g>
        <g className="vean-can-group">
          <path d="M66 64 L70 102 C70.4 104.2 72.2 106 74.5 106 L85.5 106 C87.8 106 89.6 104.2 90 102 L94 64" />
          <line strokeDasharray="1 3" strokeOpacity="0.5" strokeWidth="1.2" x1="75" x2="76.5" y1="70" y2="98" />
          <line strokeOpacity="0.6" strokeWidth="1.2" x1="80" x2="80" y1="70" y2="98" />
          <line strokeDasharray="1 3" strokeOpacity="0.5" strokeWidth="1.2" x1="85" x2="83.5" y1="70" y2="98" />
        </g>
      </g>
    </svg>
  );
}
