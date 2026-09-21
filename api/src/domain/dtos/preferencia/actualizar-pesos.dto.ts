import { CLAVES_REGLA } from '../../enums';
import { Pesos } from '../../entitites';

export class ActualizarPesosDto {
  private constructor(public readonly pesos: Pesos) {}

  static create(props: { [key: string]: any }): [string?, ActualizarPesosDto?] {
    const { pesos } = props;

    if (!pesos || typeof pesos !== 'object') return ['Los pesos son obligatorios', undefined];

    for (const clave of CLAVES_REGLA) {
      const valor = pesos[clave];
      if (typeof valor !== 'number' || !Number.isFinite(valor) || valor < 0) {
        return [`El peso de "${clave}" debe ser un numero valido`, undefined];
      }
    }

    return [undefined, new ActualizarPesosDto(pesos as Pesos)];
  }
}
