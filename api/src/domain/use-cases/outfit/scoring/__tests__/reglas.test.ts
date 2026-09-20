import { describe, expect, it } from 'vitest';
import {
  ajusteOcasion,
  aptitudClima,
  armoniaColor,
  coherenciaFormalidad,
  contrasteLuminosidad,
  equilibrioPatrones,
  novedad,
} from '../reglas';
import { candidatoDe, crearPrenda } from './fixtures';

describe('armoniaColor', () => {
  it('premia un outfit todo neutro con menos que uno con un solo color', () => {
    const todoNeutro = candidatoDe({
      top: crearPrenda({ esneutro: true }),
      bottom: crearPrenda({ esneutro: true }),
    });
    const unColor = candidatoDe({
      top: crearPrenda({ esneutro: false, colorprimariohsl: [210, 0.5, 0.4] }),
      bottom: crearPrenda({ esneutro: true }),
    });

    expect(armoniaColor(todoNeutro)).toBe(0.75);
    expect(armoniaColor(unColor)).toBe(0.95);
    expect(armoniaColor(unColor)).toBeGreaterThan(armoniaColor(todoNeutro));
  });

  it('puntua alto un par analogo y penaliza un par sin relacion clara', () => {
    const analogo = candidatoDe({
      top: crearPrenda({ esneutro: false, colorprimariohsl: [200, 0.5, 0.4] }),
      bottom: crearPrenda({ esneutro: false, colorprimariohsl: [220, 0.5, 0.4] }),
    });
    const sinRelacion = candidatoDe({
      top: crearPrenda({ esneutro: false, colorprimariohsl: [200, 0.5, 0.4] }),
      bottom: crearPrenda({ esneutro: false, colorprimariohsl: [280, 0.5, 0.4] }),
    });

    expect(armoniaColor(analogo)).toBe(0.9);
    expect(armoniaColor(sinRelacion)).toBeLessThan(armoniaColor(analogo));
  });

  it('monocromatico solo puntua alto si difiere en luminosidad', () => {
    const mismaLuminosidad = candidatoDe({
      top: crearPrenda({ esneutro: false, colorprimariohsl: [200, 0.5, 0.4], colorprimariolab: [50, 0, 0] }),
      bottom: crearPrenda({ esneutro: false, colorprimariohsl: [205, 0.5, 0.4], colorprimariolab: [52, 0, 0] }),
    });
    const luminosidadDistinta = candidatoDe({
      top: crearPrenda({ esneutro: false, colorprimariohsl: [200, 0.5, 0.4], colorprimariolab: [30, 0, 0] }),
      bottom: crearPrenda({ esneutro: false, colorprimariohsl: [205, 0.5, 0.4], colorprimariolab: [80, 0, 0] }),
    });

    expect(armoniaColor(luminosidadDistinta)).toBe(0.85);
    expect(armoniaColor(mismaLuminosidad)).toBeLessThan(armoniaColor(luminosidadDistinta));
  });

  it('con tres o mas cromaticas usa el mejor par penalizado', () => {
    const tresColores = candidatoDe({
      top: crearPrenda({ esneutro: false, colorprimariohsl: [200, 0.5, 0.4] }),
      bottom: crearPrenda({ esneutro: false, colorprimariohsl: [220, 0.5, 0.4] }),
      accesorio: crearPrenda({ esneutro: false, colorprimariohsl: [10, 0.5, 0.4] }),
    });

    expect(armoniaColor(tresColores)).toBeCloseTo(0.9 * 0.7, 5);
  });
});

describe('contrasteLuminosidad', () => {
  it('castiga la zona intermedia de contraste', () => {
    const zonaMuerta = candidatoDe({
      top: crearPrenda({ colorprimariolab: [50, 0, 0] }),
      bottom: crearPrenda({ colorprimariolab: [60, 0, 0] }),
    });
    const contrasteFuerte = candidatoDe({
      top: crearPrenda({ colorprimariolab: [10, 0, 0] }),
      bottom: crearPrenda({ colorprimariolab: [90, 0, 0] }),
    });
    const conjunto = candidatoDe({
      top: crearPrenda({ colorprimariolab: [50, 0, 0] }),
      bottom: crearPrenda({ colorprimariolab: [52, 0, 0] }),
    });

    expect(contrasteLuminosidad(zonaMuerta)).toBeLessThan(contrasteLuminosidad(contrasteFuerte));
    expect(contrasteLuminosidad(zonaMuerta)).toBeLessThan(contrasteLuminosidad(conjunto));
  });
});

describe('coherenciaFormalidad', () => {
  it('es 1 cuando todas las prendas comparten formalidad', () => {
    const parejo = candidatoDe({
      top: crearPrenda({ formalidad: 3 }),
      bottom: crearPrenda({ formalidad: 3 }),
    });
    expect(coherenciaFormalidad(parejo)).toBe(1);
  });

  it('baja cuando hay mucha distancia de formalidad entre prendas', () => {
    const dispar = candidatoDe({
      top: crearPrenda({ formalidad: 1 }),
      bottom: crearPrenda({ formalidad: 5 }),
    });
    expect(coherenciaFormalidad(dispar)).toBe(0);
  });
});

describe('ajusteOcasion', () => {
  it('puntua alto cuando la formalidad media coincide con la ocasion', () => {
    const outfit = candidatoDe({
      top: crearPrenda({ formalidad: 4 }),
      bottom: crearPrenda({ formalidad: 4 }),
    });
    expect(ajusteOcasion(outfit, { ocasion: 'TRABAJO', clima: 'FRESCO' })).toBe(1);
  });

  it('penaliza cuando la formalidad media esta lejos de la ocasion', () => {
    const outfit = candidatoDe({
      top: crearPrenda({ formalidad: 1 }),
      bottom: crearPrenda({ formalidad: 1 }),
    });
    expect(ajusteOcasion(outfit, { ocasion: 'FORMAL', clima: 'FRESCO' })).toBe(0);
  });
});

describe('aptitudClima', () => {
  it('es la proporcion de prendas aptas para el clima pedido', () => {
    const outfit = candidatoDe({
      top: crearPrenda({ climas: ['CALOR'] }),
      bottom: crearPrenda({ climas: ['FRESCO'] }),
    });
    expect(aptitudClima(outfit, { ocasion: 'CASA', clima: 'CALOR' })).toBe(0.5);
  });
});

describe('equilibrioPatrones', () => {
  it('tolera un patron, penaliza dos y anula con tres', () => {
    const unPatron = candidatoDe({
      top: crearPrenda({ patron: 'RAYA' }),
      bottom: crearPrenda({ patron: 'LISO' }),
    });
    const dosPatrones = candidatoDe({
      top: crearPrenda({ patron: 'RAYA' }),
      bottom: crearPrenda({ patron: 'CUADRO' }),
    });
    const tresPatrones = candidatoDe({
      top: crearPrenda({ patron: 'RAYA' }),
      bottom: crearPrenda({ patron: 'CUADRO' }),
      accesorio: crearPrenda({ patron: 'ESTAMPADO' }),
    });

    expect(equilibrioPatrones(unPatron)).toBe(1);
    expect(equilibrioPatrones(dosPatrones)).toBe(0.35);
    expect(equilibrioPatrones(tresPatrones)).toBe(0);
  });
});

describe('novedad', () => {
  it('penaliza prendas muy usadas o usadas recientemente', () => {
    const fresco = candidatoDe({
      top: crearPrenda({ vecesusada: 0 }),
      bottom: crearPrenda({ vecesusada: 0 }),
    });
    const usadoAyer = candidatoDe({
      top: crearPrenda({ vecesusada: 5, ultimouso: new Date(Date.now() - 86_400_000) }),
      bottom: crearPrenda({ vecesusada: 0 }),
    });

    expect(novedad(fresco)).toBe(1);
    expect(novedad(usadoAyer)).toBeLessThan(1);
  });
});
