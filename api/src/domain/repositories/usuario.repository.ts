import { RegisterUserDto } from '../dtos/auth/register-user.dto';
import { UsuarioEntity } from '../entitites/usuario.entity';

export abstract class UsuarioRepository {
  abstract create(dto: RegisterUserDto, passwordhash: string): Promise<UsuarioEntity>;
  abstract findByCorreo(correo: string): Promise<UsuarioEntity | null>;
  abstract findById(id: number): Promise<UsuarioEntity | null>;
}
