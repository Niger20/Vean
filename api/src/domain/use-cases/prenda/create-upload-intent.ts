import { v7 as uuidv7 } from 'uuid';
import { CreateUploadIntentDto } from '../../dtos/prenda/create-upload-intent.dto';
import { PrendaRepository } from '../../repositories/prenda.repository';
import { CategoriaRepository } from '../../repositories/categoria.repository';
import { ObjectStorage } from '../../services/object-storage';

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
    if (!existe) throw new Error('La subcategoria no existe');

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
