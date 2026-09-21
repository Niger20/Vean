import { UsuarioDatasource } from '../../domain/datasources';
import { RegisterUserDto } from '../../domain/dtos/auth';
import { UsuarioEntity } from '../../domain/entitites';
import { UsuarioRepository } from '../../domain/repositories';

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
