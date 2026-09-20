import { logger } from './config/logger';
import { PrendaDatasourceImpl } from './infrastructure/datasource/prenda.datasource.impl';
import { PrendaRepositoryImpl } from './infrastructure/repositories/prenda.repository.impl';
import { CategoriaDatasourceImpl } from './infrastructure/datasource/categoria.datasource.impl';
import { CategoriaRepositoryImpl } from './infrastructure/repositories/categoria.repository.impl';
import { objectStorage } from './infrastructure/factories/object-storage.factory';
import { pgBossQueue } from './infrastructure/queue/pgboss.queue.impl';
import { HttpRembgRemover } from './infrastructure/vision/http-rembg.remover.impl';
import { SharpImageProcessor } from './infrastructure/imaging/sharp-image.processor.impl';
import { SharpAttributeExtractor } from './infrastructure/imaging/sharp-attribute.extractor.impl';
import { ProcesarPrenda } from './domain/use-cases/prenda/procesar-prenda';
import { OutfitDatasourceImpl } from './infrastructure/datasource/outfit.datasource.impl';
import { OutfitRepositoryImpl } from './infrastructure/repositories/outfit.repository.impl';
import { FlatLayRenderer } from './infrastructure/rendering/flatlay.renderer.impl';
import { RenderizarOutfit } from './domain/use-cases/outfit/renderizar-outfit';

async function main() {
  const prendaRepository = new PrendaRepositoryImpl(new PrendaDatasourceImpl());
  const categoriaRepository = new CategoriaRepositoryImpl(new CategoriaDatasourceImpl());
  const backgroundRemover = new HttpRembgRemover();
  const imageProcessor = new SharpImageProcessor();
  const attributeExtractor = new SharpAttributeExtractor();

  const procesarPrenda = new ProcesarPrenda(
    prendaRepository,
    categoriaRepository,
    objectStorage,
    backgroundRemover,
    imageProcessor,
    attributeExtractor,
  );

  await pgBossQueue.work<{ prendaId: number }>('prenda.procesar', async ({ prendaId }) => {
    logger.info({ prendaId }, 'Procesando prenda');
    try {
      await procesarPrenda.execute(prendaId);
      logger.info({ prendaId }, 'Prenda lista');
    } catch (err) {
      logger.error({ err, prendaId }, 'Fallo al procesar prenda');
      throw err;
    }
  });

  const outfitRepository = new OutfitRepositoryImpl(new OutfitDatasourceImpl());
  const outfitRenderer = new FlatLayRenderer();
  const renderizarOutfit = new RenderizarOutfit(outfitRepository, prendaRepository, objectStorage, outfitRenderer);

  await pgBossQueue.work<{ outfitId: number }>('outfit.render', async ({ outfitId }) => {
    logger.info({ outfitId }, 'Componiendo flat-lay del outfit');
    try {
      await renderizarOutfit.execute(outfitId);
      logger.info({ outfitId }, 'Flat-lay listo');
    } catch (err) {
      logger.error({ err, outfitId }, 'Fallo al componer el outfit');
      throw err;
    }
  });

  logger.info('Worker de Vean escuchando las colas prenda.procesar y outfit.render');
}

main().catch((err) => {
  logger.error({ err }, 'Error fatal en el worker');
  process.exit(1);
});
