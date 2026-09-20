import sharp from 'sharp';
import { OutfitRenderer, PrendaParaRenderizar } from '../../domain/services/outfit-renderer';
import { hslToRgb } from '../../domain/utils/color-math';

const CANVAS_ANCHO = 1080;
const CANVAS_ALTO = 1350;

interface Caja {
  x: number;
  y: number;
  w: number;
  h: number;
}

// Coordenadas del plan tecnico (seccion "Como se compone el flat-lay").
// Fijas por slot: el traslape entre abrigo/top y entre top/bottom es
// intencional, imita como se ve una prenda real encima de otra.
const CAJAS: Record<string, Caja> = {
  abrigo: { x: 60, y: 80, w: 420, h: 560 },
  top: { x: 330, y: 120, w: 420, h: 520 },
  bottom: { x: 360, y: 580, w: 380, h: 620 },
  calzado: { x: 130, y: 1050, w: 300, h: 220 },
  accesorio: { x: 780, y: 1040, w: 220, h: 220 },
};

// De atras hacia adelante, igual que el campo `capa` de Categoria.
const ORDEN_CAPAS = ['abrigo', 'top', 'bottom', 'calzado', 'accesorio'];

const SOMBRA_BLUR = 6;
const SOMBRA_OPACIDAD = 0.18;
const SOMBRA_DESPLAZAMIENTO = 8;

export class FlatLayRenderer implements OutfitRenderer {
  readonly name = 'flatlay';
  readonly costPerImageUsd = 0;

  async render(prendas: PrendaParaRenderizar[]): Promise<Buffer> {
    const fondo = this.colorDeFondo(prendas);

    const capas: sharp.OverlayOptions[] = [];
    for (const slot of ORDEN_CAPAS) {
      const prenda = prendas.find((p) => p.slot === slot);
      const caja = CAJAS[slot];
      if (!prenda || !caja) continue;
      capas.push(...(await this.componerConSombra(prenda.cutout, caja)));
    }

    return sharp({
      create: { width: CANVAS_ANCHO, height: CANVAS_ALTO, channels: 3, background: fondo },
    })
      .composite(capas)
      .webp({ quality: 90 })
      .toBuffer();
  }

  /**
   * El fondo no es blanco puro: se deriva del matiz de la prenda ancla
   * (el top, o la primera prenda si no hay top) llevado a saturacion 0.06
   * y luminosidad 0.94, para que acompañe al conjunto sin competir.
   */
  private colorDeFondo(prendas: PrendaParaRenderizar[]): { r: number; g: number; b: number } {
    const ancla = prendas.find((p) => p.slot === 'top') ?? prendas[0];
    const hue = ancla?.colorprimariohsl?.[0] ?? 0;
    const [r, g, b] = hslToRgb([hue, 0.06, 0.94]);
    return { r, g, b };
  }

  private async componerConSombra(cutout: Buffer, caja: Caja): Promise<sharp.OverlayOptions[]> {
    const { data: recorte, info } = await sharp(cutout)
      .resize({ width: caja.w, height: caja.h, fit: 'inside' })
      .toBuffer({ resolveWithObject: true });

    const left = Math.round(caja.x + (caja.w - info.width) / 2);
    const top = Math.round(caja.y + (caja.h - info.height) / 2);

    const alfaSombra = await sharp(recorte).extractChannel(3).blur(SOMBRA_BLUR).linear(SOMBRA_OPACIDAD, 0).toBuffer();

    // OJO: la base debe crearse SIN canal alfa propio (channels: 3). Si ya
    // trae uno (channels: 4), joinChannel() agrega un 5to canal en vez de
    // reemplazarlo, y ese canal se descarta al exportar a PNG: la sombra
    // queda opaca porque el alfa original (1) nunca se toca. Mismo tipo de
    // gotcha que en sharp-image.processor.impl.ts, pero al reves.
    const negro = await sharp({
      create: { width: info.width, height: info.height, channels: 3, background: { r: 0, g: 0, b: 0 } },
    })
      .png()
      .toBuffer();
    const sombra = await sharp(negro).joinChannel(alfaSombra).png().toBuffer();

    return [
      { input: sombra, left: left + SOMBRA_DESPLAZAMIENTO, top: top + SOMBRA_DESPLAZAMIENTO },
      { input: recorte, left, top },
    ];
  }
}
