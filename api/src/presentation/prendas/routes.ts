import { Router } from 'express';
import { PrendaDatasourceImpl } from '../../infrastructure/datasource/prenda.datasource.impl';
import { PrendaRepositoryImpl } from '../../infrastructure/repositories/prenda.repository.impl';
import { CategoriaDatasourceImpl } from '../../infrastructure/datasource/categoria.datasource.impl';
import { CategoriaRepositoryImpl } from '../../infrastructure/repositories/categoria.repository.impl';
import { objectStorage } from '../../infrastructure/factories/object-storage.factory';
import { pgBossQueue } from '../../infrastructure/queue/pgboss.queue.impl';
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
