import { Request, Response } from 'express';
import { LoginUserDto, RegisterUserDto } from '../../domain/dtos/auth';
import { UsuarioRepository } from '../../domain/repositories';
import { LoginUser, RegisterUser } from '../../domain/use-cases/auth';
import { handleError } from '../shared';

export class AuthController {
  constructor(private readonly usuarioRepository: UsuarioRepository) {}

  register = (req: Request, res: Response) => {
    const [error, dto] = RegisterUserDto.create(req.body);
    if (error) return res.status(400).json({ error });

    new RegisterUser(this.usuarioRepository)
      .execute(dto!)
      .then((result) => res.status(201).json(result))
      .catch((err) => handleError(err, res));
  };

  login = (req: Request, res: Response) => {
    const [error, dto] = LoginUserDto.create(req.body);
    if (error) return res.status(400).json({ error });

    new LoginUser(this.usuarioRepository)
      .execute(dto!)
      .then((result) => res.json(result))
      .catch((err) => handleError(err, res));
  };
}
