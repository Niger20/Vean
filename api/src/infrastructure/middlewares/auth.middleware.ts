import { NextFunction, Request, Response } from 'express';
import { JwtAdapter, JwtPayload } from '../../config/jwt.adapter';
import { UsuarioRepository } from '../../domain/repositories/usuario.repository';

export class AuthMiddleware {
  constructor(private readonly usuarioRepository: UsuarioRepository) {}

  validateJWT = async (req: Request, res: Response, next: NextFunction) => {
    const authorization = req.header('Authorization');
    if (!authorization) return res.status(401).json({ error: 'No hay token en la peticion' });
    if (!authorization.startsWith('Bearer ')) return res.status(401).json({ error: 'Token invalido' });

    const token = authorization.split(' ')[1];

    try {
      const payload = await JwtAdapter.validateToken<JwtPayload>(token);
      if (!payload) return res.status(401).json({ error: 'Token invalido' });

      const usuario = await this.usuarioRepository.findById(payload.id);
      if (!usuario) return res.status(401).json({ error: 'Token invalido - usuario no existe' });

      req.body = req.body ?? {};
      req.body.user = { id: usuario.id, correo: usuario.correo, nombre: usuario.nombre };
      next();
    } catch (err) {
      res.status(500).json({ error: 'Error interno del servidor' });
    }
  };
}
