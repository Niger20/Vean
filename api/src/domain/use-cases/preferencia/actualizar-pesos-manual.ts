import { ActualizarPesosDto } from '../../dtos/preferencia/actualizar-pesos.dto';
import { clipYRenormalizar, PreferenciaEntity } from '../../entitites/preferencia.entity';
import { PreferenciaRepository } from '../../repositories/preferencia.repository';

export class ActualizarPesosManual {
  constructor(private readonly preferenciaRepository: PreferenciaRepository) {}

  async execute(usuarioid: number, dto: ActualizarPesosDto): Promise<PreferenciaEntity> {
    await this.preferenciaRepository.getOrCrear(usuarioid);
    const pesos = clipYRenormalizar(dto.pesos);
    return this.preferenciaRepository.actualizarPesos(usuarioid, pesos);
  }
}
