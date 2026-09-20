import { CorregirAtributosProps, CrearPrendaProps, MarcarListoProps } from '../datasources/prenda.datasource';
import { PrendaEntity } from '../entitites/prenda.entity';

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
