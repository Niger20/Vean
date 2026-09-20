import { Router } from 'express';
import { CategoriaDatasourceImpl } from '../../infrastructure/datasource/categoria.datasource.impl';
import { PreferenciaDatasourceImpl } from '../../infrastructure/datasource/preferencia.datasource.impl';
import { PrendaDatasourceImpl } from '../../infrastructure/datasource/prenda.datasource.impl';
import { objectStorage } from '../../infrastructure/factories/object-storage.factory';
import { CategoriaRepositoryImpl } from '../../infrastructure/repositories/categoria.repository.impl';
import { PreferenciaRepositoryImpl } from '../../infrastructure/repositories/preferencia.repository.impl';
import { PrendaRepositoryImpl } from '../../infrastructure/repositories/prenda.repository.impl';
import { PreferenciasController } from './controller';

export class PreferenciasRoutes {
  static get routes(): Router {
    const router = Router();

    const preferenciaRepository = new PreferenciaRepositoryImpl(new PreferenciaDatasourceImpl());
    const prendaRepository = new PrendaRepositoryImpl(new PrendaDatasourceImpl());
    const categoriaRepository = new CategoriaRepositoryImpl(new CategoriaDatasourceImpl());

    const controller = new PreferenciasController(preferenciaRepository, prendaRepository, categoriaRepository, objectStorage);

    router.get('/', controller.getPreferencia);
    router.put('/', controller.actualizarPesos);
    router.post('/perfil', controller.establecerPerfil);
    router.post('/reiniciar', controller.reiniciar);
    router.get('/onboarding/par', controller.generarParOnboarding);
    router.post('/onboarding/elegir', controller.registrarEleccionOnboarding);
    router.post('/vetos', controller.agregarVeto);
    router.delete('/vetos', controller.quitarVeto);

    return router;
  }
}
