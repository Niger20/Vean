export type { Prenda } from '../../components/prenda/PrendaCard';

export interface Subcategoria {
  id: number;
  categoriaid: number;
  slug: string;
  formalidaddefecto: number;
  climasdefecto: string[];
}

export interface Categoria {
  id: number;
  slug: string;
  capa: number;
  obligatoria: boolean;
  subcategorias: Subcategoria[];
}
