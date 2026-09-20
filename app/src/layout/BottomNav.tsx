import { NavLink } from 'react-router-dom';
import styles from './BottomNav.module.css';

const DESTINOS = [
  { to: '/closet', icono: 'checkroom', etiqueta: 'Clóset' },
  { to: '/generator', icono: 'auto_awesome', etiqueta: 'Generar' },
  { to: '/outfits', icono: 'bookmark', etiqueta: 'Outfits' },
  { to: '/mi-estilo', icono: 'tune', etiqueta: 'Estilo' },
];

export function BottomNav() {
  return (
    <nav className={styles.nav} aria-label="Navegacion principal">
      <div className={styles.list}>
        {DESTINOS.map((d) => (
          <NavLink
            key={d.to}
            to={d.to}
            className={({ isActive }) => `${styles.item} ${isActive ? styles.active : ''}`}
          >
            <span className="material-symbols-outlined">{d.icono}</span>
            <span className={styles.label}>{d.etiqueta}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
