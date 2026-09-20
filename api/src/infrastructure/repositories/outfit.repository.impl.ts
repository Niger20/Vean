import { CrearOutfitProps, OutfitDatasource } from '../../domain/datasources/outfit.datasource';
import { OutfitEntity } from '../../domain/entitites/outfit.entity';
import { SenalFeedback } from '../../domain/enums';
import { OutfitRepository } from '../../domain/repositories/outfit.repository';

export class OutfitRepositoryImpl extends OutfitRepository {
  constructor(private readonly datasource: OutfitDatasource) {
    super();
  }

  create(props: CrearOutfitProps): Promise<OutfitEntity> {
    return this.datasource.create(props);
  }

  getAll(usuarioid: number): Promise<OutfitEntity[]> {
    return this.datasource.getAll(usuarioid);
  }

  getGuardados(usuarioid: number): Promise<OutfitEntity[]> {
    return this.datasource.getGuardados(usuarioid);
  }

  getById(id: number, usuarioid: number): Promise<OutfitEntity | null> {
    return this.datasource.getById(id, usuarioid);
  }

  getByIdInterno(id: number): Promise<OutfitEntity | null> {
    return this.datasource.getByIdInterno(id);
  }

  registrarFeedback(outfitid: number, usuarioid: number, senal: SenalFeedback): Promise<void> {
    return this.datasource.registrarFeedback(outfitid, usuarioid, senal);
  }

  contarFeedbackHoy(usuarioid: number): Promise<number> {
    return this.datasource.contarFeedbackHoy(usuarioid);
  }

  eliminar(id: number, usuarioid: number): Promise<void> {
    return this.datasource.eliminar(id, usuarioid);
  }

  marcarComposite(id: number, objectkeycomposite: string): Promise<void> {
    return this.datasource.marcarComposite(id, objectkeycomposite);
  }
}
