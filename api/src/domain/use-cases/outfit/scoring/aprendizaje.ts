import { Pesos } from '../../../entitites';
import { SenalFeedback } from '../../../enums';
import { clipYRenormalizar } from '../../preferencia/pesos';

interface SenalAprendizaje {
  y: 1 | -1;
  peso: number;
}

/**
 * Cuanto vale cada señal y en que direccion mueve los pesos. LIKE se trata
 * como el equivalente explicito de "me lo pondria" (tabla del plan tecnico);
 * REGENERADO y "paso de largo" son implicitas y pesan mucho menos.
 */
const SENALES_APRENDIZAJE: Record<SenalFeedback, SenalAprendizaje> = {
  LIKE: { y: 1, peso: 1.0 },
  GUARDADO: { y: 1, peso: 0.8 },
  USADO: { y: 1, peso: 1.2 },
  DISLIKE: { y: -1, peso: 1.0 },
  OMITIDO: { y: -1, peso: 1.0 },
  REGENERADO: { y: -1, peso: 0.3 },
};

const TASA_APRENDIZAJE = 0.03;

/**
 * Regla de actualizacion tipo perceptron: cada regla que contribuyo por
 * encima del promedio a un outfit que gusto sube de peso; si no gusto, baja.
 * `desglose` es el aporte (0-1) de cada regla en ESE outfit puntual, no del
 * ranking completo.
 */
export function actualizarPesos(pesos: Pesos, desglose: Pesos, senal: SenalFeedback): Pesos {
  const { y, peso: s } = SENALES_APRENDIZAJE[senal];
  const claves = Object.keys(pesos) as (keyof Pesos)[];
  const promedio = claves.reduce((acc, k) => acc + desglose[k], 0) / claves.length;

  const actualizados = Object.fromEntries(
    claves.map((k) => [k, pesos[k] + TASA_APRENDIZAJE * s * y * (desglose[k] - promedio)]),
  ) as Pesos;

  return clipYRenormalizar(actualizados);
}
