import { UsuarioDatasourceImpl } from '../datasource/usuario.datasource.impl';
import { UsuarioRepositoryImpl } from '../repositories/usuario.repository.impl';
import { AuthMiddleware } from '../middlewares/auth.middleware';

const usuarioRepository = new UsuarioRepositoryImpl(new UsuarioDatasourceImpl());

export const authMiddleware = new AuthMiddleware(usuarioRepository);
