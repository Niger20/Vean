import { Request, Response } from 'express';
import { CategoriaRepository } from '../../domain/repositories/categoria.repository';
import { GetCategorias } from '../../domain/use-cases/categoria/get-categorias';

export class CategoriasController {
  constructor(private readonly categoriaRepository: CategoriaRepository) {}

  getCategorias = (_req: Request, res: Response) => {
    new GetCategorias(this.categoriaRepository)
      .execute()
      .then((categorias) => res.json({ categorias }))
      .catch((err) => res.status(500).json({ error: err.message }));
  };
}
