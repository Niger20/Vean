import { CategoriaEntity } from '../../entitites/categoria.entity';
import { CategoriaRepository } from '../../repositories/categoria.repository';

export interface GetCategoriasUseCase {
  execute(): Promise<CategoriaEntity[]>;
}

export class GetCategorias implements GetCategoriasUseCase {
  constructor(private readonly categoriaRepository: CategoriaRepository) {}

  execute(): Promise<CategoriaEntity[]> {
    return this.categoriaRepository.getAll();
  }
}
