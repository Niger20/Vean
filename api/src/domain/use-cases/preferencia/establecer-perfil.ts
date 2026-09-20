import { EstablecerPerfilDto } from '../../dtos/preferencia/establecer-perfil.dto';
import { combinarPresets, PreferenciaEntity } from '../../entitites/preferencia.entity';
import { PreferenciaRepository } from '../../repositories/preferencia.repository';

export class EstablecerPerfil {
  constructor(private readonly preferenciaRepository: PreferenciaRepository) {}

  async execute(usuarioid: number, dto: EstablecerPerfilDto): Promise<PreferenciaEntity> {
    await this.preferenciaRepository.getOrCrear(usuarioid);
    const pesos = combinarPresets(dto.perfiles);
    return this.preferenciaRepository.establecerPerfil(usuarioid, dto.perfiles, pesos);
  }
}
