import { OutfitEntity } from '../../entitites/outfit.entity';
import { OutfitRepository } from '../../repositories/outfit.repository';

export interface GetOutfitsUseCase {
  execute(usuarioid: number): Promise<OutfitEntity[]>;
}

export class GetOutfits implements GetOutfitsUseCase {
  constructor(private readonly outfitRepository: OutfitRepository) {}

  execute(usuarioid: number): Promise<OutfitEntity[]> {
    return this.outfitRepository.getAll(usuarioid);
  }
}
