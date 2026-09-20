import { RegistrarFeedbackDto } from '../../dtos/outfit/registrar-feedback.dto';
import { PrendaEntity } from '../../entitites/prenda.entity';
import { OutfitRepository } from '../../repositories/outfit.repository';
import { PreferenciaRepository } from '../../repositories/preferencia.repository';
import { PrendaRepository } from '../../repositories/prenda.repository';
import { actualizarPesos } from './scoring/aprendizaje';
import { registrarDescarte } from './scoring/colores-vetados';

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
    if (!outfit) throw new Error('Outfit no encontrado');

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
