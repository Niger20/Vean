import { OutfitEntity } from '../../entitites/outfit.entity';
import { OutfitRepository } from '../../repositories/outfit.repository';

export interface GetOutfitByIdUseCase {
  execute(id: number, usuarioid: number): Promise<OutfitEntity>;
}

export class GetOutfitById implements GetOutfitByIdUseCase {
  constructor(private readonly outfitRepository: OutfitRepository) {}

  async execute(id: number, usuarioid: number): Promise<OutfitEntity> {
    const outfit = await this.outfitRepository.getById(id, usuarioid);
    if (!outfit) throw new Error('Outfit no encontrado');
    return outfit;
  }
}
