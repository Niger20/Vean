import { ColorVetado } from '../../../entitites/preferencia.entity';
import { PrendaEntity } from '../../../entitites/prenda.entity';
import { distanciaMatiz } from './color';

const UMBRAL_VETO = 3;
const PENALIZACION = 25;
const RANGO_GRADOS = 15;

/**
 * -25 puntos fijos si el outfit incluye una prenda cromatica dentro de
 * ±15° de un matiz que el usuario ya descarto 3 veces o mas. Es una
 * penalizacion aparte, no una de las siete reglas ponderadas.
 */
export function penalizarColoresVetados(puntaje: number, prendas: PrendaEntity[], vetos: ColorVetado[]): number {
  const activos = vetos.filter((v) => v.conteo >= UMBRAL_VETO);
  if (activos.length === 0) return puntaje;

  const chocaConVeto = prendas.some(
    (p) => p.esneutro === false && activos.some((v) => distanciaMatiz(p.colorprimariohsl[0], v.hue) <= RANGO_GRADOS),
  );

  return chocaConVeto ? Math.max(0, puntaje - PENALIZACION) : puntaje;
}

/** Suma un descarte al conteo del matiz mas cercano (±15°), o crea una entrada nueva. */
export function registrarDescarte(vetos: ColorVetado[], prendas: PrendaEntity[]): ColorVetado[] {
  const cromaticas = prendas.filter((p) => p.esneutro === false);
  const actualizados = vetos.map((v) => ({ ...v }));

  for (const p of cromaticas) {
    const hue = p.colorprimariohsl[0];
    const existente = actualizados.find((v) => distanciaMatiz(v.hue, hue) <= RANGO_GRADOS);
    if (existente) existente.conteo += 1;
    else actualizados.push({ hue: Math.round(hue), conteo: 1 });
  }

  return actualizados;
}
