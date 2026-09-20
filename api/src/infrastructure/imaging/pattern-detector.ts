import sharp from 'sharp';
import { Patron } from '../../domain/enums';

const LADO_ANALISIS = 220;
const ALFA_OPACO = 200;

// Umbrales de energia de borde (gradiente Sobel al cuadrado, promedio por pixel).
// Son hipotesis de partida, igual que los pesos del motor de outfits: se
// calibran con fotos reales de prendas estampadas/a rayas/a cuadros, no
// verdad revelada. Sin eso a mano, es el mejor punto de partida razonable.
const UMBRAL_LISO = 60;
const UMBRAL_CUADRO = 260;
const RATIO_RAYA = 2.2;

/**
 * Aproxima "Canny + FFT" del documento con gradiente Sobel manual sobre la
 * silueta ya recortada, restringido a pixeles opacos (para no confundir el
 * contorno del recorte con la textura de la tela). No es un clasificador de
 * patrones robusto, es la version barata que el MVP puede correr sin OpenCV;
 * el usuario siempre puede corregir el resultado desde la ficha.
 */
export async function detectarPatron(cutout: Buffer): Promise<Patron> {
  const alfaBuffer = await sharp(cutout)
    .resize(LADO_ANALISIS, LADO_ANALISIS, { fit: 'inside', withoutEnlargement: true })
    .ensureAlpha()
    .extractChannel(3)
    .raw()
    .toBuffer({ resolveWithObject: true });

  const grisBuffer = await sharp(cutout)
    .resize(LADO_ANALISIS, LADO_ANALISIS, { fit: 'inside', withoutEnlargement: true })
    .greyscale()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height } = grisBuffer.info;
  const gris = grisBuffer.data;
  const alfa = alfaBuffer.data;

  const esOpaco = (x: number, y: number) => alfa[y * width + x] > ALFA_OPACO;
  const valor = (x: number, y: number) => gris[y * width + x];

  let sumaGx2 = 0;
  let sumaGy2 = 0;
  let contados = 0;

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      if (!esOpaco(x, y)) continue;

      let vecinosOpacos = true;
      for (let dy = -1; dy <= 1 && vecinosOpacos; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (!esOpaco(x + dx, y + dy)) {
            vecinosOpacos = false;
            break;
          }
        }
      }
      if (!vecinosOpacos) continue;

      const gx =
        -valor(x - 1, y - 1) + valor(x + 1, y - 1) - 2 * valor(x - 1, y) + 2 * valor(x + 1, y) - valor(x - 1, y + 1) + valor(x + 1, y + 1);
      const gy =
        -valor(x - 1, y - 1) - 2 * valor(x, y - 1) - valor(x + 1, y - 1) + valor(x - 1, y + 1) + 2 * valor(x, y + 1) + valor(x + 1, y + 1);

      sumaGx2 += gx * gx;
      sumaGy2 += gy * gy;
      contados++;
    }
  }

  if (contados === 0) return 'LISO';

  const energiaPromedio = (sumaGx2 + sumaGy2) / contados;
  if (energiaPromedio < UMBRAL_LISO) return 'LISO';

  const ratio = (sumaGx2 + 1) / (sumaGy2 + 1);
  const esDireccional = ratio > RATIO_RAYA || ratio < 1 / RATIO_RAYA;

  if (esDireccional) return 'RAYA';
  if (energiaPromedio > UMBRAL_CUADRO) return 'CUADRO';
  return 'ESTAMPADO';
}
