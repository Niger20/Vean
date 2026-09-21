import { RegisterUserDto } from '../dtos/auth';
import { UsuarioEntity } from '../entitites';

export abstract class UsuarioDatasource {
  abstract create(dto: RegisterUserDto, passwordhash: string): Promise<UsuarioEntity>;
  abstract findByCorreo(correo: string): Promise<UsuarioEntity | null>;
  abstract findById(id: number): Promise<UsuarioEntity | null>;
}
