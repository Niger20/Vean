import { PrendaEntity } from '../../../../entitites/prenda.entity';
import { Clima, Patron } from '../../../../enums';
import { CandidatoOutfit, Slot } from '../tipos';

let siguienteId = 1;

interface OpcionesPrenda {
  subcategoriaid?: number;
  colorprimariolab?: number[];
  colorprimariohsl?: number[];
  esneutro?: boolean | null;
  patron?: Patron | null;
  formalidad?: number | null;
  climas?: Clima[];
  vecesusada?: number;
  ultimouso?: Date | null;
}

export function crearPrenda(opciones: OpcionesPrenda = {}): PrendaEntity {
  return new PrendaEntity(
    siguienteId++,
    1,
    opciones.subcategoriaid ?? 1,
    'READY',
    'u/1/garments/x/original.jpg',
    'u/1/garments/x/cutout.webp',
    'u/1/garments/x/thumb.webp',
    opciones.colorprimariolab ?? [50, 0, 0],
    opciones.colorprimariohsl ?? [0, 0, 0.5],
    [],
    opciones.esneutro ?? true,
    opciones.patron ?? 'LISO',
    opciones.formalidad ?? 3,
    opciones.climas ?? ['CALOR', 'FRESCO'],
    null,
    0.9,
    opciones.vecesusada ?? 0,
    false,
    new Date('2026-01-01'),
    null,
    opciones.ultimouso ?? null,
  );
}

export function candidatoDe(porSlot: Partial<Record<Slot, PrendaEntity>>): CandidatoOutfit {
  return { porSlot, prendas: Object.values(porSlot) };
}
