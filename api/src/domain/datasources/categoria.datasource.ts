import { CategoriaEntity } from '../entitites/categoria.entity';

export abstract class CategoriaDatasource {
  abstract getAll(): Promise<CategoriaEntity[]>;
  abstract subcategoriaExists(id: number): Promise<boolean>;
}
