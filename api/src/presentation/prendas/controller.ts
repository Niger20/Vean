import { Request, Response } from 'express';
import { ConfirmPrendaDto, CorregirAtributosDto, CreateUploadIntentDto } from '../../domain/dtos/prenda';
import { PrendaEntity } from '../../domain/entitites';
import { CategoriaRepository, PrendaRepository } from '../../domain/repositories';
import { JobQueue, ObjectStorage } from '../../domain/services';
import {
  ConfirmPrendaUpload,
  CorregirAtributosPrenda,
  CreateUploadIntent,
  EliminarPrenda,
  GetPrendas,
} from '../../domain/use-cases/prenda';
import { handleError } from '../shared';

export class PrendasController {
  constructor(
    private readonly prendaRepository: PrendaRepository,
    private readonly categoriaRepository: CategoriaRepository,
    private readonly objectStorage: ObjectStorage,
    private readonly jobQueue: JobQueue,
  ) {}

  private async toResponse(prenda: PrendaEntity) {
    const key = prenda.objectkeycutout ?? prenda.objectkeythumb ?? prenda.objectkeyoriginal;
    const imageUrl = await this.objectStorage.getDownloadUrl(key);
    return { ...prenda, imageUrl };
  }

  createUploadIntent = (req: Request, res: Response) => {
    const [error, dto] = CreateUploadIntentDto.create({ ...req.body, usuarioid: req.body.user.id });
    if (error) return res.status(400).json({ error });

    new CreateUploadIntent(this.prendaRepository, this.categoriaRepository, this.objectStorage)
      .execute(dto!)
      .then((result) => res.status(201).json(result))
      .catch((err) => handleError(err, res));
  };

  confirmUpload = (req: Request, res: Response) => {
    const [error, dto] = ConfirmPrendaDto.create({ ...req.body, usuarioid: req.body.user.id });
    if (error) return res.status(400).json({ error });

    new ConfirmPrendaUpload(this.prendaRepository, this.jobQueue)
      .execute(dto!)
      .then((prenda) => this.toResponse(prenda))
      .then((result) => res.json(result))
      .catch((err) => handleError(err, res));
  };

  getPrendas = (req: Request, res: Response) => {
    new GetPrendas(this.prendaRepository)
      .execute(req.body.user.id)
      .then((prendas) => Promise.all(prendas.map((p) => this.toResponse(p))))
      .then((result) => res.json({ prendas: result }))
      .catch((err) => handleError(err, res));
  };

  eliminarPrenda = (req: Request, res: Response) => {
    const id = Number(req.params.id);
    if (!id) return res.status(400).json({ error: 'Identificador invalido' });

    new EliminarPrenda(this.prendaRepository, this.objectStorage)
      .execute(id, req.body.user.id)
      .then(() => res.status(204).end())
      .catch((err) => handleError(err, res));
  };

  corregirAtributos = (req: Request, res: Response) => {
    const id = Number(req.params.id);
    if (!id) return res.status(400).json({ error: 'Identificador invalido' });

    const [error, dto] = CorregirAtributosDto.create(req.body);
    if (error) return res.status(400).json({ error });

    new CorregirAtributosPrenda(this.prendaRepository)
      .execute(id, req.body.user.id, dto!)
      .then((prenda) => this.toResponse(prenda))
      .then((result) => res.json(result))
      .catch((err) => handleError(err, res));
  };
}
