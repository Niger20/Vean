export type ClaveRegla =
  | 'armoniaColor'
  | 'contrasteLuminosidad'
  | 'coherenciaFormalidad'
  | 'ajusteOcasion'
  | 'aptitudClima'
  | 'equilibrioPatrones'
  | 'novedad';

export type Pesos = Record<ClaveRegla, number>;

export const PESOS_DEFECTO: Pesos = {
  armoniaColor: 0.28,
  contrasteLuminosidad: 0.14,
  coherenciaFormalidad: 0.2,
  ajusteOcasion: 0.14,
  aptitudClima: 0.08,
  equilibrioPatrones: 0.1,
  novedad: 0.06,
};

export const PESO_MINIMO = 0.02;
export const PESO_MAXIMO = 0.45;

const ITERACIONES_CLIP = 25;

/**
 * Acota cada peso a [PESO_MINIMO, PESO_MAXIMO] y renormaliza el vector para
 * que sume 1. Misma invariante para el aprendizaje por feedback, el ajuste
 * manual en "Mi estilo" y los presets de onboarding: ninguna regla puede
 * dominar ni desaparecer.
 *
 * Un solo pase de "acotar y dividir por la suma" no basta: dividir por una
 * suma != 1 puede volver a sacar de rango un valor que ya estaba en el
 * limite (por eso se itera un par de veces hasta estabilizar).
 */
export function clipYRenormalizar(pesos: Pesos): Pesos {
  const claves = Object.keys(pesos) as ClaveRegla[];
  let actual = { ...pesos };

  for (let i = 0; i < ITERACIONES_CLIP; i++) {
    const acotados = Object.fromEntries(
      claves.map((k) => [k, Math.min(PESO_MAXIMO, Math.max(PESO_MINIMO, actual[k]))]),
    ) as Pesos;

    const suma = claves.reduce((acc, k) => acc + acotados[k], 0);
    if (suma === 0) return { ...PESOS_DEFECTO };

    actual = Object.fromEntries(claves.map((k) => [k, acotados[k] / suma])) as Pesos;
  }

  return actual;
}

export type PerfilEstilo = 'clasico' | 'casual' | 'deportivo' | 'arreglado' | 'minimalista' | 'colorido';

export const PERFILES_ESTILO: PerfilEstilo[] = ['clasico', 'casual', 'deportivo', 'arreglado', 'minimalista', 'colorido'];

/**
 * Presets de onboarding: variaciones del vector por defecto segun el
 * arquetipo elegido. Son hipotesis de partida, igual que el resto de los
 * numeros del motor — el aprendizaje por feedback los sigue moviendo desde
 * aqui. "Minimalista" y "colorido" son deliberadamente opuestos: el primero
 * refuerza la regla de patrones (menos ruido visual), el segundo la relaja.
 */
export const PRESETS_PESOS: Record<PerfilEstilo, Pesos> = {
  casual: { ...PESOS_DEFECTO },
  clasico: clipYRenormalizar({
    ...PESOS_DEFECTO,
    coherenciaFormalidad: PESOS_DEFECTO.coherenciaFormalidad + 0.08,
    ajusteOcasion: PESOS_DEFECTO.ajusteOcasion + 0.06,
    novedad: PESOS_DEFECTO.novedad - 0.04,
  }),
  deportivo: clipYRenormalizar({
    ...PESOS_DEFECTO,
    aptitudClima: PESOS_DEFECTO.aptitudClima + 0.08,
    contrasteLuminosidad: PESOS_DEFECTO.contrasteLuminosidad + 0.06,
    coherenciaFormalidad: PESOS_DEFECTO.coherenciaFormalidad - 0.08,
    ajusteOcasion: PESOS_DEFECTO.ajusteOcasion - 0.06,
  }),
  arreglado: clipYRenormalizar({
    ...PESOS_DEFECTO,
    ajusteOcasion: PESOS_DEFECTO.ajusteOcasion + 0.1,
    coherenciaFormalidad: PESOS_DEFECTO.coherenciaFormalidad + 0.06,
    equilibrioPatrones: PESOS_DEFECTO.equilibrioPatrones + 0.04,
    novedad: PESOS_DEFECTO.novedad - 0.04,
  }),
  minimalista: clipYRenormalizar({
    ...PESOS_DEFECTO,
    armoniaColor: PESOS_DEFECTO.armoniaColor + 0.08,
    equilibrioPatrones: PESOS_DEFECTO.equilibrioPatrones + 0.06,
    novedad: PESOS_DEFECTO.novedad - 0.03,
  }),
  colorido: clipYRenormalizar({
    ...PESOS_DEFECTO,
    armoniaColor: PESOS_DEFECTO.armoniaColor - 0.08,
    equilibrioPatrones: PESOS_DEFECTO.equilibrioPatrones - 0.06,
    novedad: PESOS_DEFECTO.novedad + 0.03,
  }),
};

/** Combina de 1 a 3 perfiles promediando sus presets, luego acota y renormaliza. */
export function combinarPresets(perfiles: PerfilEstilo[]): Pesos {
  if (perfiles.length === 0) return { ...PESOS_DEFECTO };

  const claves = Object.keys(PESOS_DEFECTO) as ClaveRegla[];
  const combinado = Object.fromEntries(
    claves.map((k) => [k, perfiles.reduce((acc, p) => acc + PRESETS_PESOS[p][k], 0) / perfiles.length]),
  ) as Pesos;

  return clipYRenormalizar(combinado);
}

export interface VetoPar {
  prendaIdA: number;
  prendaIdB: number;
}

/** Un veto es simetrico: A-B y B-A son el mismo par. */
export function mismoVetoPar(a: VetoPar, b: VetoPar): boolean {
  return (
    (a.prendaIdA === b.prendaIdA && a.prendaIdB === b.prendaIdB) ||
    (a.prendaIdA === b.prendaIdB && a.prendaIdB === b.prendaIdA)
  );
}

export interface ColorVetado {
  hue: number;
  conteo: number;
}

export class PreferenciaEntity {
  constructor(
    public readonly usuarioid: number,
    public readonly pesos: Pesos,
    public readonly coloresvetados: ColorVetado[],
    public readonly paresvetados: VetoPar[],
    public readonly perfilestilo: PerfilEstilo[],
  ) {}
}
