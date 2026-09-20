import { PrendaEntity } from '../../../entitites/prenda.entity';
import { Clima, Ocasion } from '../../../enums';

export type Slot = 'top' | 'bottom' | 'abrigo' | 'calzado' | 'accesorio';

export interface Contexto {
  ocasion: Ocasion;
  clima: Clima;
  evitarRecientes?: boolean;
}

export interface CandidatoOutfit {
  porSlot: Partial<Record<Slot, PrendaEntity>>;
  prendas: PrendaEntity[];
}
