import { CategoriaEntity } from '../entitites';

export abstract class CategoriaRepository {
  abstract getAll(): Promise<CategoriaEntity[]>;
  abstract subcategoriaExists(id: number): Promise<boolean>;
}
