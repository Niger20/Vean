import { PrendaRepository } from '../../repositories/prenda.repository';
import { ObjectStorage } from '../../services/object-storage';

export interface EliminarPrendaUseCase {
  execute(id: number, usuarioid: number): Promise<void>;
}

export class EliminarPrenda implements EliminarPrendaUseCase {
  constructor(
    private readonly prendaRepository: PrendaRepository,
    private readonly objectStorage: ObjectStorage,
  ) {}

  async execute(id: number, usuarioid: number): Promise<void> {
    const prenda = await this.prendaRepository.eliminar(id, usuarioid);

    const claves = [prenda.objectkeyoriginal, prenda.objectkeycutout, prenda.objectkeythumb].filter(
      (k): k is string => !!k,
    );

    await Promise.all(
      claves.map((key) => this.objectStorage.delete(key).catch(() => undefined)),
    );
  }
}
