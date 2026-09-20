import { useMemo, useState } from 'react';
import type { Categoria, Prenda } from './types';

export function useClosetFilters(prendas: Prenda[], categorias: Categoria[]) {
  const [categoriaSlug, setCategoriaSlug] = useState<string>('todas');

  const subcategoriaIdsPorCategoria = useMemo(() => {
    const mapa = new Map<string, Set<number>>();
    categorias.forEach((c) => mapa.set(c.slug, new Set(c.subcategorias.map((s) => s.id))));
    return mapa;
  }, [categorias]);

  const prendasFiltradas = useMemo(() => {
    if (categoriaSlug === 'todas') return prendas;
    const ids = subcategoriaIdsPorCategoria.get(categoriaSlug);
    return prendas.filter((p) => ids?.has(p.subcategoriaid));
  }, [prendas, categoriaSlug, subcategoriaIdsPorCategoria]);

  const conteos = useMemo(() => {
    const base: Record<string, number> = { todas: prendas.length };
    categorias.forEach((c) => {
      const ids = new Set(c.subcategorias.map((s) => s.id));
      base[c.slug] = prendas.filter((p) => ids.has(p.subcategoriaid)).length;
    });
    return base;
  }, [prendas, categorias]);

  return { categoriaSlug, setCategoriaSlug, prendasFiltradas, conteos };
}
