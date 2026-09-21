import { v7 as uuidv7 } from 'uuid';
import { CreateUploadIntentDto } from '../../dtos/prenda';
import { CustomError } from '../../errors';
import { CategoriaRepository, PrendaRepository } from '../../repositories';
import { ObjectStorage } from '../../services';

const EXTENSIONES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/heic': 'heic',
};

export interface UploadIntentResult {
  prendaId: number;
  uploadUrl: string;
  objectKey: string;
}

export interface CreateUploadIntentUseCase {
  execute(dto: CreateUploadIntentDto): Promise<UploadIntentResult>;
}

export class CreateUploadIntent implements CreateUploadIntentUseCase {
  constructor(
    private readonly prendaRepository: PrendaRepository,
    private readonly categoriaRepository: CategoriaRepository,
    private readonly objectStorage: ObjectStorage,
  ) {}

  async execute(dto: CreateUploadIntentDto): Promise<UploadIntentResult> {
    const existe = await this.categoriaRepository.subcategoriaExists(dto.subcategoriaid);
    if (!existe) throw CustomError.badRequest('La subcategoria no existe');

    const extension = EXTENSIONES[dto.contentType];
    const garmentId = uuidv7();
    const objectKey = `u/${dto.usuarioid}/garments/${garmentId}/original.${extension}`;

    const prenda = await this.prendaRepository.create({
      usuarioid: dto.usuarioid,
      subcategoriaid: dto.subcategoriaid,
      objectkeyoriginal: objectKey,
    });

    const { url } = await this.objectStorage.getUploadUrl(objectKey, dto.contentType);

    return { prendaId: prenda.id, uploadUrl: url, objectKey };
  }
}
