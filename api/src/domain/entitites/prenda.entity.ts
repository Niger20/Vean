import { Clima, EstadoPrenda, Patron } from '../enums';

export class PrendaEntity {
  constructor(
    public readonly id: number,
    public readonly usuarioid: number,
    public readonly subcategoriaid: number,
    public readonly estado: EstadoPrenda,
    public readonly objectkeyoriginal: string,
    public readonly objectkeycutout: string | null,
    public readonly objectkeythumb: string | null,
    public readonly colorprimariolab: number[],
    public readonly colorprimariohsl: number[],
    public readonly colorsecundariolab: number[],
    public readonly esneutro: boolean | null,
    public readonly patron: Patron | null,
    public readonly formalidad: number | null,
    public readonly climas: Clima[],
    public readonly material: string | null,
    public readonly calidadrecorte: number | null,
    public readonly vecesusada: number,
    public readonly archivada: boolean,
    public readonly creadaen: Date,
    public readonly origenatributos: Record<string, string> | null,
    public readonly ultimouso: Date | null,
  ) {}

  get isLista() {
    return this.estado === 'READY';
  }

  get isRecorteConfiable() {
    return (this.calidadrecorte ?? 0) >= 0.6;
  }

  get isCromatica() {
    return this.esneutro === false;
  }
}
