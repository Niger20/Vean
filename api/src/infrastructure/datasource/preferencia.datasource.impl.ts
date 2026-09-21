import { prisma } from '../../data/postgres';
import { PreferenciaDatasource } from '../../domain/datasources';
import { ColorVetado, Pesos, PreferenciaEntity, VetoPar } from '../../domain/entitites';
import { PerfilEstilo } from '../../domain/enums';
import { PESOS_DEFECTO } from '../../domain/use-cases/preferencia';

type PreferenciaRow = Awaited<ReturnType<typeof prisma.preferencia.create>>;

export class PreferenciaDatasourceImpl extends PreferenciaDatasource {
  async getOrCrear(usuarioid: number): Promise<PreferenciaEntity> {
    const existente = await prisma.preferencia.findUnique({ where: { usuarioid } });
    if (existente) return this.toEntity(existente);

    const creada = await prisma.preferencia.create({
      data: {
        usuarioid,
        pesos: PESOS_DEFECTO,
        coloresvetados: [],
        paresvetados: [],
        perfilestilo: [],
      },
    });

    return this.toEntity(creada);
  }

  async actualizarPesos(usuarioid: number, pesos: Pesos): Promise<PreferenciaEntity> {
    const actualizada = await prisma.preferencia.update({ where: { usuarioid }, data: { pesos } });
    return this.toEntity(actualizada);
  }

  async establecerPerfil(usuarioid: number, perfiles: PerfilEstilo[], pesos: Pesos): Promise<PreferenciaEntity> {
    const actualizada = await prisma.preferencia.update({
      where: { usuarioid },
      data: { perfilestilo: perfiles, pesos },
    });
    return this.toEntity(actualizada);
  }

  async actualizarColoresVetados(usuarioid: number, coloresvetados: ColorVetado[]): Promise<PreferenciaEntity> {
    const actualizada = await prisma.preferencia.update({
      where: { usuarioid },
      data: { coloresvetados: coloresvetados as unknown as object[] },
    });
    return this.toEntity(actualizada);
  }

  async actualizarParesVetados(usuarioid: number, paresvetados: VetoPar[]): Promise<PreferenciaEntity> {
    const actualizada = await prisma.preferencia.update({
      where: { usuarioid },
      data: { paresvetados: paresvetados as unknown as object[] },
    });
    return this.toEntity(actualizada);
  }

  private toEntity(p: PreferenciaRow): PreferenciaEntity {
    return new PreferenciaEntity(
      p.usuarioid,
      p.pesos as Pesos,
      p.coloresvetados as unknown as ColorVetado[],
      p.paresvetados as unknown as VetoPar[],
      p.perfilestilo as PerfilEstilo[],
    );
  }
}
