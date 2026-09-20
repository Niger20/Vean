import { Request, Response } from 'express';
import { GenerateOutfitsDto } from '../../domain/dtos/outfit/generate-outfits.dto';
import { RegistrarFeedbackDto } from '../../domain/dtos/outfit/registrar-feedback.dto';
import { OutfitEntity } from '../../domain/entitites/outfit.entity';
import { CategoriaRepository } from '../../domain/repositories/categoria.repository';
import { OutfitRepository } from '../../domain/repositories/outfit.repository';
import { PreferenciaRepository } from '../../domain/repositories/preferencia.repository';
import { PrendaRepository } from '../../domain/repositories/prenda.repository';
import { ObjectStorage } from '../../domain/services/object-storage';
import { JobQueue } from '../../domain/services/job-queue';
import { EliminarOutfit } from '../../domain/use-cases/outfit/eliminar-outfit';
import { GenerateOutfits } from '../../domain/use-cases/outfit/generate-outfits';
import { GetOutfits } from '../../domain/use-cases/outfit/get-outfits';
import { GetOutfitById } from '../../domain/use-cases/outfit/get-outfit-by-id';
import { RegistrarFeedback } from '../../domain/use-cases/outfit/registrar-feedback';

export class OutfitsController {
  constructor(
    private readonly outfitRepository: OutfitRepository,
    private readonly prendaRepository: PrendaRepository,
    private readonly categoriaRepository: CategoriaRepository,
    private readonly preferenciaRepository: PreferenciaRepository,
    private readonly objectStorage: ObjectStorage,
    private readonly jobQueue: JobQueue,
  ) {}

  private async toResponse(outfit: OutfitEntity) {
    const prendas = await Promise.all(
      outfit.items.map(async (item) => {
        const prenda = await this.prendaRepository.getByIdInterno(item.prendaid);
        if (!prenda) return null;
        const key = prenda.objectkeycutout ?? prenda.objectkeythumb ?? prenda.objectkeyoriginal;
        const imageUrl = await this.objectStorage.getDownloadUrl(key);
        return { ...prenda, imageUrl, slot: item.slot };
      }),
    );

    const compositeUrl = outfit.objectkeycomposite
      ? await this.objectStorage.getDownloadUrl(outfit.objectkeycomposite)
      : null;

    return { ...outfit, prendas: prendas.filter((p) => p !== null), compositeUrl };
  }

  generateOutfits = (req: Request, res: Response) => {
    const [error, dto] = GenerateOutfitsDto.create({ ...req.body, usuarioid: req.body.user.id });
    if (error) return res.status(400).json({ error });

    new GenerateOutfits(
      this.prendaRepository,
      this.categoriaRepository,
      this.preferenciaRepository,
      this.outfitRepository,
      this.jobQueue,
    )
      .execute(dto!)
      .then((outfits) => Promise.all(outfits.map((o) => this.toResponse(o))))
      .then((result) => res.status(201).json({ outfits: result }))
      .catch((err) => res.status(400).json({ error: err.message }));
  };

  getOutfits = (req: Request, res: Response) => {
    new GetOutfits(this.outfitRepository)
      .execute(req.body.user.id)
      .then((outfits) => Promise.all(outfits.map((o) => this.toResponse(o))))
      .then((result) => res.json({ outfits: result }))
      .catch((err) => res.status(500).json({ error: err.message }));
  };

  getOutfitsGuardados = (req: Request, res: Response) => {
    this.outfitRepository
      .getGuardados(req.body.user.id)
      .then((outfits) => Promise.all(outfits.map((o) => this.toResponse(o))))
      .then((result) => res.json({ outfits: result }))
      .catch((err) => res.status(500).json({ error: err.message }));
  };

  getOutfitById = (req: Request, res: Response) => {
    const id = Number(req.params.id);
    if (!id) return res.status(400).json({ error: 'Identificador invalido' });

    new GetOutfitById(this.outfitRepository)
      .execute(id, req.body.user.id)
      .then((outfit) => this.toResponse(outfit))
      .then((result) => res.json(result))
      .catch((err) => res.status(404).json({ error: err.message }));
  };

  registrarFeedback = (req: Request, res: Response) => {
    const id = Number(req.params.id);
    if (!id) return res.status(400).json({ error: 'Identificador invalido' });

    const [error, dto] = RegistrarFeedbackDto.create(req.body);
    if (error) return res.status(400).json({ error });

    new RegistrarFeedback(this.outfitRepository, this.preferenciaRepository, this.prendaRepository)
      .execute(id, req.body.user.id, dto!)
      .then(() => res.status(204).end())
      .catch((err) => res.status(404).json({ error: err.message }));
  };

  eliminarOutfit = (req: Request, res: Response) => {
    const id = Number(req.params.id);
    if (!id) return res.status(400).json({ error: 'Identificador invalido' });

    new EliminarOutfit(this.outfitRepository)
      .execute(id, req.body.user.id)
      .then(() => res.status(204).end())
      .catch((err) => res.status(404).json({ error: err.message }));
  };
}
