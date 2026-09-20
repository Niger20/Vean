import { BcryptAdapter } from '../../../config/bcrypt.adapter';
import { JwtAdapter } from '../../../config/jwt.adapter';
import { RegisterUserDto } from '../../dtos/auth/register-user.dto';
import { UsuarioRepository } from '../../repositories/usuario.repository';

export interface AuthResult {
  token: string;
  usuario: { id: number; correo: string; nombre: string };
}

export interface RegisterUserUseCase {
  execute(dto: RegisterUserDto): Promise<AuthResult>;
}

export class RegisterUser implements RegisterUserUseCase {
  constructor(private readonly usuarioRepository: UsuarioRepository) {}

  async execute(dto: RegisterUserDto): Promise<AuthResult> {
    const existente = await this.usuarioRepository.findByCorreo(dto.correo);
    if (existente) throw new Error('Ya existe una cuenta con ese correo');

    const passwordhash = BcryptAdapter.hash(dto.password);
    const usuario = await this.usuarioRepository.create(dto, passwordhash);

    const token = await JwtAdapter.generateToken({ id: usuario.id });
    if (!token) throw new Error('No se pudo generar el token');

    return { token, usuario: { id: usuario.id, correo: usuario.correo, nombre: usuario.nombre } };
  }
}
