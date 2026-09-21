import { Router } from 'express';
import { CategoriaDatasourceImpl } from '../../infrastructure/datasource';
import { CategoriaRepositoryImpl } from '../../infrastructure/repositories';
import { CategoriasController } from './controller';

export class CategoriasRoutes {
  static get routes(): Router {
    const router = Router();

    const categoriaRepository = new CategoriaRepositoryImpl(new CategoriaDatasourceImpl());
    const controller = new CategoriasController(categoriaRepository);

    router.get('/', controller.getCategorias);

    return router;
  }
}
