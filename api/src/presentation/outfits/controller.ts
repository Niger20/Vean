import { Request, Response } from 'express';
import { GenerateOutfitsDto, RegistrarFeedbackDto } from '../../domain/dtos/outfit';
import { OutfitEntity } from '../../domain/entitites';
import { CustomError } from '../../domain/errors';
import { CategoriaRepository, OutfitRepository, PreferenciaRepository, PrendaRepository } from '../../domain/repositories';
import { JobQueue, ObjectStorage } from '../../domain/services';
import {
  EliminarOutfit,
  GenerateOutfits,
  GetOutfitById,
  GetOutfits,
  RegistrarFeedback,
} from '../../domain/use-cases/outfit';
import { handleError } from '../shared';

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
      .catch((err) => handleError(err, res));
  };

  getOutfits = (req: Request, res: Response) => {
    new GetOutfits(this.outfitRepository)
      .execute(req.body.user.id)
      .then((outfits) => Promise.all(outfits.map((o) => this.toResponse(o))))
      .then((result) => res.json({ outfits: result }))
      .catch((err) => handleError(err, res));
  };

  getOutfitsGuardados = (req: Request, res: Response) => {
    this.outfitRepository
      .getGuardados(req.body.user.id)
      .then((outfits) => Promise.all(outfits.map((o) => this.toResponse(o))))
      .then((result) => res.json({ outfits: result }))
      .catch((err) => handleError(err, res));
  };

  getOutfitById = (req: Request, res: Response) => {
    const id = Number(req.params.id);
    if (!id) return res.status(400).json({ error: 'Identificador invalido' });

    new GetOutfitById(this.outfitRepository)
      .execute(id, req.body.user.id)
      .then((outfit) => {
        if (!outfit) throw CustomError.notFound('Outfit no encontrado');
        return this.toResponse(outfit);
      })
      .then((result) => res.json(result))
      .catch((err) => handleError(err, res));
  };

  registrarFeedback = (req: Request, res: Response) => {
    const id = Number(req.params.id);
    if (!id) return res.status(400).json({ error: 'Identificador invalido' });

    const [error, dto] = RegistrarFeedbackDto.create(req.body);
    if (error) return res.status(400).json({ error });

    new RegistrarFeedback(this.outfitRepository, this.preferenciaRepository, this.prendaRepository)
      .execute(id, req.body.user.id, dto!)
      .then(() => res.status(204).end())
      .catch((err) => handleError(err, res));
  };

  eliminarOutfit = (req: Request, res: Response) => {
    const id = Number(req.params.id);
    if (!id) return res.status(400).json({ error: 'Identificador invalido' });

    new EliminarOutfit(this.outfitRepository)
      .execute(id, req.body.user.id)
      .then(() => res.status(204).end())
      .catch((err) => handleError(err, res));
  };
}
