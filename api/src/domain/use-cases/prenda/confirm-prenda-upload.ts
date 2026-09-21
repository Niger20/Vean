import { ConfirmPrendaDto } from '../../dtos/prenda';
import { PrendaEntity } from '../../entitites';
import { CustomError } from '../../errors';
import { PrendaRepository } from '../../repositories';
import { JobQueue } from '../../services';

export interface ConfirmPrendaUploadUseCase {
  execute(dto: ConfirmPrendaDto): Promise<PrendaEntity>;
}

export class ConfirmPrendaUpload implements ConfirmPrendaUploadUseCase {
  constructor(
    private readonly prendaRepository: PrendaRepository,
    private readonly jobQueue: JobQueue,
  ) {}

  async execute(dto: ConfirmPrendaDto): Promise<PrendaEntity> {
    const prenda = await this.prendaRepository.getById(dto.prendaid, dto.usuarioid);
    if (!prenda) throw CustomError.notFound('Prenda no encontrada');

    const actualizada = await this.prendaRepository.marcarProcesando(prenda.id);

    await this.jobQueue.send('prenda.procesar', { prendaId: actualizada.id });

    return actualizada;
  }
}
