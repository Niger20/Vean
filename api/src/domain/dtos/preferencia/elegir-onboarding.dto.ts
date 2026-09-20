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

export class ElegirOnboardingDto {
  private constructor(public readonly desglose: Pesos) {}

  static create(props: { [key: string]: any }): [string?, ElegirOnboardingDto?] {
    const { desglose } = props;

    if (!desglose || typeof desglose !== 'object') return ['El desglose del outfit elegido es obligatorio', undefined];

    for (const clave of CLAVES) {
      if (typeof desglose[clave] !== 'number') return [`Falta el valor de "${clave}" en el desglose`, undefined];
    }

    return [undefined, new ElegirOnboardingDto(desglose as Pesos)];
  }
}
