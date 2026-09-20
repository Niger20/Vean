import { prisma } from '../../data/postgres';
import { CategoriaDatasource } from '../../domain/datasources/categoria.datasource';
import { CategoriaEntity, SubcategoriaEntity } from '../../domain/entitites/categoria.entity';
import { Clima } from '../../domain/enums';

export class CategoriaDatasourceImpl extends CategoriaDatasource {
  async getAll(): Promise<CategoriaEntity[]> {
    const categorias = await prisma.categoria.findMany({
      include: { subcategorias: true },
      orderBy: { capa: 'asc' },
    });

    return categorias.map(
      (c) =>
        new CategoriaEntity(
          c.id,
          c.slug,
          c.capa,
          c.obligatoria,
          c.subcategorias.map(
            (s) => new SubcategoriaEntity(s.id, s.categoriaid, s.slug, s.formalidaddefecto, s.climasdefecto as Clima[]),
          ),
        ),
    );
  }

  async subcategoriaExists(id: number): Promise<boolean> {
    const subcategoria = await prisma.subcategoria.findUnique({ where: { id } });
    return !!subcategoria;
  }
}
