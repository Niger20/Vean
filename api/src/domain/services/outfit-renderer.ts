export interface PrendaParaRenderizar {
  slot: string;
  cutout: Buffer;
  colorprimariohsl: number[];
  esneutro: boolean | null;
}

export interface OutfitRenderer {
  /** Compone el flat-lay del outfit a partir de los recortes ya listos. Devuelve WebP. */
  render(prendas: PrendaParaRenderizar[]): Promise<Buffer>;
  readonly name: string;
  readonly costPerImageUsd: number;
}
