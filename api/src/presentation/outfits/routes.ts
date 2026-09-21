import { Router } from 'express';
import {
  CategoriaDatasourceImpl,
  OutfitDatasourceImpl,
  PreferenciaDatasourceImpl,
  PrendaDatasourceImpl,
} from '../../infrastructure/datasource';
import { objectStorage } from '../../infrastructure/factories';
import { pgBossQueue } from '../../infrastructure/queue';
import {
  CategoriaRepositoryImpl,
  OutfitRepositoryImpl,
  PreferenciaRepositoryImpl,
  PrendaRepositoryImpl,
} from '../../infrastructure/repositories';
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
