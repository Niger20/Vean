import { ActualizarPesosDto } from '../../dtos/preferencia';
import { PreferenciaEntity } from '../../entitites';
import { PreferenciaRepository } from '../../repositories';
import { clipYRenormalizar } from './pesos';

export class ActualizarPesosManual {
  constructor(private readonly preferenciaRepository: PreferenciaRepository) {}

  async execute(usuarioid: number, dto: ActualizarPesosDto): Promise<PreferenciaEntity> {
    await this.preferenciaRepository.getOrCrear(usuarioid);
    const pesos = clipYRenormalizar(dto.pesos);
    return this.preferenciaRepository.actualizarPesos(usuarioid, pesos);
  }
}
