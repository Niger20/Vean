import { CategoriaEntity } from '../entitites';

export abstract class CategoriaDatasource {
  abstract getAll(): Promise<CategoriaEntity[]>;
  abstract subcategoriaExists(id: number): Promise<boolean>;
}
