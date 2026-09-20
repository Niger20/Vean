import type { Categoria } from './types';
import styles from './CategoryPills.module.css';

interface CategoryPillsProps {
  categorias: Categoria[];
  categoriaSlug: string;
  conteos: Record<string, number>;
  onSelect: (slug: string) => void;
}

export function CategoryPills({ categorias, categoriaSlug, conteos, onSelect }: CategoryPillsProps) {
  return (
    <nav className={styles.nav} aria-label="Categorias de prendas">
      <button
        className={`${styles.pill} ${categoriaSlug === 'todas' ? styles.pillActive : ''}`}
        onClick={() => onSelect('todas')}
      >
        Todas
        <span className={`${styles.count} ${categoriaSlug === 'todas' ? styles.countActive : ''}`}>
          {conteos.todas ?? 0}
        </span>
      </button>
      {categorias.map((c) => (
        <button
          key={c.slug}
          className={`${styles.pill} ${categoriaSlug === c.slug ? styles.pillActive : ''}`}
          onClick={() => onSelect(c.slug)}
        >
          {c.slug}
          <span className={`${styles.count} ${categoriaSlug === c.slug ? styles.countActive : ''}`}>
            {conteos[c.slug] ?? 0}
          </span>
        </button>
      ))}
    </nav>
  );
}
