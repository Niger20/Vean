import { describe, expect, it } from 'vitest';
import { Pesos } from '../../../../entitites/preferencia.entity';
import { PrendaEntity } from '../../../../entitites/prenda.entity';
import { diversificar } from '../diversificar';
import { OutfitPuntuado } from '../puntuar-outfit';
import { crearPrenda } from './fixtures';

const DESGLOSE_VACIO = {} as Pesos;

function puntuadoDe(prendas: PrendaEntity[], puntaje: number): OutfitPuntuado {
  return { candidato: { porSlot: {}, prendas }, puntaje, desglose: DESGLOSE_VACIO };
}

describe('diversificar', () => {
  it('devuelve las mejores N cuando no comparten prendas', () => {
    const a = puntuadoDe([crearPrenda(), crearPrenda()], 90);
    const b = puntuadoDe([crearPrenda(), crearPrenda()], 80);
    const c = puntuadoDe([crearPrenda(), crearPrenda()], 70);

    const resultado = diversificar([c, a, b], 2);

    expect(resultado.map((r) => r.puntaje)).toEqual([90, 80]);
  });

  it('prefiere una propuesta distinta a una casi identica aunque puntue un poco menos', () => {
    const top = crearPrenda();
    const bottom = crearPrenda();
    const bottomAlterno = crearPrenda();

    const original = puntuadoDe([top, bottom], 90);
    const casiIdentico = puntuadoDe([top, bottomAlterno], 89); // mismo top, un bottom distinto
    const distinto = puntuadoDe([crearPrenda(), crearPrenda()], 82); // ninguna prenda en comun

    const resultado = diversificar([original, casiIdentico, distinto], 2);

    expect(resultado[0]).toBe(original);
    expect(resultado[1]).toBe(distinto);
  });

  it('ninguna prenda aparece en mas de 3 de las propuestas elegidas', () => {
    const repetida = crearPrenda();
    const opciones = Array.from({ length: 6 }, (_, i) => puntuadoDe([repetida, crearPrenda()], 100 - i));

    const resultado = diversificar(opciones, 5);

    const apariciones = resultado.filter((o) => o.candidato.prendas.includes(repetida)).length;
    expect(apariciones).toBeLessThanOrEqual(3);
  });

  it('si ninguna elegida tiene una prenda poco usada, rescata una que si la tenga', () => {
    const usoAlto = () => crearPrenda({ vecesusada: 10 });
    const usoBajo = crearPrenda({ vecesusada: 0 });

    const muyUsadas = Array.from({ length: 3 }, (_, i) => puntuadoDe([usoAlto(), usoAlto()], 90 - i));
    const conUsoBajo = puntuadoDe([usoBajo, crearPrenda({ vecesusada: 10 })], 10);

    const resultado = diversificar([...muyUsadas, conUsoBajo], 3);

    expect(resultado.some((o) => o.candidato.prendas.includes(usoBajo))).toBe(true);
  });
});
