import { createHash } from 'node:crypto';
import { OutfitRepository } from '../../repositories/outfit.repository';
import { PrendaRepository } from '../../repositories/prenda.repository';
import { ObjectStorage } from '../../services/object-storage';
import { OutfitRenderer, PrendaParaRenderizar } from '../../services/outfit-renderer';

const RENDERER_VERSION = 1;

export interface RenderizarOutfitUseCase {
  execute(outfitId: number): Promise<void>;
}

export class RenderizarOutfit implements RenderizarOutfitUseCase {
  constructor(
    private readonly outfitRepository: OutfitRepository,
    private readonly prendaRepository: PrendaRepository,
    private readonly objectStorage: ObjectStorage,
    private readonly outfitRenderer: OutfitRenderer,
  ) {}

  async execute(outfitId: number): Promise<void> {
    const outfit = await this.outfitRepository.getByIdInterno(outfitId);
    if (!outfit) throw new Error(`Outfit ${outfitId} no encontrado`);

    const objectKey = await this.resolverObjectKey(outfit.usuarioid, outfit.items.map((i) => i.prendaid));

    const yaExiste = await this.objectStorage.exists(objectKey);
    if (!yaExiste) {
      const paraRenderizar = await this.cargarCutouts(outfit.items);
      const composite = await this.outfitRenderer.render(paraRenderizar);
      await this.objectStorage.write(objectKey, composite, 'image/webp');
    }

    await this.outfitRepository.marcarComposite(outfitId, objectKey);
  }

  /**
   * Clave determinista: mismo conjunto de prendas + misma version del
   * renderer nunca se vuelve a componer, aunque el usuario regenere
   * el outfit muchas veces (seccion "Cache" del plan tecnico).
   */
  private async resolverObjectKey(usuarioid: number, prendaIds: number[]): Promise<string> {
    const idsOrdenados = [...prendaIds].sort((a, b) => a - b);
    const hash = createHash('sha256').update(idsOrdenados.join(',')).digest('hex');
    return `u/${usuarioid}/outfits/composite/${hash}-v${RENDERER_VERSION}.webp`;
  }

  private async cargarCutouts(items: { prendaid: number; slot: string }[]): Promise<PrendaParaRenderizar[]> {
    const prendas = await Promise.all(items.map((item) => this.prendaRepository.getByIdInterno(item.prendaid)));

    const resultado: PrendaParaRenderizar[] = [];
    for (let i = 0; i < prendas.length; i++) {
      const prenda = prendas[i];
      if (!prenda || !prenda.objectkeycutout) continue;

      const cutout = await this.objectStorage.read(prenda.objectkeycutout);
      resultado.push({
        slot: items[i].slot,
        cutout,
        colorprimariohsl: prenda.colorprimariohsl,
        esneutro: prenda.esneutro,
      });
    }

    return resultado;
  }
}
