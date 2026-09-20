import { describe, expect, it } from 'vitest';
import {
  ClaveRegla,
  clipYRenormalizar,
  combinarPresets,
  PESO_MAXIMO,
  Pesos,
  PRESETS_PESOS,
} from '../preferencia.entity';

const CLAVES = Object.keys(PRESETS_PESOS.casual) as ClaveRegla[];

function sumaDe(pesos: Pesos): number {
  return CLAVES.reduce((acc, k) => acc + pesos[k], 0);
}

describe('clipYRenormalizar', () => {
  it('renormaliza para que la suma siempre de 1', () => {
    const pesos = clipYRenormalizar({
      armoniaColor: 0.9,
      contrasteLuminosidad: 0.9,
      coherenciaFormalidad: 0.9,
      ajusteOcasion: 0.9,
      aptitudClima: 0.9,
      equilibrioPatrones: 0.9,
      novedad: 0.9,
    });

    expect(sumaDe(pesos)).toBeCloseTo(1, 5);
  });

  it('acota cada peso a [0.02, 0.45] antes de renormalizar', () => {
    const pesos = clipYRenormalizar({
      armoniaColor: 10,
      contrasteLuminosidad: 0,
      coherenciaFormalidad: 0,
      ajusteOcasion: 0,
      aptitudClima: 0,
      equilibrioPatrones: 0,
      novedad: 0,
    });

    // Punto fijo real tras iterar: armoniaColor se queda topada en el maximo
    // y el resto reparte lo que sobra en partes iguales (arrancaron iguales).
    expect(pesos.armoniaColor).toBeCloseTo(PESO_MAXIMO, 5);
    CLAVES.filter((k) => k !== 'armoniaColor').forEach((k) => {
      expect(pesos[k]).toBeCloseTo((1 - PESO_MAXIMO) / 6, 5);
    });
  });
});

describe('combinarPresets', () => {
  it('con un solo perfil devuelve ese mismo preset (dentro de la precision de punto flotante)', () => {
    const combinado = combinarPresets(['clasico']);
    CLAVES.forEach((k) => expect(combinado[k]).toBeCloseTo(PRESETS_PESOS.clasico[k], 6));
  });

  it('minimalista y colorido se mueven en direcciones opuestas respecto al default', () => {
    const minimalista = PRESETS_PESOS.minimalista;
    const colorido = PRESETS_PESOS.colorido;
    const casual = PRESETS_PESOS.casual;

    expect(minimalista.armoniaColor).toBeGreaterThan(casual.armoniaColor);
    expect(colorido.armoniaColor).toBeLessThan(casual.armoniaColor);
    expect(minimalista.equilibrioPatrones).toBeGreaterThan(casual.equilibrioPatrones);
    expect(colorido.equilibrioPatrones).toBeLessThan(casual.equilibrioPatrones);
  });

  it('combinar varios perfiles sigue sumando 1', () => {
    const combinado = combinarPresets(['clasico', 'deportivo', 'colorido']);
    expect(sumaDe(combinado)).toBeCloseTo(1, 5);
  });

  it('sin perfiles devuelve el default', () => {
    expect(combinarPresets([])).toEqual(PRESETS_PESOS.casual);
  });
});
