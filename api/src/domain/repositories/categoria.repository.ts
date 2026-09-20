import { CategoriaEntity } from '../entitites/categoria.entity';

export abstract class CategoriaRepository {
  abstract getAll(): Promise<CategoriaEntity[]>;
  abstract subcategoriaExists(id: number): Promise<boolean>;
}
