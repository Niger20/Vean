import { VetoParDto } from '../../dtos/preferencia';
import { PreferenciaEntity } from '../../entitites';
import { PreferenciaRepository } from '../../repositories';
import { mismoVetoPar } from './vetos';

export class QuitarVetoPar {
  constructor(private readonly preferenciaRepository: PreferenciaRepository) {}

  async execute(usuarioid: number, dto: VetoParDto): Promise<PreferenciaEntity> {
    const preferencia = await this.preferenciaRepository.getOrCrear(usuarioid);
    const objetivo = { prendaIdA: dto.prendaIdA, prendaIdB: dto.prendaIdB };

    const restantes = preferencia.paresvetados.filter((v) => !mismoVetoPar(v, objetivo));
    return this.preferenciaRepository.actualizarParesVetados(usuarioid, restantes);
  }
}
