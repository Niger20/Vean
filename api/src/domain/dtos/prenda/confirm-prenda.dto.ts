export class ConfirmPrendaDto {
  private constructor(
    public readonly usuarioid: number,
    public readonly prendaid: number,
  ) {}

  static create(props: { [key: string]: any }): [string?, ConfirmPrendaDto?] {
    const { usuarioid, prendaid } = props;

    if (!usuarioid) return ['El usuario es obligatorio', undefined];
    if (!prendaid) return ['El identificador de la prenda es obligatorio', undefined];

    return [undefined, new ConfirmPrendaDto(usuarioid, Number(prendaid))];
  }
}
