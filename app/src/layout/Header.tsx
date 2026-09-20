import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { VeanLogo } from '../components/ui/VeanLogo';
import styles from './Header.module.css';

interface HeaderProps {
  titulo: string;
}

export function Header({ titulo }: HeaderProps) {
  const { usuario } = useAuth();
  const inicial = usuario?.nombre?.[0]?.toUpperCase() ?? '?';

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <div className={styles.brand}>
          <VeanLogo height={16} />
        </div>
        <h1 className={styles.title}>{titulo}</h1>
        <Link to="/mi-estilo" className={styles.profileLink} aria-label="Mi estilo">
          <span className={styles.avatar}>{inicial}</span>
        </Link>
      </div>
    </header>
  );
}
