import { Clima, Ocasion } from '../enums';
import { Pesos } from './preferencia.entity';

export interface OutfitItemEntity {
  prendaid: number;
  slot: string;
}

export class OutfitEntity {
  constructor(
    public readonly id: number,
    public readonly usuarioid: number,
    public readonly ocasion: Ocasion,
    public readonly clima: Clima,
    public readonly puntaje: number,
    public readonly desglose: Pesos,
    public readonly items: OutfitItemEntity[],
    public readonly objectkeycomposite: string | null,
    public readonly creadoen: Date,
  ) {}
}
