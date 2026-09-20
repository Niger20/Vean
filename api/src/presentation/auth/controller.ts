import { Request, Response } from 'express';
import { RegisterUserDto } from '../../domain/dtos/auth/register-user.dto';
import { LoginUserDto } from '../../domain/dtos/auth/login-user.dto';
import { UsuarioRepository } from '../../domain/repositories/usuario.repository';
import { RegisterUser } from '../../domain/use-cases/auth/register-user';
import { LoginUser } from '../../domain/use-cases/auth/login-user';

export class AuthController {
  constructor(private readonly usuarioRepository: UsuarioRepository) {}

  register = (req: Request, res: Response) => {
    const [error, dto] = RegisterUserDto.create(req.body);
    if (error) return res.status(400).json({ error });

    new RegisterUser(this.usuarioRepository)
      .execute(dto!)
      .then((result) => res.status(201).json(result))
      .catch((err) => res.status(400).json({ error: err.message }));
  };

  login = (req: Request, res: Response) => {
    const [error, dto] = LoginUserDto.create(req.body);
    if (error) return res.status(400).json({ error });

    new LoginUser(this.usuarioRepository)
      .execute(dto!)
      .then((result) => res.json(result))
      .catch((err) => res.status(401).json({ error: err.message }));
  };
}
