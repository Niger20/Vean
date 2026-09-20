import { Clima, Patron } from '../../enums';
import { hexToRgb, rgbToHsl, rgbToLab } from '../../utils/color-math';

const PATRONES: Patron[] = ['LISO', 'RAYA', 'CUADRO', 'ESTAMPADO'];
const CLIMAS_VALIDOS: Clima[] = ['CALOR', 'LLUVIA', 'FRESCO'];

export class CorregirAtributosDto {
  private constructor(
    public readonly formalidad?: number,
    public readonly climas?: Clima[],
    public readonly patron?: Patron,
    public readonly material?: string | null,
    public readonly colorprimariolab?: number[],
    public readonly colorprimariohsl?: number[],
    public readonly esneutro?: boolean,
  ) {}

  static create(props: { [key: string]: any }): [string?, CorregirAtributosDto?] {
    const { formalidad, climas, patron, material, colorHex } = props;

    if (formalidad !== undefined && (!Number.isInteger(formalidad) || formalidad < 1 || formalidad > 5)) {
      return ['La formalidad debe ser un entero entre 1 y 5', undefined];
    }

    if (climas !== undefined) {
      if (!Array.isArray(climas) || climas.some((c) => !CLIMAS_VALIDOS.includes(c))) {
        return [`Climas invalidos: deben ser ${CLIMAS_VALIDOS.join(', ')}`, undefined];
      }
    }

    if (patron !== undefined && !PATRONES.includes(patron)) {
      return [`Patron invalido: debe ser ${PATRONES.join(', ')}`, undefined];
    }

    let colorprimariolab: number[] | undefined;
    let colorprimariohsl: number[] | undefined;
    let esneutro: boolean | undefined;

    if (colorHex !== undefined) {
      const rgb = hexToRgb(colorHex);
      if (!rgb) return ['El color debe ser un hex valido, ej. #FFFFFF', undefined];
      colorprimariolab = rgbToLab(rgb);
      colorprimariohsl = rgbToHsl(rgb);
      esneutro = colorprimariohsl[1] < 0.15 || colorprimariolab[0] < 20 || colorprimariolab[0] > 85;
    }

    return [
      undefined,
      new CorregirAtributosDto(
        formalidad,
        climas,
        patron,
        material === undefined ? undefined : material,
        colorprimariolab,
        colorprimariohsl,
        esneutro,
      ),
    ];
  }
}
