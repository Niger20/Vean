import { RegistrarFeedbackDto } from '../../dtos/outfit';
import { PrendaEntity } from '../../entitites';
import { CustomError } from '../../errors';
import { OutfitRepository, PreferenciaRepository, PrendaRepository } from '../../repositories';
import { actualizarPesos, registrarDescarte } from './scoring';

// Salvaguarda: un tope de actualizaciones por dia evita que una tarde de
// descartes destruya el perfil de un usuario.
const TOPE_ACTUALIZACIONES_DIARIAS = 20;
const SENALES_NEGATIVAS = new Set(['OMITIDO', 'DISLIKE']);

export interface RegistrarFeedbackUseCase {
  execute(outfitid: number, usuarioid: number, dto: RegistrarFeedbackDto): Promise<void>;
}

export class RegistrarFeedback implements RegistrarFeedbackUseCase {
  constructor(
    private readonly outfitRepository: OutfitRepository,
    private readonly preferenciaRepository: PreferenciaRepository,
    private readonly prendaRepository: PrendaRepository,
  ) {}

  async execute(outfitid: number, usuarioid: number, dto: RegistrarFeedbackDto): Promise<void> {
    const outfit = await this.outfitRepository.getById(outfitid, usuarioid);
    if (!outfit) throw CustomError.notFound('Outfit no encontrado');

    await this.outfitRepository.registrarFeedback(outfitid, usuarioid, dto.senal);

    const actualizacionesHoy = await this.outfitRepository.contarFeedbackHoy(usuarioid);
    if (actualizacionesHoy > TOPE_ACTUALIZACIONES_DIARIAS) return;

    const preferencia = await this.preferenciaRepository.getOrCrear(usuarioid);
    const pesosActualizados = actualizarPesos(preferencia.pesos, outfit.desglose, dto.senal);
    await this.preferenciaRepository.actualizarPesos(usuarioid, pesosActualizados);

    if (SENALES_NEGATIVAS.has(dto.senal)) {
      const prendas = (
        await Promise.all(outfit.items.map((item) => this.prendaRepository.getByIdInterno(item.prendaid)))
      ).filter((p): p is PrendaEntity => p !== null);

      const coloresActualizados = registrarDescarte(preferencia.coloresvetados, prendas);
      await this.preferenciaRepository.actualizarColoresVetados(usuarioid, coloresActualizados);
    }
  }
}
