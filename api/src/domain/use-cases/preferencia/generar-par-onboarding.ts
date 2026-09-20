import { PrendaEntity } from '../../entitites/prenda.entity';
import { Pesos } from '../../entitites/preferencia.entity';
import { CategoriaRepository } from '../../repositories/categoria.repository';
import { PreferenciaRepository } from '../../repositories/preferencia.repository';
import { PrendaRepository } from '../../repositories/prenda.repository';
import { generarCandidatos } from '../outfit/scoring/generar-candidatos';
import { OutfitPuntuado, puntuarOutfit } from '../outfit/scoring/puntuar-outfit';
import { Contexto, Slot } from '../outfit/scoring/tipos';

const SLOTS: Slot[] = ['top', 'bottom', 'abrigo', 'calzado', 'accesorio'];

// Contexto fijo para el onboarding: solo importa comparar el gusto relativo
// entre dos outfits, no acertarle a una ocasion o clima real.
const CONTEXTO_ONBOARDING: Contexto = { ocasion: 'CASA', clima: 'CALOR' };

// Fraccion de los mejores candidatos de la que se sortean las dos opciones,
// para que la comparacion siga siendo entre outfits decentes sin ser
// siempre exactamente los dos mismos (ver "aleatorizar" mas abajo).
const FRACCION_POOL = 0.4;
const POOL_MINIMO = 2;

export interface OpcionOnboarding {
  prendas: { prenda: PrendaEntity; slot: string }[];
  desglose: Pesos;
  puntaje: number;
}

export interface ParOnboarding {
  a: OpcionOnboarding;
  b: OpcionOnboarding;
}

export class GenerarParOnboarding {
  constructor(
    private readonly prendaRepository: PrendaRepository,
    private readonly categoriaRepository: CategoriaRepository,
    private readonly preferenciaRepository: PreferenciaRepository,
  ) {}

  /**
   * `excluidos` son claves de combinaciones ya mostradas en esta sesion de
   * onboarding (ver claveDe). Sin esto, con pesos que apenas se mueven entre
   * rondas, el top-2 de diversificar es casi siempre el mismo par.
   */
  async execute(usuarioid: number, excluidos: string[] = []): Promise<ParOnboarding> {
    const [prendas, categorias, preferencia] = await Promise.all([
      this.prendaRepository.getListas(usuarioid),
      this.categoriaRepository.getAll(),
      this.preferenciaRepository.getOrCrear(usuarioid),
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
      throw new Error('Necesitas al menos una prenda de arriba y una de abajo, listas, para el onboarding');
    }

    const candidatos = generarCandidatos(prendasPorSlot, CONTEXTO_ONBOARDING, { vetos: preferencia.paresvetados });
    if (candidatos.length < 2) {
      throw new Error('Todavia no hay suficientes combinaciones distintas en tu closet para comparar');
    }

    const puntuados = candidatos.map((c) => puntuarOutfit(c, preferencia.pesos, CONTEXTO_ONBOARDING));

    const excluidosSet = new Set(excluidos);
    let disponibles = puntuados.filter((p) => !excluidosSet.has(this.claveDe(p)));
    if (disponibles.length < 2) disponibles = puntuados; // closet ya explorado: se permite repetir

    disponibles = [...disponibles].sort((a, b) => b.puntaje - a.puntaje);
    const tamanoPool = Math.max(POOL_MINIMO, Math.min(disponibles.length, Math.ceil(disponibles.length * FRACCION_POOL)));
    const pool = disponibles.slice(0, tamanoPool);

    const [i, j] = this.elegirDosIndices(pool.length);
    const opciones = [this.aOpcion(pool[i]), this.aOpcion(pool[j])];
    if (Math.random() < 0.5) opciones.reverse();

    return { a: opciones[0], b: opciones[1] };
  }

  /** Clave estable de una combinacion: ids de sus prendas ordenados. Debe calcularse igual en el frontend. */
  private claveDe(puntuado: OutfitPuntuado): string {
    return puntuado.candidato.prendas
      .map((p) => p.id)
      .sort((a, b) => a - b)
      .join('-');
  }

  private elegirDosIndices(n: number): [number, number] {
    if (n <= 1) return [0, 0];
    const i = Math.floor(Math.random() * n);
    let j = Math.floor(Math.random() * (n - 1));
    if (j >= i) j += 1;
    return [i, j];
  }

  private aOpcion(puntuado: OutfitPuntuado): OpcionOnboarding {
    return {
      prendas: Object.entries(puntuado.candidato.porSlot).map(([slot, prenda]) => ({
        prenda: prenda as PrendaEntity,
        slot,
      })),
      desglose: puntuado.desglose,
      puntaje: puntuado.puntaje,
    };
  }
}
