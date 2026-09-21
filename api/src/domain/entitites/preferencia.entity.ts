import { ClaveRegla, PerfilEstilo } from '../enums';

export type Pesos = Record<ClaveRegla, number>;

export interface VetoPar {
  prendaIdA: number;
  prendaIdB: number;
}

export interface ColorVetado {
  hue: number;
  conteo: number;
}

export class PreferenciaEntity {
  constructor(
    public readonly usuarioid: number,
    public readonly pesos: Pesos,
    public readonly coloresvetados: ColorVetado[],
    public readonly paresvetados: VetoPar[],
    public readonly perfilestilo: PerfilEstilo[],
  ) {}
}
