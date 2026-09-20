import { Router } from 'express';
import { CategoriaDatasourceImpl } from '../../infrastructure/datasource/categoria.datasource.impl';
import { OutfitDatasourceImpl } from '../../infrastructure/datasource/outfit.datasource.impl';
import { PreferenciaDatasourceImpl } from '../../infrastructure/datasource/preferencia.datasource.impl';
import { PrendaDatasourceImpl } from '../../infrastructure/datasource/prenda.datasource.impl';
import { objectStorage } from '../../infrastructure/factories/object-storage.factory';
import { pgBossQueue } from '../../infrastructure/queue/pgboss.queue.impl';
import { CategoriaRepositoryImpl } from '../../infrastructure/repositories/categoria.repository.impl';
import { OutfitRepositoryImpl } from '../../infrastructure/repositories/outfit.repository.impl';
import { PreferenciaRepositoryImpl } from '../../infrastructure/repositories/preferencia.repository.impl';
import { PrendaRepositoryImpl } from '../../infrastructure/repositories/prenda.repository.impl';
import { OutfitsController } from './controller';

export class OutfitsRoutes {
  static get routes(): Router {
    const router = Router();

    const outfitRepository = new OutfitRepositoryImpl(new OutfitDatasourceImpl());
    const prendaRepository = new PrendaRepositoryImpl(new PrendaDatasourceImpl());
    const categoriaRepository = new CategoriaRepositoryImpl(new CategoriaDatasourceImpl());
    const preferenciaRepository = new PreferenciaRepositoryImpl(new PreferenciaDatasourceImpl());

    const controller = new OutfitsController(
      outfitRepository,
      prendaRepository,
      categoriaRepository,
      preferenciaRepository,
      objectStorage,
      pgBossQueue,
    );

    router.post('/generate', controller.generateOutfits);
    router.get('/', controller.getOutfits);
    router.get('/guardados', controller.getOutfitsGuardados);
    router.get('/:id', controller.getOutfitById);
    router.post('/:id/feedback', controller.registrarFeedback);
    router.delete('/:id', controller.eliminarOutfit);

    return router;
  }
}
