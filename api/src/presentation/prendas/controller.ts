import { Request, Response } from 'express';
import { CreateUploadIntentDto } from '../../domain/dtos/prenda/create-upload-intent.dto';
import { ConfirmPrendaDto } from '../../domain/dtos/prenda/confirm-prenda.dto';
import { CorregirAtributosDto } from '../../domain/dtos/prenda/corregir-atributos.dto';
import { PrendaEntity } from '../../domain/entitites/prenda.entity';
import { PrendaRepository } from '../../domain/repositories/prenda.repository';
import { CategoriaRepository } from '../../domain/repositories/categoria.repository';
import { ObjectStorage } from '../../domain/services/object-storage';
import { JobQueue } from '../../domain/services/job-queue';
import { CreateUploadIntent } from '../../domain/use-cases/prenda/create-upload-intent';
import { ConfirmPrendaUpload } from '../../domain/use-cases/prenda/confirm-prenda-upload';
import { GetPrendas } from '../../domain/use-cases/prenda/get-prendas';
import { EliminarPrenda } from '../../domain/use-cases/prenda/eliminar-prenda';
import { CorregirAtributosPrenda } from '../../domain/use-cases/prenda/corregir-atributos-prenda';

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
      .catch((err) => res.status(400).json({ error: err.message }));
  };

  confirmUpload = (req: Request, res: Response) => {
    const [error, dto] = ConfirmPrendaDto.create({ ...req.body, usuarioid: req.body.user.id });
    if (error) return res.status(400).json({ error });

    new ConfirmPrendaUpload(this.prendaRepository, this.jobQueue)
      .execute(dto!)
      .then((prenda) => this.toResponse(prenda))
      .then((result) => res.json(result))
      .catch((err) => res.status(400).json({ error: err.message }));
  };

  getPrendas = (req: Request, res: Response) => {
    new GetPrendas(this.prendaRepository)
      .execute(req.body.user.id)
      .then((prendas) => Promise.all(prendas.map((p) => this.toResponse(p))))
      .then((result) => res.json({ prendas: result }))
      .catch((err) => res.status(500).json({ error: err.message }));
  };

  eliminarPrenda = (req: Request, res: Response) => {
    const id = Number(req.params.id);
    if (!id) return res.status(400).json({ error: 'Identificador invalido' });

    new EliminarPrenda(this.prendaRepository, this.objectStorage)
      .execute(id, req.body.user.id)
      .then(() => res.status(204).end())
      .catch((err) => res.status(404).json({ error: err.message }));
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
      .catch((err) => res.status(404).json({ error: err.message }));
  };
}
