import { ColorVetado, PerfilEstilo, Pesos, PreferenciaEntity, VetoPar } from '../entitites/preferencia.entity';

export abstract class PreferenciaRepository {
  abstract getOrCrear(usuarioid: number): Promise<PreferenciaEntity>;
  abstract actualizarPesos(usuarioid: number, pesos: Pesos): Promise<PreferenciaEntity>;
  abstract establecerPerfil(usuarioid: number, perfiles: PerfilEstilo[], pesos: Pesos): Promise<PreferenciaEntity>;
  abstract actualizarColoresVetados(usuarioid: number, coloresvetados: ColorVetado[]): Promise<PreferenciaEntity>;
  abstract actualizarParesVetados(usuarioid: number, paresvetados: VetoPar[]): Promise<PreferenciaEntity>;
}
