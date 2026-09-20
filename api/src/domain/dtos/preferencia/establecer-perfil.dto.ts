import { PERFILES_ESTILO, PerfilEstilo } from '../../entitites/preferencia.entity';

export class EstablecerPerfilDto {
  private constructor(public readonly perfiles: PerfilEstilo[]) {}

  static create(props: { [key: string]: any }): [string?, EstablecerPerfilDto?] {
    const { perfiles } = props;

    if (!Array.isArray(perfiles) || perfiles.length === 0 || perfiles.length > 3) {
      return ['Elige entre 1 y 3 perfiles de estilo', undefined];
    }
    if (perfiles.some((p) => !PERFILES_ESTILO.includes(p))) {
      return [`Perfiles invalidos: deben ser ${PERFILES_ESTILO.join(', ')}`, undefined];
    }

    return [undefined, new EstablecerPerfilDto(perfiles)];
  }
}
