import { CorregirAtributosDto } from '../../dtos/prenda/corregir-atributos.dto';
import { PrendaEntity } from '../../entitites/prenda.entity';
import { PrendaRepository } from '../../repositories/prenda.repository';

export interface CorregirAtributosPrendaUseCase {
  execute(id: number, usuarioid: number, dto: CorregirAtributosDto): Promise<PrendaEntity>;
}

export class CorregirAtributosPrenda implements CorregirAtributosPrendaUseCase {
  constructor(private readonly prendaRepository: PrendaRepository) {}

  async execute(id: number, usuarioid: number, dto: CorregirAtributosDto): Promise<PrendaEntity> {
    const prenda = await this.prendaRepository.getById(id, usuarioid);
    if (!prenda) throw new Error('Prenda no encontrada');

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
