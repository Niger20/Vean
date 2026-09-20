import { prisma } from '../../data/postgres';
import { CrearOutfitProps, OutfitDatasource } from '../../domain/datasources/outfit.datasource';
import { OutfitEntity } from '../../domain/entitites/outfit.entity';
import { Pesos } from '../../domain/entitites/preferencia.entity';
import { Clima, Ocasion, SenalFeedback } from '../../domain/enums';

type OutfitRow = Awaited<ReturnType<typeof prisma.outfit.findFirstOrThrow>> & {
  items: { prendaid: number; slot: string }[];
};

export class OutfitDatasourceImpl extends OutfitDatasource {
  async create(props: CrearOutfitProps): Promise<OutfitEntity> {
    const outfit = await prisma.outfit.create({
      data: {
        usuarioid: props.usuarioid,
        ocasion: props.ocasion,
        clima: props.clima,
        puntaje: props.puntaje,
        desglose: props.desglose,
        items: { create: props.items.map((i) => ({ prendaid: i.prendaid, slot: i.slot })) },
      },
      include: { items: true },
    });

    return this.toEntity(outfit);
  }

  async getAll(usuarioid: number): Promise<OutfitEntity[]> {
    const outfits = await prisma.outfit.findMany({
      where: { usuarioid },
      include: { items: true },
      orderBy: { creadoen: 'desc' },
    });

    return outfits.map((o) => this.toEntity(o));
  }

  async getGuardados(usuarioid: number): Promise<OutfitEntity[]> {
    const outfits = await prisma.outfit.findMany({
      where: { usuarioid, feedback: { some: { senal: 'GUARDADO' } } },
      include: { items: true },
      orderBy: { creadoen: 'desc' },
    });

    return outfits.map((o) => this.toEntity(o));
  }

  async getById(id: number, usuarioid: number): Promise<OutfitEntity | null> {
    const outfit = await prisma.outfit.findFirst({ where: { id, usuarioid }, include: { items: true } });
    return outfit ? this.toEntity(outfit) : null;
  }

  async getByIdInterno(id: number): Promise<OutfitEntity | null> {
    const outfit = await prisma.outfit.findFirst({ where: { id }, include: { items: true } });
    return outfit ? this.toEntity(outfit) : null;
  }

  async marcarComposite(id: number, objectkeycomposite: string): Promise<void> {
    await prisma.outfit.update({ where: { id }, data: { objectkeycomposite } });
  }

  async registrarFeedback(outfitid: number, usuarioid: number, senal: SenalFeedback): Promise<void> {
    const outfit = await prisma.outfit.findFirst({ where: { id: outfitid, usuarioid }, include: { items: true } });
    if (!outfit) throw new Error('Outfit no encontrado');

    await prisma.$transaction([
      prisma.outfitFeedback.create({ data: { usuarioid, outfitid, senal } }),
      ...(senal === 'USADO'
        ? [
            prisma.prenda.updateMany({
              where: { id: { in: outfit.items.map((i) => i.prendaid) } },
              data: { vecesusada: { increment: 1 }, ultimouso: new Date() },
            }),
          ]
        : []),
    ]);
  }

  async contarFeedbackHoy(usuarioid: number): Promise<number> {
    const inicioDelDia = new Date();
    inicioDelDia.setHours(0, 0, 0, 0);

    return prisma.outfitFeedback.count({ where: { usuarioid, creadoen: { gte: inicioDelDia } } });
  }

  async eliminar(id: number, usuarioid: number): Promise<void> {
    const outfit = await prisma.outfit.findFirst({ where: { id, usuarioid } });
    if (!outfit) throw new Error('Outfit no encontrado');

    // No se borra el composite de R2: la clave es un hash de las prendas y
    // puede estar compartida con otro outfit que reuse la misma combinacion.
    await prisma.$transaction([
      prisma.outfitFeedback.deleteMany({ where: { outfitid: id } }),
      prisma.outfitItem.deleteMany({ where: { outfitid: id } }),
      prisma.outfit.delete({ where: { id } }),
    ]);
  }

  private toEntity(o: OutfitRow): OutfitEntity {
    return new OutfitEntity(
      o.id,
      o.usuarioid,
      o.ocasion as Ocasion,
      o.clima as Clima,
      o.puntaje,
      o.desglose as Pesos,
      o.items.map((i) => ({ prendaid: i.prendaid, slot: i.slot })),
      o.objectkeycomposite,
      o.creadoen,
    );
  }
}
