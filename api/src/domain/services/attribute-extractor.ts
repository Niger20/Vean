import { Patron } from '../enums';

export interface AtributosExtraidos {
  colorPrimarioLab: [number, number, number];
  colorPrimarioHsl: [number, number, number];
  colorSecundarioLab: [number, number, number] | null;
  esNeutro: boolean;
  patron: Patron;
}

export interface AttributeExtractor {
  extraer(cutout: Buffer): Promise<AtributosExtraidos>;
}
