import { ClaveRegla, Pesos } from '../../entitites/preferencia.entity';

const CLAVES: ClaveRegla[] = [
  'armoniaColor',
  'contrasteLuminosidad',
  'coherenciaFormalidad',
  'ajusteOcasion',
  'aptitudClima',
  'equilibrioPatrones',
  'novedad',
];

export class ActualizarPesosDto {
  private constructor(public readonly pesos: Pesos) {}

  static create(props: { [key: string]: any }): [string?, ActualizarPesosDto?] {
    const { pesos } = props;

    if (!pesos || typeof pesos !== 'object') return ['Los pesos son obligatorios', undefined];

    for (const clave of CLAVES) {
      const valor = pesos[clave];
      if (typeof valor !== 'number' || !Number.isFinite(valor) || valor < 0) {
        return [`El peso de "${clave}" debe ser un numero valido`, undefined];
      }
    }

    return [undefined, new ActualizarPesosDto(pesos as Pesos)];
  }
}
