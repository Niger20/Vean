import { prisma } from '../../data/postgres';
import { UsuarioDatasource } from '../../domain/datasources/usuario.datasource';
import { RegisterUserDto } from '../../domain/dtos/auth/register-user.dto';
import { UsuarioEntity } from '../../domain/entitites/usuario.entity';

export class UsuarioDatasourceImpl extends UsuarioDatasource {
  async create(dto: RegisterUserDto, passwordhash: string): Promise<UsuarioEntity> {
    const usuario = await prisma.usuario.create({
      data: { correo: dto.correo, nombre: dto.nombre, passwordhash },
    });

    return this.toEntity(usuario);
  }

  async findByCorreo(correo: string): Promise<UsuarioEntity | null> {
    const usuario = await prisma.usuario.findUnique({ where: { correo } });
    return usuario ? this.toEntity(usuario) : null;
  }

  async findById(id: number): Promise<UsuarioEntity | null> {
    const usuario = await prisma.usuario.findUnique({ where: { id } });
    return usuario ? this.toEntity(usuario) : null;
  }

  private toEntity(usuario: {
    id: number;
    correo: string;
    nombre: string;
    passwordhash: string;
    creadoen: Date;
  }): UsuarioEntity {
    return new UsuarioEntity(usuario.id, usuario.correo, usuario.nombre, usuario.passwordhash, usuario.creadoen);
  }
}
