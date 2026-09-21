import { PrendaEntity } from '../../entitites';
import { PrendaRepository } from '../../repositories';

export interface GetPrendasUseCase {
  execute(usuarioid: number): Promise<PrendaEntity[]>;
}

export class GetPrendas implements GetPrendasUseCase {
  constructor(private readonly prendaRepository: PrendaRepository) {}

  execute(usuarioid: number): Promise<PrendaEntity[]> {
    return this.prendaRepository.getAll(usuarioid);
  }
}
