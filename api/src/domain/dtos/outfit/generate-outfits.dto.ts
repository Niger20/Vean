import { Clima, Ocasion } from '../../enums';

const OCASIONES: Ocasion[] = ['CASA', 'TRABAJO', 'ESTUDIO', 'SALIDA', 'FORMAL', 'DEPORTE'];
const CLIMAS: Clima[] = ['CALOR', 'LLUVIA', 'FRESCO'];
const CANTIDAD_DEFECTO = 5;

export class GenerateOutfitsDto {
  private constructor(
    public readonly usuarioid: number,
    public readonly ocasion: Ocasion,
    public readonly clima: Clima,
    public readonly cantidad: number,
    public readonly evitarRecientes: boolean,
    public readonly prendasAncladas: number[],
  ) {}

  static create(props: { [key: string]: any }): [string?, GenerateOutfitsDto?] {
    const { usuarioid, ocasion, clima, cantidad, evitarRecientes, prendasAncladas } = props;

    if (!usuarioid) return ['El usuario es obligatorio', undefined];
    if (!OCASIONES.includes(ocasion)) return [`Ocasion invalida: debe ser ${OCASIONES.join(', ')}`, undefined];
    if (!CLIMAS.includes(clima)) return [`Clima invalido: debe ser ${CLIMAS.join(', ')}`, undefined];

    const cantidadNum = cantidad !== undefined ? Number(cantidad) : CANTIDAD_DEFECTO;
    if (!Number.isInteger(cantidadNum) || cantidadNum < 1 || cantidadNum > 10) {
      return ['La cantidad debe ser un entero entre 1 y 10', undefined];
    }

    let ids: number[] = [];
    if (prendasAncladas !== undefined) {
      if (!Array.isArray(prendasAncladas) || prendasAncladas.some((id) => !Number.isInteger(id) || id <= 0)) {
        return ['prendasAncladas debe ser un arreglo de identificadores validos', undefined];
      }
      ids = prendasAncladas;
    }

    return [undefined, new GenerateOutfitsDto(usuarioid, ocasion, clima, cantidadNum, !!evitarRecientes, ids)];
  }
}
