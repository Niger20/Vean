import { PreferenciaEntity } from '../../entitites/preferencia.entity';
import { PreferenciaRepository } from '../../repositories/preferencia.repository';

export class GetPreferencia {
  constructor(private readonly preferenciaRepository: PreferenciaRepository) {}

  execute(usuarioid: number): Promise<PreferenciaEntity> {
    return this.preferenciaRepository.getOrCrear(usuarioid);
  }
}
