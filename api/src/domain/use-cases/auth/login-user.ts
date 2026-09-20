import { BcryptAdapter } from '../../../config/bcrypt.adapter';
import { JwtAdapter } from '../../../config/jwt.adapter';
import { LoginUserDto } from '../../dtos/auth/login-user.dto';
import { UsuarioRepository } from '../../repositories/usuario.repository';
import { AuthResult } from './register-user';

export interface LoginUserUseCase {
  execute(dto: LoginUserDto): Promise<AuthResult>;
}

export class LoginUser implements LoginUserUseCase {
  constructor(private readonly usuarioRepository: UsuarioRepository) {}

  async execute(dto: LoginUserDto): Promise<AuthResult> {
    const usuario = await this.usuarioRepository.findByCorreo(dto.correo);
    if (!usuario) throw new Error('Correo o contrasena incorrectos');

    const esValida = BcryptAdapter.compare(dto.password, usuario.passwordhash);
    if (!esValida) throw new Error('Correo o contrasena incorrectos');

    const token = await JwtAdapter.generateToken({ id: usuario.id });
    if (!token) throw new Error('No se pudo generar el token');

    return { token, usuario: { id: usuario.id, correo: usuario.correo, nombre: usuario.nombre } };
  }
}
