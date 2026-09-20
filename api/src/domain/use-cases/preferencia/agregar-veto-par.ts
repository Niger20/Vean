import { VetoParDto } from '../../dtos/preferencia/veto-par.dto';
import { mismoVetoPar, PreferenciaEntity, VetoPar } from '../../entitites/preferencia.entity';
import { PreferenciaRepository } from '../../repositories/preferencia.repository';

/** "Nunca combines estas dos prendas": filtro duro en generar-candidatos.ts, gana siempre sobre el puntaje. */
export class AgregarVetoPar {
  constructor(private readonly preferenciaRepository: PreferenciaRepository) {}

  async execute(usuarioid: number, dto: VetoParDto): Promise<PreferenciaEntity> {
    const preferencia = await this.preferenciaRepository.getOrCrear(usuarioid);
    const nuevo: VetoPar = { prendaIdA: dto.prendaIdA, prendaIdB: dto.prendaIdB };

    if (preferencia.paresvetados.some((v) => mismoVetoPar(v, nuevo))) return preferencia;

    return this.preferenciaRepository.actualizarParesVetados(usuarioid, [...preferencia.paresvetados, nuevo]);
  }
}
