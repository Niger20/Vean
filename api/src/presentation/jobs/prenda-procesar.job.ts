import { ProcesarPrenda } from '../../domain/use-cases/prenda';
import { logger } from '../../config';
import { CategoriaDatasourceImpl, PrendaDatasourceImpl } from '../../infrastructure/datasource';
import { objectStorage } from '../../infrastructure/factories';
import { SharpAttributeExtractor, SharpImageProcessor } from '../../infrastructure/imaging';
import { CategoriaRepositoryImpl, PrendaRepositoryImpl } from '../../infrastructure/repositories';
import { HttpRembgRemover } from '../../infrastructure/vision';

export interface ProcesarPrendaJobData {
  prendaId: number;
}

export class PrendaProcesarJob {
  static get handler(): (data: ProcesarPrendaJobData) => Promise<void> {
    const prendaRepository = new PrendaRepositoryImpl(new PrendaDatasourceImpl());
    const categoriaRepository = new CategoriaRepositoryImpl(new CategoriaDatasourceImpl());

    const procesarPrenda = new ProcesarPrenda(
      prendaRepository,
      categoriaRepository,
      objectStorage,
      new HttpRembgRemover(),
      new SharpImageProcessor(),
      new SharpAttributeExtractor(),
    );

    return async ({ prendaId }) => {
      logger.info({ prendaId }, 'Procesando prenda');
      try {
        await procesarPrenda.execute(prendaId);
        logger.info({ prendaId }, 'Prenda lista');
      } catch (err) {
        logger.error({ err, prendaId }, 'Fallo al procesar prenda');
        throw err;
      }
    };
  }
}
