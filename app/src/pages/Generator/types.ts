import type { Prenda } from '../../components/prenda/PrendaCard';

export type Ocasion = 'CASA' | 'TRABAJO' | 'ESTUDIO' | 'SALIDA' | 'FORMAL' | 'DEPORTE';
export type Clima = 'CALOR' | 'LLUVIA' | 'FRESCO';
export type SenalFeedback = 'LIKE' | 'DISLIKE' | 'GUARDADO' | 'USADO' | 'OMITIDO' | 'REGENERADO';
export type Slot = 'top' | 'bottom' | 'abrigo' | 'calzado' | 'accesorio';

export interface OutfitPrenda extends Prenda {
  slot: string;
}

export interface Outfit {
  id: number;
  ocasion: Ocasion;
  clima: Clima;
  puntaje: number;
  desglose: Record<string, number>;
  objectkeycomposite: string | null;
  compositeUrl: string | null;
  creadoen: string;
  prendas: OutfitPrenda[];
}
