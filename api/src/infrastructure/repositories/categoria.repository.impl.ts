import { CategoriaDatasource } from '../../domain/datasources/categoria.datasource';
import { CategoriaEntity } from '../../domain/entitites/categoria.entity';
import { CategoriaRepository } from '../../domain/repositories/categoria.repository';

export class CategoriaRepositoryImpl extends CategoriaRepository {
  constructor(private readonly datasource: CategoriaDatasource) {
    super();
  }

  getAll(): Promise<CategoriaEntity[]> {
    return this.datasource.getAll();
  }

  subcategoriaExists(id: number): Promise<boolean> {
    return this.datasource.subcategoriaExists(id);
  }
}
