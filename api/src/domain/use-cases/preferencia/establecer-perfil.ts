import { EstablecerPerfilDto } from '../../dtos/preferencia';
import { PreferenciaEntity } from '../../entitites';
import { PreferenciaRepository } from '../../repositories';
import { combinarPresets } from './pesos';

export class EstablecerPerfil {
  constructor(private readonly preferenciaRepository: PreferenciaRepository) {}

  async execute(usuarioid: number, dto: EstablecerPerfilDto): Promise<PreferenciaEntity> {
    await this.preferenciaRepository.getOrCrear(usuarioid);
    const pesos = combinarPresets(dto.perfiles);
    return this.preferenciaRepository.establecerPerfil(usuarioid, dto.perfiles, pesos);
  }
}
