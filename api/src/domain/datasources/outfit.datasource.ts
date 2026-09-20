import { Pesos } from '../entitites/preferencia.entity';
import { OutfitEntity } from '../entitites/outfit.entity';
import { Clima, Ocasion, SenalFeedback } from '../enums';

export interface CrearOutfitProps {
  usuarioid: number;
  ocasion: Ocasion;
  clima: Clima;
  puntaje: number;
  desglose: Pesos;
  items: { prendaid: number; slot: string }[];
}

export abstract class OutfitDatasource {
  abstract create(props: CrearOutfitProps): Promise<OutfitEntity>;
  abstract getAll(usuarioid: number): Promise<OutfitEntity[]>;
  abstract getGuardados(usuarioid: number): Promise<OutfitEntity[]>;
  abstract getById(id: number, usuarioid: number): Promise<OutfitEntity | null>;
  abstract getByIdInterno(id: number): Promise<OutfitEntity | null>;
  abstract registrarFeedback(outfitid: number, usuarioid: number, senal: SenalFeedback): Promise<void>;
  abstract contarFeedbackHoy(usuarioid: number): Promise<number>;
  abstract eliminar(id: number, usuarioid: number): Promise<void>;
  abstract marcarComposite(id: number, objectkeycomposite: string): Promise<void>;
}
