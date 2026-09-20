import { GenerateOutfitsDto } from '../../dtos/outfit/generate-outfits.dto';
import { OutfitEntity } from '../../entitites/outfit.entity';
import { PESOS_DEFECTO } from '../../entitites/preferencia.entity';
import { PrendaEntity } from '../../entitites/prenda.entity';
import { CategoriaRepository } from '../../repositories/categoria.repository';
import { OutfitRepository } from '../../repositories/outfit.repository';
import { PreferenciaRepository } from '../../repositories/preferencia.repository';
import { PrendaRepository } from '../../repositories/prenda.repository';
import { JobQueue } from '../../services/job-queue';
import { penalizarColoresVetados } from './scoring/colores-vetados';
import { diversificar } from './scoring/diversificar';
import { generarCandidatos } from './scoring/generar-candidatos';
import { OutfitPuntuado, puntuarOutfit } from './scoring/puntuar-outfit';
import { CandidatoOutfit, Contexto, Slot } from './scoring/tipos';

const SLOTS: Slot[] = ['top', 'bottom', 'abrigo', 'calzado', 'accesorio'];

export interface GenerateOutfitsUseCase {
  execute(dto: GenerateOutfitsDto): Promise<OutfitEntity[]>;
}

export class GenerateOutfits implements GenerateOutfitsUseCase {
  constructor(
    private readonly prendaRepository: PrendaRepository,
    private readonly categoriaRepository: CategoriaRepository,
    private readonly preferenciaRepository: PreferenciaRepository,
    private readonly outfitRepository: OutfitRepository,
    private readonly jobQueue: JobQueue,
  ) {}

  async execute(dto: GenerateOutfitsDto): Promise<OutfitEntity[]> {
    const [prendas, categorias, preferencia] = await Promise.all([
      this.prendaRepository.getListas(dto.usuarioid),
      this.categoriaRepository.getAll(),
      this.preferenciaRepository.getOrCrear(dto.usuarioid),
    ]);

    const slotPorSubcategoria = new Map<number, Slot>();
    categorias.forEach((c) => {
      if (SLOTS.includes(c.slug as Slot)) {
        c.subcategorias.forEach((s) => slotPorSubcategoria.set(s.id, c.slug as Slot));
      }
    });

    const prendasPorSlot = Object.fromEntries(SLOTS.map((slot) => [slot, [] as PrendaEntity[]])) as Record<
      Slot,
      PrendaEntity[]
    >;
    for (const prenda of prendas) {
      const slot = slotPorSubcategoria.get(prenda.subcategoriaid);
      if (slot) prendasPorSlot[slot].push(prenda);
    }

    if (prendasPorSlot.top.length === 0 || prendasPorSlot.bottom.length === 0) {
      throw new Error('Necesitas al menos una prenda de arriba y una de abajo, listas, para generar outfits');
    }

    const anclas: Partial<Record<Slot, PrendaEntity>> = {};
    for (const prendaId of dto.prendasAncladas) {
      const prenda = prendas.find((p) => p.id === prendaId);
      if (!prenda) throw new Error(`La prenda ${prendaId} no existe, no es tuya o no esta lista`);
      const slot = slotPorSubcategoria.get(prenda.subcategoriaid);
      if (slot) anclas[slot] = prenda; // si hay dos ancladas en el mismo slot, gana la ultima
    }

    const contexto: Contexto = { ocasion: dto.ocasion, clima: dto.clima, evitarRecientes: dto.evitarRecientes };
    const candidatos = generarCandidatos(prendasPorSlot, contexto, {
      vetos: preferencia.paresvetados.map((v) => ({ prendaIdA: v.prendaIdA, prendaIdB: v.prendaIdB })),
      evitarRecientes: dto.evitarRecientes,
      anclas,
    });

    if (candidatos.length === 0) {
      throw new Error('No se encontraron combinaciones validas con esas prendas para esa ocasion y clima');
    }

    const puntuar = (c: CandidatoOutfit, pesos = preferencia.pesos): OutfitPuntuado => {
      const puntuado = puntuarOutfit(c, pesos, contexto);
      return {
        ...puntuado,
        puntaje: penalizarColoresVetados(puntuado.puntaje, c.prendas, preferencia.coloresvetados),
      };
    };

    const puntuados = candidatos.map((c) => puntuar(c));

    // Salvaguarda contra el colapso de diversidad: una propuesta siempre sale
    // de los pesos globales por defecto, no de los del usuario, para que la
    // app no termine proponiendo siempre lo mismo si los pesos convergen.
    const cantidadPersonalizada = dto.cantidad > 1 ? dto.cantidad - 1 : dto.cantidad;
    const elegidos = diversificar(puntuados, cantidadPersonalizada);

    if (dto.cantidad > 1) {
      const yaElegidos = elegidos.map((e) => new Set(e.candidato.prendas.map((p) => p.id)));
      const mismoConjunto = (a: Set<number>, b: Set<number>) => a.size === b.size && [...a].every((id) => b.has(id));

      const exploratorio = candidatos
        .map((c) => puntuar(c, PESOS_DEFECTO))
        .sort((a, b) => b.puntaje - a.puntaje)
        .find((p) => {
          const ids = new Set(p.candidato.prendas.map((x) => x.id));
          return !yaElegidos.some((elegido) => mismoConjunto(elegido, ids));
        });

      if (exploratorio) elegidos.push(exploratorio);
    }

    const outfits = await Promise.all(
      elegidos.map((e) =>
        this.outfitRepository.create({
          usuarioid: dto.usuarioid,
          ocasion: dto.ocasion,
          clima: dto.clima,
          puntaje: e.puntaje,
          desglose: e.desglose,
          items: Object.entries(e.candidato.porSlot).map(([slot, prenda]) => ({
            prendaid: (prenda as PrendaEntity).id,
            slot,
          })),
        }),
      ),
    );

    await Promise.all(outfits.map((o) => this.jobQueue.send('outfit.render', { outfitId: o.id })));

    return outfits;
  }
}
