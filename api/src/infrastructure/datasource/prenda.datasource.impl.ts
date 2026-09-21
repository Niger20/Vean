import { prisma } from '../../data/postgres';
import { CorregirAtributosProps, CrearPrendaProps, MarcarListoProps, PrendaDatasource } from '../../domain/datasources';
import { PrendaEntity } from '../../domain/entitites';
import { Clima, EstadoPrenda, Patron } from '../../domain/enums';
import { CustomError } from '../../domain/errors';

type PrendaRow = Awaited<ReturnType<typeof prisma.prenda.create>>;

export class PrendaDatasourceImpl extends PrendaDatasource {
  async create(props: CrearPrendaProps): Promise<PrendaEntity> {
    const prenda = await prisma.prenda.create({
      data: {
        usuarioid: props.usuarioid,
        subcategoriaid: props.subcategoriaid,
        objectkeyoriginal: props.objectkeyoriginal,
        estado: 'UPLOADING',
      },
    });

    return this.toEntity(prenda);
  }

  async getAll(usuarioid: number): Promise<PrendaEntity[]> {
    const prendas = await prisma.prenda.findMany({
      where: { usuarioid, eliminadaen: null },
      orderBy: { creadaen: 'desc' },
    });

    return prendas.map((p) => this.toEntity(p));
  }

  async getListas(usuarioid: number): Promise<PrendaEntity[]> {
    const prendas = await prisma.prenda.findMany({
      where: { usuarioid, estado: 'READY', archivada: false, eliminadaen: null },
    });

    return prendas.map((p) => this.toEntity(p));
  }

  async getById(id: number, usuarioid: number): Promise<PrendaEntity | null> {
    const prenda = await prisma.prenda.findFirst({ where: { id, usuarioid, eliminadaen: null } });
    return prenda ? this.toEntity(prenda) : null;
  }

  async getByIdInterno(id: number): Promise<PrendaEntity | null> {
    const prenda = await prisma.prenda.findFirst({ where: { id, eliminadaen: null } });
    return prenda ? this.toEntity(prenda) : null;
  }

  async marcarProcesando(id: number): Promise<PrendaEntity> {
    const prenda = await prisma.prenda.update({ where: { id }, data: { estado: 'PROCESSING' } });
    return this.toEntity(prenda);
  }

  async marcarListo(id: number, props: MarcarListoProps): Promise<PrendaEntity> {
    const prenda = await prisma.prenda.update({
      where: { id },
      data: {
        estado: 'READY',
        objectkeycutout: props.objectkeycutout,
        objectkeythumb: props.objectkeythumb,
        calidadrecorte: props.calidadrecorte,
        formalidad: props.formalidad,
        climas: props.climas,
        colorprimariolab: props.colorprimariolab,
        colorprimariohsl: props.colorprimariohsl,
        colorsecundariolab: props.colorsecundariolab ?? [],
        esneutro: props.esneutro,
        patron: props.patron,
        origenatributos: {
          formalidad: 'inferido',
          climas: 'inferido',
          color: 'inferido',
          patron: 'inferido',
        },
      },
    });
    return this.toEntity(prenda);
  }

  async marcarFallo(id: number): Promise<PrendaEntity> {
    const prenda = await prisma.prenda.update({ where: { id }, data: { estado: 'FAILED' } });
    return this.toEntity(prenda);
  }

  async corregirAtributos(id: number, props: CorregirAtributosProps): Promise<PrendaEntity> {
    const existente = await prisma.prenda.findFirst({ where: { id, eliminadaen: null } });
    if (!existente) throw CustomError.notFound('Prenda no encontrada');

    const origenPrevio = (existente.origenatributos as Record<string, string>) ?? {};
    const origenNuevo = { ...origenPrevio };

    if (props.formalidad !== undefined) origenNuevo.formalidad = 'usuario';
    if (props.climas !== undefined) origenNuevo.climas = 'usuario';
    if (props.patron !== undefined) origenNuevo.patron = 'usuario';
    if (props.material !== undefined) origenNuevo.material = 'usuario';
    if (props.colorprimariolab !== undefined) origenNuevo.color = 'usuario';

    const prenda = await prisma.prenda.update({
      where: { id },
      data: {
        ...(props.formalidad !== undefined && { formalidad: props.formalidad }),
        ...(props.climas !== undefined && { climas: props.climas }),
        ...(props.patron !== undefined && { patron: props.patron }),
        ...(props.material !== undefined && { material: props.material }),
        ...(props.colorprimariolab !== undefined && { colorprimariolab: props.colorprimariolab }),
        ...(props.colorprimariohsl !== undefined && { colorprimariohsl: props.colorprimariohsl }),
        ...(props.esneutro !== undefined && { esneutro: props.esneutro }),
        origenatributos: origenNuevo,
      },
    });
    return this.toEntity(prenda);
  }

  async eliminar(id: number, usuarioid: number): Promise<PrendaEntity> {
    const existente = await prisma.prenda.findFirst({ where: { id, usuarioid, eliminadaen: null } });
    if (!existente) throw CustomError.notFound('Prenda no encontrada');

    const prenda = await prisma.prenda.update({ where: { id }, data: { eliminadaen: new Date() } });
    return this.toEntity(prenda);
  }

  private toEntity(p: PrendaRow): PrendaEntity {
    return new PrendaEntity(
      p.id,
      p.usuarioid,
      p.subcategoriaid,
      p.estado as EstadoPrenda,
      p.objectkeyoriginal,
      p.objectkeycutout,
      p.objectkeythumb,
      p.colorprimariolab,
      p.colorprimariohsl,
      p.colorsecundariolab,
      p.esneutro,
      p.patron as Patron | null,
      p.formalidad,
      p.climas as Clima[],
      p.material,
      p.calidadrecorte,
      p.vecesusada,
      p.archivada,
      p.creadaen,
      p.origenatributos as Record<string, string> | null,
      p.ultimouso,
    );
  }
}
