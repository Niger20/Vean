import { UsuarioDatasource } from '../../domain/datasources/usuario.datasource';
import { RegisterUserDto } from '../../domain/dtos/auth/register-user.dto';
import { UsuarioEntity } from '../../domain/entitites/usuario.entity';
import { UsuarioRepository } from '../../domain/repositories/usuario.repository';

export class UsuarioRepositoryImpl extends UsuarioRepository {
  constructor(private readonly datasource: UsuarioDatasource) {
    super();
  }

  create(dto: RegisterUserDto, passwordhash: string): Promise<UsuarioEntity> {
    return this.datasource.create(dto, passwordhash);
  }

  findByCorreo(correo: string): Promise<UsuarioEntity | null> {
    return this.datasource.findByCorreo(correo);
  }

  findById(id: number): Promise<UsuarioEntity | null> {
    return this.datasource.findById(id);
  }
}
