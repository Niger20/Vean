import { CategoriaDatasource } from '../../domain/datasources';
import { CategoriaEntity } from '../../domain/entitites';
import { CategoriaRepository } from '../../domain/repositories';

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
