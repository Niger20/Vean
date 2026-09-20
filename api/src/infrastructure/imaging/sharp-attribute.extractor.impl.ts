import sharp from 'sharp';
import { AtributosExtraidos, AttributeExtractor } from '../../domain/services/attribute-extractor';
import { LAB, RGB, distanciaLab, kmeansLab, rgbToHsl, rgbToLab } from '../../domain/utils/color-math';
import { detectarPatron } from './pattern-detector';

const ALFA_OPACO = 200;
const RECORTE_LUMINOSIDAD = 0.1; // ignora 10% mas oscuro y 10% mas claro
const MAX_MUESTRAS = 4000;
const K_CLUSTERS = 3;
const PROPORCION_MIN_SECUNDARIO = 0.12;

interface Muestra {
  lab: LAB;
  rgb: RGB;
}

export class SharpAttributeExtractor implements AttributeExtractor {
  async extraer(cutout: Buffer): Promise<AtributosExtraidos> {
    const muestras = await this.muestrearPixelesOpacos(cutout);
    const patron = await detectarPatron(cutout);

    if (muestras.length === 0) {
      return {
        colorPrimarioLab: [50, 0, 0],
        colorPrimarioHsl: [0, 0, 0.5],
        colorSecundarioLab: null,
        esNeutro: true,
        patron,
      };
    }

    const clusters = kmeansLab(
      muestras.map((m) => m.lab),
      K_CLUSTERS,
    );

    const primario = clusters[0];
    const secundario =
      clusters[1] && clusters[1].tamano / muestras.length >= PROPORCION_MIN_SECUNDARIO ? clusters[1] : null;

    const rgbPrimario = this.rgbPromedioDelCluster(muestras, primario.centroide);
    const hslPrimario = rgbToHsl(rgbPrimario);

    const esNeutro = hslPrimario[1] < 0.15 || primario.centroide[0] < 20 || primario.centroide[0] > 85;

    return {
      colorPrimarioLab: primario.centroide,
      colorPrimarioHsl: hslPrimario,
      colorSecundarioLab: secundario?.centroide ?? null,
      esNeutro,
      patron,
    };
  }

  private rgbPromedioDelCluster(muestras: Muestra[], centroide: LAB): RGB {
    let masCercana = muestras[0];
    let mejorDist = Infinity;
    for (const m of muestras) {
      const d = distanciaLab(m.lab, centroide);
      if (d < mejorDist) {
        mejorDist = d;
        masCercana = m;
      }
    }
    return masCercana.rgb;
  }

  private async muestrearPixelesOpacos(cutout: Buffer): Promise<Muestra[]> {
    const { data, info } = await sharp(cutout).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const { width, height, channels } = info;

    const todas: Muestra[] = [];
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = (y * width + x) * channels;
        const alfa = data[idx + 3];
        if (alfa <= ALFA_OPACO) continue;

        const rgb: RGB = [data[idx], data[idx + 1], data[idx + 2]];
        todas.push({ rgb, lab: rgbToLab(rgb) });
      }
    }

    if (todas.length === 0) return [];

    todas.sort((a, b) => a.lab[0] - b.lab[0]);
    const descarte = Math.floor(todas.length * RECORTE_LUMINOSIDAD);
    const recortadas = todas.slice(descarte, todas.length - descarte || undefined);

    if (recortadas.length <= MAX_MUESTRAS) return recortadas;

    const paso = recortadas.length / MAX_MUESTRAS;
    const muestreadas: Muestra[] = [];
    for (let i = 0; i < MAX_MUESTRAS; i++) {
      muestreadas.push(recortadas[Math.floor(i * paso)]);
    }
    return muestreadas;
  }
}
