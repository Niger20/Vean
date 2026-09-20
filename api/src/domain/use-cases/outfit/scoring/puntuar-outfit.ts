import { Pesos } from '../../../entitites/preferencia.entity';
import {
  ajusteOcasion,
  aptitudClima,
  armoniaColor,
  coherenciaFormalidad,
  contrasteLuminosidad,
  equilibrioPatrones,
  novedad,
} from './reglas';
import { CandidatoOutfit, Contexto } from './tipos';

export interface OutfitPuntuado {
  candidato: CandidatoOutfit;
  puntaje: number;
  /** Aporte (0-1) de cada regla a este outfit; sirve para explicarle al usuario por que se propuso. */
  desglose: Pesos;
}

/** Etapa 2 del motor: puntaje 0-100 como suma ponderada de las siete reglas. */
export function puntuarOutfit(candidato: CandidatoOutfit, pesos: Pesos, contexto: Contexto): OutfitPuntuado {
  const desglose: Pesos = {
    armoniaColor: armoniaColor(candidato),
    contrasteLuminosidad: contrasteLuminosidad(candidato),
    coherenciaFormalidad: coherenciaFormalidad(candidato),
    ajusteOcasion: ajusteOcasion(candidato, contexto),
    aptitudClima: aptitudClima(candidato, contexto),
    equilibrioPatrones: equilibrioPatrones(candidato),
    novedad: novedad(candidato),
  };

  const claves = Object.keys(desglose) as (keyof Pesos)[];
  const sumaPesos = claves.reduce((acc, k) => acc + pesos[k], 0);
  const sumaPonderada = claves.reduce((acc, k) => acc + pesos[k] * desglose[k], 0);
  const puntaje = sumaPesos > 0 ? Math.round(((100 * sumaPonderada) / sumaPesos) * 100) / 100 : 0;

  return { candidato, puntaje, desglose };
}
