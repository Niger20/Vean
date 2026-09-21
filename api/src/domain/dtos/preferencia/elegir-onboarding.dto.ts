import { CLAVES_REGLA } from '../../enums';
import { Pesos } from '../../entitites';

export class ElegirOnboardingDto {
  private constructor(public readonly desglose: Pesos) {}

  static create(props: { [key: string]: any }): [string?, ElegirOnboardingDto?] {
    const { desglose } = props;

    if (!desglose || typeof desglose !== 'object') return ['El desglose del outfit elegido es obligatorio', undefined];

    for (const clave of CLAVES_REGLA) {
      if (typeof desglose[clave] !== 'number') return [`Falta el valor de "${clave}" en el desglose`, undefined];
    }

    return [undefined, new ElegirOnboardingDto(desglose as Pesos)];
  }
}
