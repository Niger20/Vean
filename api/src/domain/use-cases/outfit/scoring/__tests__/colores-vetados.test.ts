import { describe, expect, it } from 'vitest';
import { ColorVetado } from '../../../../entitites/preferencia.entity';
import { penalizarColoresVetados, registrarDescarte } from '../colores-vetados';
import { crearPrenda } from './fixtures';

describe('penalizarColoresVetados', () => {
  it('no penaliza si ningun matiz alcanzo el umbral de 3 descartes', () => {
    const vetos: ColorVetado[] = [{ hue: 210, conteo: 2 }];
    const prendas = [crearPrenda({ esneutro: false, colorprimariohsl: [210, 0.5, 0.4] })];

    expect(penalizarColoresVetados(80, prendas, vetos)).toBe(80);
  });

  it('resta 25 puntos si una prenda cromatica cae dentro de ±15° de un matiz vetado', () => {
    const vetos: ColorVetado[] = [{ hue: 210, conteo: 3 }];
    const prendas = [crearPrenda({ esneutro: false, colorprimariohsl: [215, 0.5, 0.4] })];

    expect(penalizarColoresVetados(80, prendas, vetos)).toBe(55);
  });

  it('no penaliza prendas neutras aunque compartan el matiz vetado', () => {
    const vetos: ColorVetado[] = [{ hue: 210, conteo: 5 }];
    const prendas = [crearPrenda({ esneutro: true, colorprimariohsl: [210, 0.1, 0.4] })];

    expect(penalizarColoresVetados(80, prendas, vetos)).toBe(80);
  });

  it('el puntaje nunca baja de 0', () => {
    const vetos: ColorVetado[] = [{ hue: 0, conteo: 3 }];
    const prendas = [crearPrenda({ esneutro: false, colorprimariohsl: [0, 0.5, 0.4] })];

    expect(penalizarColoresVetados(10, prendas, vetos)).toBe(0);
  });
});

describe('registrarDescarte', () => {
  it('crea una entrada nueva la primera vez que se descarta un matiz', () => {
    const prendas = [crearPrenda({ esneutro: false, colorprimariohsl: [40, 0.5, 0.4] })];

    const resultado = registrarDescarte([], prendas);

    expect(resultado).toEqual([{ hue: 40, conteo: 1 }]);
  });

  it('acumula el conteo cuando el mismo matiz (±15°) se vuelve a descartar', () => {
    const inicial: ColorVetado[] = [{ hue: 40, conteo: 1 }];
    const prendas = [crearPrenda({ esneutro: false, colorprimariohsl: [45, 0.5, 0.4] })];

    const resultado = registrarDescarte(inicial, prendas);

    expect(resultado).toEqual([{ hue: 40, conteo: 2 }]);
  });

  it('ignora prendas neutras al contar descartes', () => {
    const prendas = [crearPrenda({ esneutro: true, colorprimariohsl: [40, 0.1, 0.4] })];

    expect(registrarDescarte([], prendas)).toEqual([]);
  });
});
