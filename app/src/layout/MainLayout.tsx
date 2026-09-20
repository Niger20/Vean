import { Outlet, useLocation } from 'react-router-dom';
import { Header } from './Header';
import { BottomNav } from './BottomNav';
import styles from './MainLayout.module.css';

const TITULOS: Record<string, string> = {
  '/closet': 'Clóset',
  '/generator': 'Generador',
  '/outfits': 'Outfits',
  '/mi-estilo': 'Mi estilo',
};

export function MainLayout() {
  const { pathname } = useLocation();
  const titulo = TITULOS[pathname] ?? 'Vean';

  return (
    <div className={styles.layout}>
      <Header titulo={titulo} />
      <div className={styles.content}>
        <Outlet />
      </div>
      <BottomNav />
    </div>
  );
}
