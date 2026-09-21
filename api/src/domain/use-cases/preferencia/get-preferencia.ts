import { PreferenciaEntity } from '../../entitites';
import { PreferenciaRepository } from '../../repositories';

export class GetPreferencia {
  constructor(private readonly preferenciaRepository: PreferenciaRepository) {}

  execute(usuarioid: number): Promise<PreferenciaEntity> {
    return this.preferenciaRepository.getOrCrear(usuarioid);
  }
}
