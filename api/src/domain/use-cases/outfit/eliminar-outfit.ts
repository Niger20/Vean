import { OutfitRepository } from '../../repositories';

export interface EliminarOutfitUseCase {
  execute(id: number, usuarioid: number): Promise<void>;
}

export class EliminarOutfit implements EliminarOutfitUseCase {
  constructor(private readonly outfitRepository: OutfitRepository) {}

  execute(id: number, usuarioid: number): Promise<void> {
    return this.outfitRepository.eliminar(id, usuarioid);
  }
}
