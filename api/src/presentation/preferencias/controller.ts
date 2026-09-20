import { Request, Response } from 'express';
import { ActualizarPesosDto } from '../../domain/dtos/preferencia/actualizar-pesos.dto';
import { ElegirOnboardingDto } from '../../domain/dtos/preferencia/elegir-onboarding.dto';
import { EstablecerPerfilDto } from '../../domain/dtos/preferencia/establecer-perfil.dto';
import { VetoParDto } from '../../domain/dtos/preferencia/veto-par.dto';
import { VetoPar } from '../../domain/entitites/preferencia.entity';
import { CategoriaRepository } from '../../domain/repositories/categoria.repository';
import { PreferenciaRepository } from '../../domain/repositories/preferencia.repository';
import { PrendaRepository } from '../../domain/repositories/prenda.repository';
import { ObjectStorage } from '../../domain/services/object-storage';
import { ActualizarPesosManual } from '../../domain/use-cases/preferencia/actualizar-pesos-manual';
import { AgregarVetoPar } from '../../domain/use-cases/preferencia/agregar-veto-par';
import { EstablecerPerfil } from '../../domain/use-cases/preferencia/establecer-perfil';
import { GenerarParOnboarding, OpcionOnboarding } from '../../domain/use-cases/preferencia/generar-par-onboarding';
import { GetPreferencia } from '../../domain/use-cases/preferencia/get-preferencia';
import { QuitarVetoPar } from '../../domain/use-cases/preferencia/quitar-veto-par';
import { RegistrarEleccionOnboarding } from '../../domain/use-cases/preferencia/registrar-eleccion-onboarding';
import { ReiniciarPesos } from '../../domain/use-cases/preferencia/reiniciar-pesos';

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
      .catch((err) => res.status(500).json({ error: err.message }));
  };

  establecerPerfil = (req: Request, res: Response) => {
    const [error, dto] = EstablecerPerfilDto.create(req.body);
    if (error) return res.status(400).json({ error });

    new EstablecerPerfil(this.preferenciaRepository)
      .execute(req.body.user.id, dto!)
      .then((preferencia) => res.json(preferencia))
      .catch((err) => res.status(400).json({ error: err.message }));
  };

  actualizarPesos = (req: Request, res: Response) => {
    const [error, dto] = ActualizarPesosDto.create(req.body);
    if (error) return res.status(400).json({ error });

    new ActualizarPesosManual(this.preferenciaRepository)
      .execute(req.body.user.id, dto!)
      .then((preferencia) => res.json(preferencia))
      .catch((err) => res.status(400).json({ error: err.message }));
  };

  reiniciar = (req: Request, res: Response) => {
    new ReiniciarPesos(this.preferenciaRepository)
      .execute(req.body.user.id)
      .then((preferencia) => res.json(preferencia))
      .catch((err) => res.status(400).json({ error: err.message }));
  };

  generarParOnboarding = (req: Request, res: Response) => {
    const excluidos =
      typeof req.query.excluir === 'string' && req.query.excluir.length > 0 ? req.query.excluir.split(',') : [];

    new GenerarParOnboarding(this.prendaRepository, this.categoriaRepository, this.preferenciaRepository)
      .execute(req.body.user.id, excluidos)
      .then(async (par) => ({ a: await this.hidratarOpcion(par.a), b: await this.hidratarOpcion(par.b) }))
      .then((result) => res.json(result))
      .catch((err) => res.status(400).json({ error: err.message }));
  };

  registrarEleccionOnboarding = (req: Request, res: Response) => {
    const [error, dto] = ElegirOnboardingDto.create(req.body);
    if (error) return res.status(400).json({ error });

    new RegistrarEleccionOnboarding(this.preferenciaRepository)
      .execute(req.body.user.id, dto!)
      .then((preferencia) => res.json(preferencia))
      .catch((err) => res.status(400).json({ error: err.message }));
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
      .catch((err) => res.status(400).json({ error: err.message }));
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
      .catch((err) => res.status(400).json({ error: err.message }));
  };
}
