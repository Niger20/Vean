import { PrendaEntity } from '../../../entitites/prenda.entity';
import { OCASION_FORMALIDAD } from './reglas';
import { CandidatoOutfit, Contexto, Slot } from './tipos';

/** Slots que deben tener al menos una prenda para que el outfit sea valido. */
const SLOTS_OBLIGATORIOS: Slot[] = ['top', 'bottom'];

/** Slots opcionales: el outfit puede omitirlos por completo. */
const SLOTS_OPCIONALES: Slot[] = ['abrigo', 'calzado', 'accesorio'];

/** Los accesorios no se descartan por clima: un cinturon o un reloj no dependen del clima. */
const SLOTS_SIN_FILTRO_CLIMA: Slot[] = ['accesorio'];

const DISTANCIA_FORMALIDAD_MAXIMA = 2;
const DIAS_REPETICION_RECIENTE = 3;

/** Tope duro de candidatos evaluados, para que el tiempo de respuesta no dependa del tamano del closet. */
const LIMITE_CANDIDATOS = 20000;

export interface VetoPar {
  prendaIdA: number;
  prendaIdB: number;
}

export interface OpcionesCandidatos {
  vetos?: VetoPar[];
  evitarRecientes?: boolean;
  /** Prendas que el usuario fijo a mano: van siempre en su slot, sin pasar por los filtros duros ni quedar opcionales. */
  anclas?: Partial<Record<Slot, PrendaEntity>>;
}

function claveVeto(a: number, b: number): string {
  return a < b ? `${a}-${b}` : `${b}-${a}`;
}

function apta(prenda: PrendaEntity, slot: Slot, contexto: Contexto, opciones: OpcionesCandidatos): boolean {
  if (!SLOTS_SIN_FILTRO_CLIMA.includes(slot) && !prenda.climas.includes(contexto.clima)) return false;

  const objetivo = OCASION_FORMALIDAD[contexto.ocasion];
  if (prenda.formalidad === null || Math.abs(prenda.formalidad - objetivo) > DISTANCIA_FORMALIDAD_MAXIMA) return false;

  if (opciones.evitarRecientes && prenda.ultimouso) {
    const dias = (Date.now() - prenda.ultimouso.getTime()) / 86_400_000;
    if (dias <= DIAS_REPETICION_RECIENTE) return false;
  }

  return true;
}

/**
 * Etapa 1 del motor: producto cartesiano de prendas por slot, podado con
 * filtros duros antes de puntuar nada. Top y bottom son obligatorios;
 * abrigo, calzado y accesorio son opcionales (el outfit puede no llevarlos,
 * necesario para closets nuevos que todavia no tienen de todo).
 */
export function generarCandidatos(
  prendasPorSlot: Record<Slot, PrendaEntity[]>,
  contexto: Contexto,
  opciones: OpcionesCandidatos = {},
): CandidatoOutfit[] {
  const vetos = new Set((opciones.vetos ?? []).map((v) => claveVeto(v.prendaIdA, v.prendaIdB)));
  const anclas = opciones.anclas ?? {};

  // Una prenda anclada por el usuario va siempre en su slot: no pasa por
  // clima/formalidad/repeticion reciente (el usuario ya decidio que la quiere)
  // ni queda como opcional aunque su slot normalmente lo sea.
  const filtradasPorSlot = Object.fromEntries(
    ([...SLOTS_OBLIGATORIOS, ...SLOTS_OPCIONALES] as Slot[]).map((slot) => [
      slot,
      anclas[slot] ? [anclas[slot]!] : (prendasPorSlot[slot] ?? []).filter((p) => apta(p, slot, contexto, opciones)),
    ]),
  ) as Record<Slot, PrendaEntity[]>;

  const tops = filtradasPorSlot.top;
  const bottoms = filtradasPorSlot.bottom;
  const opcionesAbrigo: (PrendaEntity | null)[] = anclas.abrigo ? filtradasPorSlot.abrigo : [null, ...filtradasPorSlot.abrigo];
  const opcionesCalzado: (PrendaEntity | null)[] = anclas.calzado
    ? filtradasPorSlot.calzado
    : [null, ...filtradasPorSlot.calzado];
  const opcionesAccesorio: (PrendaEntity | null)[] = anclas.accesorio
    ? filtradasPorSlot.accesorio
    : [null, ...filtradasPorSlot.accesorio];

  const hayVeto = (...prendas: (PrendaEntity | null)[]): boolean => {
    const ids = prendas.filter((p): p is PrendaEntity => p !== null).map((p) => p.id);
    for (let i = 0; i < ids.length; i++) {
      for (let j = i + 1; j < ids.length; j++) {
        if (vetos.has(claveVeto(ids[i], ids[j]))) return true;
      }
    }
    return false;
  };

  const candidatos: CandidatoOutfit[] = [];

  busquedaCompleta: for (const top of tops) {
    for (const bottom of bottoms) {
      if (hayVeto(top, bottom)) continue;
      for (const abrigo of opcionesAbrigo) {
        if (hayVeto(top, bottom, abrigo)) continue;
        for (const calzado of opcionesCalzado) {
          if (hayVeto(top, bottom, abrigo, calzado)) continue;
          for (const accesorio of opcionesAccesorio) {
            if (candidatos.length >= LIMITE_CANDIDATOS) break busquedaCompleta;
            if (hayVeto(top, bottom, abrigo, calzado, accesorio)) continue;

            const porSlot: Partial<Record<Slot, PrendaEntity>> = { top, bottom };
            if (abrigo) porSlot.abrigo = abrigo;
            if (calzado) porSlot.calzado = calzado;
            if (accesorio) porSlot.accesorio = accesorio;

            candidatos.push({ porSlot, prendas: Object.values(porSlot) });
          }
        }
      }
    }
  }

  return candidatos;
}
