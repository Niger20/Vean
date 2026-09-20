export { distanciaLab } from '../../../utils/color-math';

/**
 * Distancia angular entre dos matices HSL (grados 0-360), plegada al
 * rango [0, 180]: da igual si un color esta "20 grados a la izquierda"
 * o "20 a la derecha", lo que importa es que tan lejos estan.
 */
export function distanciaMatiz(h1: number, h2: number): number {
  const diff = Math.abs(h1 - h2) % 360;
  return diff > 180 ? 360 - diff : diff;
}
