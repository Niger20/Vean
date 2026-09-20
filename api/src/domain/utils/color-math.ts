export type RGB = [number, number, number];
export type LAB = [number, number, number];
export type HSL = [number, number, number];

export function hexToRgb(hex: string): RGB | null {
  const match = /^#?([0-9a-fA-F]{6})$/.exec(hex.trim());
  if (!match) return null;
  const n = parseInt(match[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function srgbToLinear(c: number): number {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}

function labF(t: number): number {
  return t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116;
}

// sRGB -> XYZ (D65) -> CIELAB
export function rgbToLab([r, g, b]: RGB): LAB {
  const R = srgbToLinear(r);
  const G = srgbToLinear(g);
  const B = srgbToLinear(b);

  const x = R * 0.4124564 + G * 0.3575761 + B * 0.1804375;
  const y = R * 0.2126729 + G * 0.7151522 + B * 0.072175;
  const z = R * 0.0193339 + G * 0.119192 + B * 0.9503041;

  const Xn = 0.95047;
  const Yn = 1.0;
  const Zn = 1.08883;

  const fx = labF(x / Xn);
  const fy = labF(y / Yn);
  const fz = labF(z / Zn);

  const L = 116 * fy - 16;
  const a = 500 * (fx - fy);
  const bStar = 200 * (fy - fz);

  return [L, a, bStar];
}

export function rgbToHsl([r, g, b]: RGB): HSL {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;

  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;

  if (max === min) return [0, 0, l];

  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

  let h: number;
  switch (max) {
    case rn:
      h = (gn - bn) / d + (gn < bn ? 6 : 0);
      break;
    case gn:
      h = (bn - rn) / d + 2;
      break;
    default:
      h = (rn - gn) / d + 4;
  }
  h /= 6;

  return [h * 360, s, l];
}

function hue2rgb(p: number, q: number, t: number): number {
  let tt = t;
  if (tt < 0) tt += 1;
  if (tt > 1) tt -= 1;
  if (tt < 1 / 6) return p + (q - p) * 6 * tt;
  if (tt < 1 / 2) return q;
  if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
  return p;
}

export function hslToRgb([h, s, l]: HSL): RGB {
  if (s === 0) {
    const v = Math.round(l * 255);
    return [v, v, v];
  }

  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const hk = h / 360;

  return [
    Math.round(hue2rgb(p, q, hk + 1 / 3) * 255),
    Math.round(hue2rgb(p, q, hk) * 255),
    Math.round(hue2rgb(p, q, hk - 1 / 3) * 255),
  ];
}

export function distanciaLab(a: LAB, b: LAB): number {
  return Math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2);
}

export interface ClusterKMeans {
  centroide: LAB;
  tamano: number;
}

/**
 * K-means simple en espacio LAB. Determinista: los centroides iniciales
 * se toman repartidos a lo largo de los puntos ya ordenados por luminosidad,
 * en vez de al azar, para que el mismo recorte siempre de el mismo resultado.
 */
export function kmeansLab(puntos: LAB[], k: number, iteraciones = 8): ClusterKMeans[] {
  if (puntos.length === 0) return [];
  if (puntos.length <= k) {
    return puntos.map((p) => ({ centroide: p, tamano: 1 }));
  }

  const ordenados = [...puntos].sort((a, b) => a[0] - b[0]);
  let centroides: LAB[] = Array.from({ length: k }, (_, i) => {
    const idx = Math.floor(((i + 0.5) * ordenados.length) / k);
    return ordenados[idx];
  });

  let asignaciones = new Array(puntos.length).fill(0);

  for (let iter = 0; iter < iteraciones; iter++) {
    for (let i = 0; i < puntos.length; i++) {
      let mejor = 0;
      let mejorDist = Infinity;
      for (let c = 0; c < centroides.length; c++) {
        const d = distanciaLab(puntos[i], centroides[c]);
        if (d < mejorDist) {
          mejorDist = d;
          mejor = c;
        }
      }
      asignaciones[i] = mejor;
    }

    const sumas = Array.from({ length: k }, () => [0, 0, 0]);
    const cuentas = new Array(k).fill(0);
    for (let i = 0; i < puntos.length; i++) {
      const c = asignaciones[i];
      sumas[c][0] += puntos[i][0];
      sumas[c][1] += puntos[i][1];
      sumas[c][2] += puntos[i][2];
      cuentas[c]++;
    }

    centroides = centroides.map((anterior, c) =>
      cuentas[c] === 0 ? anterior : ([sumas[c][0] / cuentas[c], sumas[c][1] / cuentas[c], sumas[c][2] / cuentas[c]] as LAB),
    );
  }

  const cuentasFinal = new Array(k).fill(0);
  for (const a of asignaciones) cuentasFinal[a]++;

  return centroides
    .map((centroide, i) => ({ centroide, tamano: cuentasFinal[i] }))
    .filter((c) => c.tamano > 0)
    .sort((a, b) => b.tamano - a.tamano);
}
