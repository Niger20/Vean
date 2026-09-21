import { CorregirAtributosDto } from '../../dtos/prenda';
import { PrendaEntity } from '../../entitites';
import { CustomError } from '../../errors';
import { PrendaRepository } from '../../repositories';

export interface CorregirAtributosPrendaUseCase {
  execute(id: number, usuarioid: number, dto: CorregirAtributosDto): Promise<PrendaEntity>;
}

export class CorregirAtributosPrenda implements CorregirAtributosPrendaUseCase {
  constructor(private readonly prendaRepository: PrendaRepository) {}

  async execute(id: number, usuarioid: number, dto: CorregirAtributosDto): Promise<PrendaEntity> {
    const prenda = await this.prendaRepository.getById(id, usuarioid);
    if (!prenda) throw CustomError.notFound('Prenda no encontrada');

    return this.prendaRepository.corregirAtributos(id, {
      formalidad: dto.formalidad,
      climas: dto.climas,
      patron: dto.patron,
      material: dto.material,
      colorprimariolab: dto.colorprimariolab,
      colorprimariohsl: dto.colorprimariohsl,
      esneutro: dto.esneutro,
    });
  }
}
