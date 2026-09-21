import { Request, Response } from 'express';
import {
  ActualizarPesosDto,
  ElegirOnboardingDto,
  EstablecerPerfilDto,
  VetoParDto,
} from '../../domain/dtos/preferencia';
import { VetoPar } from '../../domain/entitites';
import { CategoriaRepository, PreferenciaRepository, PrendaRepository } from '../../domain/repositories';
import { ObjectStorage } from '../../domain/services';
import {
  ActualizarPesosManual,
  AgregarVetoPar,
  EstablecerPerfil,
  GenerarParOnboarding,
  GetPreferencia,
  OpcionOnboarding,
  QuitarVetoPar,
  RegistrarEleccionOnboarding,
  ReiniciarPesos,
} from '../../domain/use-cases/preferencia';
import { handleError } from '../shared';

export class PreferenciasController {
  constructor(
    private readonly preferenciaRepository: PreferenciaRepository,
    private readonly prendaRepository: PrendaRepository,
    private readonly categoriaRepository: CategoriaRepository,
    private readonly objectStorage: ObjectStorage,
  ) {}

  private async hidratarOpcion(opcion: OpcionOnboarding) {
    const prendas = await Promise.all(
      opcion.prendas.map(async ({ prenda, slot }) => {
        const key = prenda.objectkeycutout ?? prenda.objectkeythumb ?? prenda.objectkeyoriginal;
        const imageUrl = await this.objectStorage.getDownloadUrl(key);
        return { ...prenda, imageUrl, slot };
      }),
    );
    return { prendas, desglose: opcion.desglose, puntaje: opcion.puntaje };
  }

  private async hidratarPrendaDeVeto(id: number) {
    const prenda = await this.prendaRepository.getByIdInterno(id);
    if (!prenda) return null;
    const key = prenda.objectkeycutout ?? prenda.objectkeythumb ?? prenda.objectkeyoriginal;
    const imageUrl = await this.objectStorage.getDownloadUrl(key);
    return { id: prenda.id, imageUrl };
  }

  private async hidratarVetos(pares: VetoPar[]) {
    return Promise.all(
      pares.map(async (par) => ({
        prendaIdA: par.prendaIdA,
        prendaIdB: par.prendaIdB,
        a: await this.hidratarPrendaDeVeto(par.prendaIdA),
        b: await this.hidratarPrendaDeVeto(par.prendaIdB),
      })),
    );
  }

  getPreferencia = (req: Request, res: Response) => {
    new GetPreferencia(this.preferenciaRepository)
      .execute(req.body.user.id)
      .then(async (preferencia) => ({
        ...preferencia,
        paresvetadosDetalle: await this.hidratarVetos(preferencia.paresvetados),
      }))
      .then((result) => res.json(result))
      .catch((err) => handleError(err, res));
  };

  establecerPerfil = (req: Request, res: Response) => {
    const [error, dto] = EstablecerPerfilDto.create(req.body);
    if (error) return res.status(400).json({ error });

    new EstablecerPerfil(this.preferenciaRepository)
      .execute(req.body.user.id, dto!)
      .then((preferencia) => res.json(preferencia))
      .catch((err) => handleError(err, res));
  };

  actualizarPesos = (req: Request, res: Response) => {
    const [error, dto] = ActualizarPesosDto.create(req.body);
    if (error) return res.status(400).json({ error });

    new ActualizarPesosManual(this.preferenciaRepository)
      .execute(req.body.user.id, dto!)
      .then((preferencia) => res.json(preferencia))
      .catch((err) => handleError(err, res));
  };

  reiniciar = (req: Request, res: Response) => {
    new ReiniciarPesos(this.preferenciaRepository)
      .execute(req.body.user.id)
      .then((preferencia) => res.json(preferencia))
      .catch((err) => handleError(err, res));
  };

  generarParOnboarding = (req: Request, res: Response) => {
    const excluidos =
      typeof req.query.excluir === 'string' && req.query.excluir.length > 0 ? req.query.excluir.split(',') : [];

    new GenerarParOnboarding(this.prendaRepository, this.categoriaRepository, this.preferenciaRepository)
      .execute(req.body.user.id, excluidos)
      .then(async (par) => ({ a: await this.hidratarOpcion(par.a), b: await this.hidratarOpcion(par.b) }))
      .then((result) => res.json(result))
      .catch((err) => handleError(err, res));
  };

  registrarEleccionOnboarding = (req: Request, res: Response) => {
    const [error, dto] = ElegirOnboardingDto.create(req.body);
    if (error) return res.status(400).json({ error });

    new RegistrarEleccionOnboarding(this.preferenciaRepository)
      .execute(req.body.user.id, dto!)
      .then((preferencia) => res.json(preferencia))
      .catch((err) => handleError(err, res));
  };

  agregarVeto = (req: Request, res: Response) => {
    const [error, dto] = VetoParDto.create(req.body);
    if (error) return res.status(400).json({ error });

    new AgregarVetoPar(this.preferenciaRepository)
      .execute(req.body.user.id, dto!)
      .then(async (preferencia) => ({
        ...preferencia,
        paresvetadosDetalle: await this.hidratarVetos(preferencia.paresvetados),
      }))
      .then((result) => res.json(result))
      .catch((err) => handleError(err, res));
  };

  quitarVeto = (req: Request, res: Response) => {
    const [error, dto] = VetoParDto.create(req.body);
    if (error) return res.status(400).json({ error });

    new QuitarVetoPar(this.preferenciaRepository)
      .execute(req.body.user.id, dto!)
      .then(async (preferencia) => ({
        ...preferencia,
        paresvetadosDetalle: await this.hidratarVetos(preferencia.paresvetados),
      }))
      .then((result) => res.json(result))
      .catch((err) => handleError(err, res));
  };
}
