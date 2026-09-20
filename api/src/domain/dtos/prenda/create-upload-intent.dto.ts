const TIPOS_ACEPTADOS = ['image/jpeg', 'image/png', 'image/webp', 'image/heic'];

export class CreateUploadIntentDto {
  private constructor(
    public readonly usuarioid: number,
    public readonly subcategoriaid: number,
    public readonly contentType: string,
  ) {}

  static create(props: { [key: string]: any }): [string?, CreateUploadIntentDto?] {
    const { usuarioid, subcategoriaid, contentType } = props;

    if (!usuarioid) return ['El usuario es obligatorio', undefined];
    if (!subcategoriaid) return ['La subcategoria es obligatoria', undefined];
    if (!contentType || !TIPOS_ACEPTADOS.includes(contentType)) {
      return [`El tipo de imagen debe ser uno de: ${TIPOS_ACEPTADOS.join(', ')}`, undefined];
    }

    return [undefined, new CreateUploadIntentDto(usuarioid, Number(subcategoriaid), contentType)];
  }
}
