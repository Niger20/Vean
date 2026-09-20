import {
  CorregirAtributosProps,
  CrearPrendaProps,
  MarcarListoProps,
  PrendaDatasource,
} from '../../domain/datasources/prenda.datasource';
import { PrendaEntity } from '../../domain/entitites/prenda.entity';
import { PrendaRepository } from '../../domain/repositories/prenda.repository';

export class PrendaRepositoryImpl extends PrendaRepository {
  constructor(private readonly datasource: PrendaDatasource) {
    super();
  }

  create(props: CrearPrendaProps): Promise<PrendaEntity> {
    return this.datasource.create(props);
  }

  getAll(usuarioid: number): Promise<PrendaEntity[]> {
    return this.datasource.getAll(usuarioid);
  }

  getListas(usuarioid: number): Promise<PrendaEntity[]> {
    return this.datasource.getListas(usuarioid);
  }

  getById(id: number, usuarioid: number): Promise<PrendaEntity | null> {
    return this.datasource.getById(id, usuarioid);
  }

  getByIdInterno(id: number): Promise<PrendaEntity | null> {
    return this.datasource.getByIdInterno(id);
  }

  marcarProcesando(id: number): Promise<PrendaEntity> {
    return this.datasource.marcarProcesando(id);
  }

  marcarListo(id: number, props: MarcarListoProps): Promise<PrendaEntity> {
    return this.datasource.marcarListo(id, props);
  }

  marcarFallo(id: number): Promise<PrendaEntity> {
    return this.datasource.marcarFallo(id);
  }

  eliminar(id: number, usuarioid: number): Promise<PrendaEntity> {
    return this.datasource.eliminar(id, usuarioid);
  }

  corregirAtributos(id: number, props: CorregirAtributosProps): Promise<PrendaEntity> {
    return this.datasource.corregirAtributos(id, props);
  }
}
