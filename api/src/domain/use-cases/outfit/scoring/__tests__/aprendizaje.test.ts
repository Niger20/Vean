import { describe, expect, it } from 'vitest';
import { PESOS_DEFECTO, Pesos } from '../../../../entitites/preferencia.entity';
import { actualizarPesos } from '../aprendizaje';

describe('actualizarPesos', () => {
  it('sube el peso de la regla que mas distinguio a un outfit que gusto', () => {
    const desglose: Pesos = {
      armoniaColor: 0.95,
      contrasteLuminosidad: 0.5,
      coherenciaFormalidad: 0.5,
      ajusteOcasion: 0.5,
      aptitudClima: 0.5,
      equilibrioPatrones: 0.5,
      novedad: 0.5,
    };

    const actualizados = actualizarPesos(PESOS_DEFECTO, desglose, 'LIKE');

    expect(actualizados.armoniaColor).toBeGreaterThan(PESOS_DEFECTO.armoniaColor);
  });

  it('baja el peso de la regla que mas distinguio a un outfit que no gusto', () => {
    const desglose: Pesos = {
      armoniaColor: 0.95,
      contrasteLuminosidad: 0.5,
      coherenciaFormalidad: 0.5,
      ajusteOcasion: 0.5,
      aptitudClima: 0.5,
      equilibrioPatrones: 0.5,
      novedad: 0.5,
    };

    const actualizados = actualizarPesos(PESOS_DEFECTO, desglose, 'OMITIDO');

    expect(actualizados.armoniaColor).toBeLessThan(PESOS_DEFECTO.armoniaColor);
  });

  it('los pesos resultantes siempre suman 1 y respetan los limites', () => {
    const desglose: Pesos = {
      armoniaColor: 1,
      contrasteLuminosidad: 0,
      coherenciaFormalidad: 1,
      ajusteOcasion: 0,
      aptitudClima: 1,
      equilibrioPatrones: 0,
      novedad: 1,
    };

    const actualizados = actualizarPesos(PESOS_DEFECTO, desglose, 'USADO');
    const suma = Object.values(actualizados).reduce((a, b) => a + b, 0);

    expect(suma).toBeCloseTo(1, 5);
    Object.values(actualizados).forEach((v) => {
      expect(v).toBeGreaterThanOrEqual(0.02);
      expect(v).toBeLessThanOrEqual(0.45);
    });
  });

  it('una señal implicita (REGENERADO) mueve los pesos menos que una explicita (OMITIDO)', () => {
    const desglose: Pesos = {
      armoniaColor: 0.95,
      contrasteLuminosidad: 0.5,
      coherenciaFormalidad: 0.5,
      ajusteOcasion: 0.5,
      aptitudClima: 0.5,
      equilibrioPatrones: 0.5,
      novedad: 0.5,
    };

    const conRegenerado = actualizarPesos(PESOS_DEFECTO, desglose, 'REGENERADO');
    const conOmitido = actualizarPesos(PESOS_DEFECTO, desglose, 'OMITIDO');

    const caidaRegenerado = PESOS_DEFECTO.armoniaColor - conRegenerado.armoniaColor;
    const caidaOmitido = PESOS_DEFECTO.armoniaColor - conOmitido.armoniaColor;

    expect(caidaRegenerado).toBeLessThan(caidaOmitido);
  });
});
