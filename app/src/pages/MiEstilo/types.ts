import type { OutfitPrenda } from '../Generator/types';

export type ClaveRegla =
  | 'armoniaColor'
  | 'contrasteLuminosidad'
  | 'coherenciaFormalidad'
  | 'ajusteOcasion'
  | 'aptitudClima'
  | 'equilibrioPatrones'
  | 'novedad';

export type Pesos = Record<ClaveRegla, number>;
export type PerfilEstilo = 'clasico' | 'casual' | 'deportivo' | 'arreglado' | 'minimalista' | 'colorido';

export interface ColorVetado {
  hue: number;
  conteo: number;
}

export interface VetoPar {
  prendaIdA: number;
  prendaIdB: number;
}

export interface VetoPrendaDetalle {
  id: number;
  imageUrl: string;
}

export interface VetoDetalle {
  prendaIdA: number;
  prendaIdB: number;
  a: VetoPrendaDetalle | null;
  b: VetoPrendaDetalle | null;
}

export interface Preferencia {
  usuarioid: number;
  pesos: Pesos;
  coloresvetados: ColorVetado[];
  paresvetados: VetoPar[];
  paresvetadosDetalle: VetoDetalle[];
  perfilestilo: PerfilEstilo[];
}

export interface OpcionOnboarding {
  prendas: OutfitPrenda[];
  desglose: Pesos;
  puntaje: number;
}

export interface ParOnboarding {
  a: OpcionOnboarding;
  b: OpcionOnboarding;
}
