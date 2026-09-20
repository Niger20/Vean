import { ColorVetado, PerfilEstilo, Pesos, PreferenciaEntity, VetoPar } from '../entitites/preferencia.entity';

export abstract class PreferenciaDatasource {
  /** Crea la fila con los pesos globales por defecto la primera vez que el usuario genera un outfit. */
  abstract getOrCrear(usuarioid: number): Promise<PreferenciaEntity>;
  abstract actualizarPesos(usuarioid: number, pesos: Pesos): Promise<PreferenciaEntity>;
  abstract establecerPerfil(usuarioid: number, perfiles: PerfilEstilo[], pesos: Pesos): Promise<PreferenciaEntity>;
  abstract actualizarColoresVetados(usuarioid: number, coloresvetados: ColorVetado[]): Promise<PreferenciaEntity>;
  abstract actualizarParesVetados(usuarioid: number, paresvetados: VetoPar[]): Promise<PreferenciaEntity>;
}
