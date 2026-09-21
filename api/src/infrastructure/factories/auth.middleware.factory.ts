import { UsuarioDatasourceImpl } from '../datasource';
import { UsuarioRepositoryImpl } from '../repositories';
import { AuthMiddleware } from '../middlewares';

const usuarioRepository = new UsuarioRepositoryImpl(new UsuarioDatasourceImpl());

export const authMiddleware = new AuthMiddleware(usuarioRepository);
