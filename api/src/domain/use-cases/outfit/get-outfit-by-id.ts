import { OutfitEntity } from '../../entitites';
import { OutfitRepository } from '../../repositories';

export interface GetOutfitByIdUseCase {
  execute(id: number, usuarioid: number): Promise<OutfitEntity | null>;
}

export class GetOutfitById implements GetOutfitByIdUseCase {
  constructor(private readonly outfitRepository: OutfitRepository) {}

  execute(id: number, usuarioid: number): Promise<OutfitEntity | null> {
    return this.outfitRepository.getById(id, usuarioid);
  }
}
