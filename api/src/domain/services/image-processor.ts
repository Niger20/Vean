export interface CutoutResult {
  cutout: Buffer; // PNG recortado al bounding box del alfa + margen del 4%
  thumb: Buffer; // WebP, 320px de lado mayor
  calidadRecorte: number; // 0..1
}

export interface ImageProcessor {
  normalizar(original: Buffer): Promise<Buffer>; // EXIF, HEIC, sRGB
  procesarRecorte(pngConAlfa: Buffer): Promise<CutoutResult>;
}
