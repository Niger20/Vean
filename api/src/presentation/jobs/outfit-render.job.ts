import { RenderizarOutfit } from '../../domain/use-cases/outfit';
import { logger } from '../../config';
import { OutfitDatasourceImpl, PrendaDatasourceImpl } from '../../infrastructure/datasource';
import { objectStorage } from '../../infrastructure/factories';
import { FlatLayRenderer } from '../../infrastructure/rendering';
import { OutfitRepositoryImpl, PrendaRepositoryImpl } from '../../infrastructure/repositories';

export interface OutfitRenderJobData {
  outfitId: number;
}

export class OutfitRenderJob {
  static get handler(): (data: OutfitRenderJobData) => Promise<void> {
    const outfitRepository = new OutfitRepositoryImpl(new OutfitDatasourceImpl());
    const prendaRepository = new PrendaRepositoryImpl(new PrendaDatasourceImpl());
    const renderizarOutfit = new RenderizarOutfit(outfitRepository, prendaRepository, objectStorage, new FlatLayRenderer());

    return async ({ outfitId }) => {
      logger.info({ outfitId }, 'Componiendo flat-lay del outfit');
      try {
        await renderizarOutfit.execute(outfitId);
        logger.info({ outfitId }, 'Flat-lay listo');
      } catch (err) {
        logger.error({ err, outfitId }, 'Fallo al componer el outfit');
        throw err;
      }
    };
  }
}
