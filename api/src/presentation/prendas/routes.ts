import { Router } from 'express';
import { CategoriaDatasourceImpl, PrendaDatasourceImpl } from '../../infrastructure/datasource';
import { objectStorage } from '../../infrastructure/factories';
import { pgBossQueue } from '../../infrastructure/queue';
import { CategoriaRepositoryImpl, PrendaRepositoryImpl } from '../../infrastructure/repositories';
import { PrendasController } from './controller';

export class PrendasRoutes {
  static get routes(): Router {
    const router = Router();

    const prendaRepository = new PrendaRepositoryImpl(new PrendaDatasourceImpl());
    const categoriaRepository = new CategoriaRepositoryImpl(new CategoriaDatasourceImpl());

    const controller = new PrendasController(prendaRepository, categoriaRepository, objectStorage, pgBossQueue);

    router.post('/upload-intent', controller.createUploadIntent);
    router.post('/', controller.confirmUpload);
    router.get('/', controller.getPrendas);
    router.delete('/:id', controller.eliminarPrenda);
    router.put('/:id/atributos', controller.corregirAtributos);

    return router;
  }
}
