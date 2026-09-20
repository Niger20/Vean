import { ElegirOnboardingDto } from '../../dtos/preferencia/elegir-onboarding.dto';
import { PreferenciaEntity } from '../../entitites/preferencia.entity';
import { PreferenciaRepository } from '../../repositories/preferencia.repository';
import { actualizarPesos } from '../outfit/scoring/aprendizaje';

/** Cada eleccion del par A/B mueve los pesos como si el outfit ganador hubiera recibido un LIKE. */
export class RegistrarEleccionOnboarding {
  constructor(private readonly preferenciaRepository: PreferenciaRepository) {}

  async execute(usuarioid: number, dto: ElegirOnboardingDto): Promise<PreferenciaEntity> {
    const preferencia = await this.preferenciaRepository.getOrCrear(usuarioid);
    const pesos = actualizarPesos(preferencia.pesos, dto.desglose, 'LIKE');
    return this.preferenciaRepository.actualizarPesos(usuarioid, pesos);
  }
}
