import { ConfirmPrendaDto } from '../../dtos/prenda/confirm-prenda.dto';
import { PrendaEntity } from '../../entitites/prenda.entity';
import { PrendaRepository } from '../../repositories/prenda.repository';
import { JobQueue } from '../../services/job-queue';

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
    if (!prenda) throw new Error('Prenda no encontrada');

    const actualizada = await this.prendaRepository.marcarProcesando(prenda.id);

    await this.jobQueue.send('prenda.procesar', { prendaId: actualizada.id });

    return actualizada;
  }
}
