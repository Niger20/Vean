import { Request, Response } from 'express';
import { CategoriaRepository } from '../../domain/repositories';
import { GetCategorias } from '../../domain/use-cases/categoria/get-categorias';
import { handleError } from '../shared';

export class CategoriasController {
  constructor(private readonly categoriaRepository: CategoriaRepository) {}

  getCategorias = (_req: Request, res: Response) => {
    new GetCategorias(this.categoriaRepository)
      .execute()
      .then((categorias) => res.json({ categorias }))
      .catch((err) => handleError(err, res));
  };
}
