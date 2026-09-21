import { OutfitEntity } from '../../entitites';
import { OutfitRepository } from '../../repositories';

export interface GetOutfitsUseCase {
  execute(usuarioid: number): Promise<OutfitEntity[]>;
}

export class GetOutfits implements GetOutfitsUseCase {
  constructor(private readonly outfitRepository: OutfitRepository) {}

  execute(usuarioid: number): Promise<OutfitEntity[]> {
    return this.outfitRepository.getAll(usuarioid);
  }
}
