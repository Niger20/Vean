import { BcryptAdapter, JwtAdapter } from '../../../config';
import { LoginUserDto } from '../../dtos/auth';
import { CustomError } from '../../errors';
import { UsuarioRepository } from '../../repositories';
import { AuthResult } from './register-user';

export interface LoginUserUseCase {
  execute(dto: LoginUserDto): Promise<AuthResult>;
}

export class LoginUser implements LoginUserUseCase {
  constructor(private readonly usuarioRepository: UsuarioRepository) {}

  async execute(dto: LoginUserDto): Promise<AuthResult> {
    const usuario = await this.usuarioRepository.findByCorreo(dto.correo);
    if (!usuario) throw CustomError.unauthorized('Correo o contrasena incorrectos');

    const esValida = BcryptAdapter.compare(dto.password, usuario.passwordhash);
    if (!esValida) throw CustomError.unauthorized('Correo o contrasena incorrectos');

    const token = await JwtAdapter.generateToken({ id: usuario.id });
    if (!token) throw CustomError.internalServer('No se pudo generar el token');

    return { token, usuario: { id: usuario.id, correo: usuario.correo, nombre: usuario.nombre } };
  }
}
