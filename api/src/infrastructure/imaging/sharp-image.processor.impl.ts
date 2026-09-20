import sharp from 'sharp';
import { CutoutResult, ImageProcessor } from '../../domain/services/image-processor';

const MARGEN_PORCENTAJE = 0.04;
const THUMB_LADO_MAYOR = 320;
const TRIM_THRESHOLD = 10;

// Umbral de "semitransparente": ni opaco ni transparente del todo.
const ALFA_SEMITRANSPARENTE_MIN = 15;
const ALFA_SEMITRANSPARENTE_MAX = 240;

export class SharpImageProcessor implements ImageProcessor {
  async normalizar(original: Buffer): Promise<Buffer> {
    return sharp(original)
      .rotate() // aplica la orientacion EXIF y la descarta
      .toColorspace('srgb')
      .jpeg({ quality: 92 })
      .toBuffer();
  }

  async procesarRecorte(pngConAlfa: Buffer): Promise<CutoutResult> {
    const alfaSuavizada = await sharp(pngConAlfa)
      .extractChannel(3)
      // Feather: desenfoca el borde binario del recorte de rembg.
      // Erosion aproximada: el ajuste lineal empuja hacia 0 los valores
      // intermedios que deja el blur, "encogiendo" el halo ~1px sin
      // necesitar una operacion morfologica real (sharp no la expone).
      .blur(1.1)
      .linear(1.15, -18)
      .toBuffer();

    // OJO: joinChannel() necesita que la base ya este materializada en un
    // buffer (.toBuffer() antes de encadenarlo). Si se encadena directo
    // sobre .removeAlpha() sin ese paso intermedio, sharp compone mal el
    // canal (en pruebas: deja el fondo transparente como opaco y negro,
    // o descarta casi toda la imagen, segun la version). Es un detalle no
    // documentado de la libreria, no una eleccion de diseno.
    const rgbSinAlfa = await sharp(pngConAlfa).removeAlpha().png().toBuffer();
    const compuesta = await sharp(rgbSinAlfa).joinChannel(alfaSuavizada).png().toBuffer();

    const { data, info } = await sharp(compuesta)
      .trim({ threshold: TRIM_THRESHOLD })
      .raw()
      .toBuffer({ resolveWithObject: true });

    const calidadRecorte = this.calcularCalidadRecorte(data, info.width, info.height, info.channels);

    const marginX = Math.round(info.width * MARGEN_PORCENTAJE);
    const marginY = Math.round(info.height * MARGEN_PORCENTAJE);

    const cutout = await sharp(data, { raw: { width: info.width, height: info.height, channels: info.channels as 4 } })
      .extend({
        top: marginY,
        bottom: marginY,
        left: marginX,
        right: marginX,
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      })
      // WebP en vez de PNG: 60-70% menos peso con alfa, sin perdida visible.
      .webp({ quality: 92, alphaQuality: 100 })
      .toBuffer();

    const thumb = await sharp(cutout)
      .resize({ width: THUMB_LADO_MAYOR, height: THUMB_LADO_MAYOR, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 85 })
      .toBuffer();

    return { cutout, thumb, calidadRecorte };
  }

  /**
   * Aproxima la calidad del recorte con la proporcion de pixeles
   * semitransparentes en el anillo perimetral del bounding box recortado.
   * No es un contorno real del maniqui, pero en prendas (formas mayormente
   * convexas) el borde del bbox coincide con el borde de la silueta en la
   * mayoria de los lados, y es barato de calcular.
   */
  private calcularCalidadRecorte(data: Buffer, width: number, height: number, channels: number): number {
    const anillo = Math.max(3, Math.round(Math.min(width, height) * 0.03));
    let total = 0;
    let semitransparentes = 0;

    for (let y = 0; y < height; y++) {
      const enBandaVertical = y < anillo || y >= height - anillo;
      for (let x = 0; x < width; x++) {
        const enBandaHorizontal = x < anillo || x >= width - anillo;
        if (!enBandaVertical && !enBandaHorizontal) continue;

        const alfa = data[(y * width + x) * channels + 3];
        total++;
        if (alfa > ALFA_SEMITRANSPARENTE_MIN && alfa < ALFA_SEMITRANSPARENTE_MAX) semitransparentes++;
      }
    }

    if (total === 0) return 0;
    const calidad = 1 - semitransparentes / total;
    return Math.max(0, Math.min(1, calidad));
  }
}
