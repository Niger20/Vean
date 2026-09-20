import { PrendaEntity } from '../entitites/prenda.entity';
import { Clima, Patron } from '../enums';

export interface CrearPrendaProps {
  usuarioid: number;
  subcategoriaid: number;
  objectkeyoriginal: string;
}

export interface MarcarListoProps {
  objectkeycutout: string;
  objectkeythumb: string;
  calidadrecorte: number;
  formalidad: number;
  climas: Clima[];
  colorprimariolab: number[];
  colorprimariohsl: number[];
  colorsecundariolab: number[] | null;
  esneutro: boolean;
  patron: Patron;
}

export interface CorregirAtributosProps {
  formalidad?: number;
  climas?: Clima[];
  patron?: Patron;
  material?: string | null;
  colorprimariolab?: number[];
  colorprimariohsl?: number[];
  esneutro?: boolean;
}

export abstract class PrendaDatasource {
  abstract create(props: CrearPrendaProps): Promise<PrendaEntity>;
  abstract getAll(usuarioid: number): Promise<PrendaEntity[]>;
  abstract getListas(usuarioid: number): Promise<PrendaEntity[]>;
  abstract getById(id: number, usuarioid: number): Promise<PrendaEntity | null>;
  abstract getByIdInterno(id: number): Promise<PrendaEntity | null>;
  abstract marcarProcesando(id: number): Promise<PrendaEntity>;
  abstract marcarListo(id: number, props: MarcarListoProps): Promise<PrendaEntity>;
  abstract marcarFallo(id: number): Promise<PrendaEntity>;
  abstract eliminar(id: number, usuarioid: number): Promise<PrendaEntity>;
  abstract corregirAtributos(id: number, props: CorregirAtributosProps): Promise<PrendaEntity>;
}
