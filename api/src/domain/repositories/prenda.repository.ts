import { CorregirAtributosProps, CrearPrendaProps, MarcarListoProps } from '../datasources';
import { PrendaEntity } from '../entitites';

export abstract class PrendaRepository {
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
