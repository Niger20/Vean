import { PrendaEntity } from '../../../entitites/prenda.entity';
import { Ocasion } from '../../../enums';
import { distanciaMatiz } from './color';
import { CandidatoOutfit, Contexto } from './tipos';

/**
 * Formalidad "objetivo" de cada ocasion, en la misma escala 1-5 de
 * `Prenda.formalidad` (1 Relajado ... 5 Gala). Es una hipotesis a
 * calibrar con uso real, igual que los pesos y umbrales de abajo.
 */
export const OCASION_FORMALIDAD: Record<Ocasion, number> = {
  CASA: 1,
  DEPORTE: 1,
  ESTUDIO: 2,
  SALIDA: 3,
  TRABAJO: 4,
  FORMAL: 5,
};

const UMBRAL_SATURACION_ALTA = 0.7;
const UMBRAL_DIFERENCIA_LUMINOSIDAD = 10;

/** Puntaje de armonia para un par de matices a `d` grados de distancia (20 <= d <= 180). */
function puntajePorDistancia(d: number, s1: number, s2: number): number {
  if (d < 50) return 0.9; // analogo
  if (d < 100) return 0.35; // resto: pareja de matices sin relacion clara
  if (d < 150) return 0.45; // cerca del complementario pero no lo suficiente
  return s1 > UMBRAL_SATURACION_ALTA && s2 > UMBRAL_SATURACION_ALTA ? 0.55 : 0.8; // complementario
}

function puntajePar(a: PrendaEntity, b: PrendaEntity): number {
  const [h1, s1] = a.colorprimariohsl;
  const [h2, s2] = b.colorprimariohsl;
  const d = distanciaMatiz(h1, h2);

  if (d < 20) {
    // Monocromatico: solo cuenta como armonioso si ademas difieren en luminosidad,
    // si no se ve como el mismo color en dos tonos casi identicos por error.
    const [l1] = a.colorprimariolab;
    const [l2] = b.colorprimariolab;
    return Math.abs(l1 - l2) > UMBRAL_DIFERENCIA_LUMINOSIDAD ? 0.85 : 0.6;
  }

  return puntajePorDistancia(d, s1, s2);
}

/** Armonia de color: relacion entre los matices de las prendas cromaticas del outfit. */
export function armoniaColor(outfit: CandidatoOutfit): number {
  const cromaticas = outfit.prendas.filter((p) => p.esneutro === false);

  if (cromaticas.length === 0) return 0.75;
  if (cromaticas.length === 1) return 0.95;

  let mejorPar = -Infinity;
  for (let i = 0; i < cromaticas.length; i++) {
    for (let j = i + 1; j < cromaticas.length; j++) {
      mejorPar = Math.max(mejorPar, puntajePar(cromaticas[i], cromaticas[j]));
    }
  }

  return cromaticas.length === 2 ? mejorPar : mejorPar * 0.7;
}

/** Contraste de luminosidad entre top y bottom: castiga el rango "ni contraste ni conjunto". */
export function contrasteLuminosidad(outfit: CandidatoOutfit): number {
  const top = outfit.porSlot.top;
  const bottom = outfit.porSlot.bottom;
  if (!top || !bottom) return 0.7;

  const delta = Math.abs(top.colorprimariolab[0] - bottom.colorprimariolab[0]);
  if (delta <= 5) return 0.9;
  if (delta < 15) return 0.3;
  if (delta >= 40) return 1;
  return 0.5 + ((delta - 15) / 25) * 0.5;
}

/** Coherencia de formalidad: 1 menos la desviacion (rango) entre las prendas del outfit. */
export function coherenciaFormalidad(outfit: CandidatoOutfit): number {
  const formalidades = outfit.prendas.map((p) => p.formalidad ?? 3);
  const rango = Math.max(...formalidades) - Math.min(...formalidades);
  return Math.max(0, 1 - rango / 4);
}

/** Ajuste a la ocasion: distancia entre la formalidad media del outfit y la pedida. */
export function ajusteOcasion(outfit: CandidatoOutfit, contexto: Contexto): number {
  const formalidades = outfit.prendas.map((p) => p.formalidad ?? 3);
  const promedio = formalidades.reduce((a, b) => a + b, 0) / formalidades.length;
  const objetivo = OCASION_FORMALIDAD[contexto.ocasion];
  return Math.max(0, 1 - Math.abs(promedio - objetivo) / 4);
}

/**
 * Aptitud al clima: proporcion de prendas aptas para el clima pedido.
 * Los slots obligatorios/semi-obligatorios ya se filtran de forma dura
 * antes de llegar aqui (ver generar-candidatos.ts); esta regla solo
 * aporta senal real para accesorios, que no se filtran por clima.
 */
export function aptitudClima(outfit: CandidatoOutfit, contexto: Contexto): number {
  if (outfit.prendas.length === 0) return 1;
  const aptas = outfit.prendas.filter((p) => p.climas.includes(contexto.clima)).length;
  return aptas / outfit.prendas.length;
}

/** Equilibrio de patrones: un solo patron no liso esta bien, dos ya compite, tres es ruido. */
export function equilibrioPatrones(outfit: CandidatoOutfit): number {
  const conPatron = outfit.prendas.filter((p) => p.patron && p.patron !== 'LISO').length;
  if (conPatron <= 1) return 1;
  if (conPatron === 2) return 0.35;
  return 0;
}

const DIAS_REPETICION_RECIENTE = 7;
const TOPE_USOS_NORMALIZACION = 20;

/** Novedad: penaliza prendas muy usadas o que se repitieron esta semana. */
export function novedad(outfit: CandidatoOutfit): number {
  const ahora = Date.now();
  const penalizaciones = outfit.prendas.map((p) => {
    const porUso = Math.min(1, p.vecesusada / TOPE_USOS_NORMALIZACION) * 0.6;
    const diasDesdeUso = p.ultimouso ? (ahora - p.ultimouso.getTime()) / 86_400_000 : Infinity;
    const porRepeticion = diasDesdeUso <= DIAS_REPETICION_RECIENTE ? 0.4 : 0;
    return Math.min(1, porUso + porRepeticion);
  });
  const promedio = penalizaciones.reduce((a, b) => a + b, 0) / penalizaciones.length;
  return 1 - promedio;
}
