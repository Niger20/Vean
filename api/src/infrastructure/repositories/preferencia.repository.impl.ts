import { PreferenciaDatasource } from '../../domain/datasources/preferencia.datasource';
import { ColorVetado, PerfilEstilo, Pesos, PreferenciaEntity, VetoPar } from '../../domain/entitites/preferencia.entity';
import { PreferenciaRepository } from '../../domain/repositories/preferencia.repository';

export class PreferenciaRepositoryImpl extends PreferenciaRepository {
  constructor(private readonly datasource: PreferenciaDatasource) {
    super();
  }

  getOrCrear(usuarioid: number): Promise<PreferenciaEntity> {
    return this.datasource.getOrCrear(usuarioid);
  }

  actualizarPesos(usuarioid: number, pesos: Pesos): Promise<PreferenciaEntity> {
    return this.datasource.actualizarPesos(usuarioid, pesos);
  }

  establecerPerfil(usuarioid: number, perfiles: PerfilEstilo[], pesos: Pesos): Promise<PreferenciaEntity> {
    return this.datasource.establecerPerfil(usuarioid, perfiles, pesos);
  }

  actualizarColoresVetados(usuarioid: number, coloresvetados: ColorVetado[]): Promise<PreferenciaEntity> {
    return this.datasource.actualizarColoresVetados(usuarioid, coloresvetados);
  }

  actualizarParesVetados(usuarioid: number, paresvetados: VetoPar[]): Promise<PreferenciaEntity> {
    return this.datasource.actualizarParesVetados(usuarioid, paresvetados);
  }
}
