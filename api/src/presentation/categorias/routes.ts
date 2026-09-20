import { Router } from 'express';
import { CategoriaDatasourceImpl } from '../../infrastructure/datasource/categoria.datasource.impl';
import { CategoriaRepositoryImpl } from '../../infrastructure/repositories/categoria.repository.impl';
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
