import { describe, expect, it } from 'vitest';
import { generarCandidatos } from '../generar-candidatos';
import { Contexto, Slot } from '../tipos';
import { crearPrenda } from './fixtures';

function slotsVacios(): Record<Slot, ReturnType<typeof crearPrenda>[]> {
  return { top: [], bottom: [], abrigo: [], calzado: [], accesorio: [] };
}

describe('generarCandidatos', () => {
  it('genera el producto cartesiano de top x bottom cuando no hay slots opcionales', () => {
    const prendasPorSlot = slotsVacios();
    prendasPorSlot.top = [crearPrenda({ climas: ['CALOR'] }), crearPrenda({ climas: ['CALOR'] })];
    prendasPorSlot.bottom = [crearPrenda({ climas: ['CALOR'] }), crearPrenda({ climas: ['CALOR'] })];

    const contexto: Contexto = { ocasion: 'CASA', clima: 'CALOR' };
    const candidatos = generarCandidatos(prendasPorSlot, contexto);

    expect(candidatos).toHaveLength(4);
    expect(candidatos.every((c) => !c.porSlot.abrigo && !c.porSlot.calzado && !c.porSlot.accesorio)).toBe(true);
  });

  it('descarta prendas no aptas para el clima pedido', () => {
    const prendasPorSlot = slotsVacios();
    prendasPorSlot.top = [crearPrenda({ climas: ['CALOR'] }), crearPrenda({ climas: ['LLUVIA'] })];
    prendasPorSlot.bottom = [crearPrenda({ climas: ['CALOR'] })];

    const contexto: Contexto = { ocasion: 'CASA', clima: 'CALOR' };
    const candidatos = generarCandidatos(prendasPorSlot, contexto);

    expect(candidatos).toHaveLength(1);
  });

  it('descarta prendas cuya formalidad esta demasiado lejos de la ocasion pedida', () => {
    const prendasPorSlot = slotsVacios();
    prendasPorSlot.top = [crearPrenda({ formalidad: 5, climas: ['FRESCO'] }), crearPrenda({ formalidad: 1, climas: ['FRESCO'] })];
    prendasPorSlot.bottom = [crearPrenda({ formalidad: 1, climas: ['FRESCO'] })];

    // CASA pide formalidad objetivo 1: la prenda con formalidad 5 (distancia 4) queda fuera.
    const contexto: Contexto = { ocasion: 'CASA', clima: 'FRESCO' };
    const candidatos = generarCandidatos(prendasPorSlot, contexto);

    expect(candidatos).toHaveLength(1);
  });

  it('no exige abrigo, calzado ni accesorio si el closet no tiene ninguno', () => {
    const prendasPorSlot = slotsVacios();
    prendasPorSlot.top = [crearPrenda({ climas: ['FRESCO'] })];
    prendasPorSlot.bottom = [crearPrenda({ climas: ['FRESCO'] })];

    const contexto: Contexto = { ocasion: 'CASA', clima: 'FRESCO' };
    const candidatos = generarCandidatos(prendasPorSlot, contexto);

    expect(candidatos).toHaveLength(1);
  });

  it('respeta los pares vetados por el usuario', () => {
    const prendasPorSlot = slotsVacios();
    const top = crearPrenda({ climas: ['FRESCO'] });
    const bottom = crearPrenda({ climas: ['FRESCO'] });
    prendasPorSlot.top = [top];
    prendasPorSlot.bottom = [bottom];

    const contexto: Contexto = { ocasion: 'CASA', clima: 'FRESCO' };
    const candidatos = generarCandidatos(prendasPorSlot, contexto, {
      vetos: [{ prendaIdA: top.id, prendaIdB: bottom.id }],
    });

    expect(candidatos).toHaveLength(0);
  });

  it('excluye prendas usadas recientemente cuando se activa evitarRecientes', () => {
    const prendasPorSlot = slotsVacios();
    prendasPorSlot.top = [
      crearPrenda({ climas: ['FRESCO'], ultimouso: new Date() }),
      crearPrenda({ climas: ['FRESCO'], ultimouso: null }),
    ];
    prendasPorSlot.bottom = [crearPrenda({ climas: ['FRESCO'] })];

    const contexto: Contexto = { ocasion: 'CASA', clima: 'FRESCO', evitarRecientes: true };
    const candidatos = generarCandidatos(prendasPorSlot, contexto, { evitarRecientes: true });

    expect(candidatos).toHaveLength(1);
  });

  it('una prenda anclada reemplaza a todas las demas opciones de su slot', () => {
    const prendasPorSlot = slotsVacios();
    const topAnclado = crearPrenda({ climas: ['CALOR'] });
    prendasPorSlot.top = [topAnclado, crearPrenda({ climas: ['CALOR'] }), crearPrenda({ climas: ['CALOR'] })];
    prendasPorSlot.bottom = [crearPrenda({ climas: ['CALOR'] }), crearPrenda({ climas: ['CALOR'] })];

    const contexto: Contexto = { ocasion: 'CASA', clima: 'CALOR' };
    const candidatos = generarCandidatos(prendasPorSlot, contexto, { anclas: { top: topAnclado } });

    expect(candidatos).toHaveLength(2); // 1 top anclado x 2 bottoms
    expect(candidatos.every((c) => c.porSlot.top === topAnclado)).toBe(true);
  });

  it('una prenda anclada ignora los filtros duros de clima y formalidad', () => {
    const prendasPorSlot = slotsVacios();
    const topAnclado = crearPrenda({ climas: ['LLUVIA'], formalidad: 5 });
    prendasPorSlot.top = [topAnclado];
    prendasPorSlot.bottom = [crearPrenda({ climas: ['CALOR'], formalidad: 1 })];

    const contexto: Contexto = { ocasion: 'CASA', clima: 'CALOR' };
    const candidatos = generarCandidatos(prendasPorSlot, contexto, { anclas: { top: topAnclado } });

    expect(candidatos).toHaveLength(1);
  });

  it('anclar un slot opcional lo vuelve obligatorio (sin opcion de omitirlo)', () => {
    const prendasPorSlot = slotsVacios();
    const calzadoAnclado = crearPrenda({ climas: ['CALOR'] });
    prendasPorSlot.top = [crearPrenda({ climas: ['CALOR'] })];
    prendasPorSlot.bottom = [crearPrenda({ climas: ['CALOR'] })];
    prendasPorSlot.calzado = [calzadoAnclado, crearPrenda({ climas: ['CALOR'] })];

    const contexto: Contexto = { ocasion: 'CASA', clima: 'CALOR' };
    const candidatos = generarCandidatos(prendasPorSlot, contexto, { anclas: { calzado: calzadoAnclado } });

    expect(candidatos).toHaveLength(1);
    expect(candidatos[0].porSlot.calzado).toBe(calzadoAnclado);
  });

  it('respeta los vetos incluso entre dos prendas ancladas', () => {
    const prendasPorSlot = slotsVacios();
    const top = crearPrenda({ climas: ['CALOR'] });
    const bottom = crearPrenda({ climas: ['CALOR'] });
    prendasPorSlot.top = [top];
    prendasPorSlot.bottom = [bottom];

    const contexto: Contexto = { ocasion: 'CASA', clima: 'CALOR' };
    const candidatos = generarCandidatos(prendasPorSlot, contexto, {
      anclas: { top, bottom },
      vetos: [{ prendaIdA: top.id, prendaIdB: bottom.id }],
    });

    expect(candidatos).toHaveLength(0);
  });
});
