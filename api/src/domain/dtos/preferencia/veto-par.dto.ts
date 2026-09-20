export class VetoParDto {
  private constructor(
    public readonly prendaIdA: number,
    public readonly prendaIdB: number,
  ) {}

  static create(props: { [key: string]: any }): [string?, VetoParDto?] {
    const { prendaIdA, prendaIdB } = props;

    if (!Number.isInteger(prendaIdA) || !Number.isInteger(prendaIdB) || prendaIdA <= 0 || prendaIdB <= 0) {
      return ['prendaIdA y prendaIdB deben ser identificadores validos', undefined];
    }
    if (prendaIdA === prendaIdB) {
      return ['No puedes vetar una prenda contra si misma', undefined];
    }

    return [undefined, new VetoParDto(prendaIdA, prendaIdB)];
  }
}
