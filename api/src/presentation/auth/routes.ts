import { Router } from 'express';
import { UsuarioDatasourceImpl } from '../../infrastructure/datasource/usuario.datasource.impl';
import { UsuarioRepositoryImpl } from '../../infrastructure/repositories/usuario.repository.impl';
import { AuthController } from './controller';

export class AuthRoutes {
  static get routes(): Router {
    const router = Router();

    const usuarioRepository = new UsuarioRepositoryImpl(new UsuarioDatasourceImpl());
    const controller = new AuthController(usuarioRepository);

    router.post('/register', controller.register);
    router.post('/login', controller.login);

    return router;
  }
}
