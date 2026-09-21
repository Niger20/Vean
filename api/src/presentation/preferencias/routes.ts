import { Router } from 'express';
import { CategoriaDatasourceImpl, PreferenciaDatasourceImpl, PrendaDatasourceImpl } from '../../infrastructure/datasource';
import { objectStorage } from '../../infrastructure/factories';
import {
  CategoriaRepositoryImpl,
  PreferenciaRepositoryImpl,
  PrendaRepositoryImpl,
} from '../../infrastructure/repositories';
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
