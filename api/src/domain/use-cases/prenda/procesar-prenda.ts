import { PrendaRepository } from '../../repositories/prenda.repository';
import { CategoriaRepository } from '../../repositories/categoria.repository';
import { ObjectStorage } from '../../services/object-storage';
import { BackgroundRemover } from '../../services/background-remover';
import { ImageProcessor } from '../../services/image-processor';
import { AttributeExtractor } from '../../services/attribute-extractor';

export interface ProcesarPrendaUseCase {
  execute(prendaId: number): Promise<void>;
}

export class ProcesarPrenda implements ProcesarPrendaUseCase {
  constructor(
    private readonly prendaRepository: PrendaRepository,
    private readonly categoriaRepository: CategoriaRepository,
    private readonly objectStorage: ObjectStorage,
    private readonly backgroundRemover: BackgroundRemover,
    private readonly imageProcessor: ImageProcessor,
    private readonly attributeExtractor: AttributeExtractor,
  ) {}

  async execute(prendaId: number): Promise<void> {
    const prenda = await this.prendaRepository.getByIdInterno(prendaId);
    if (!prenda) throw new Error(`Prenda ${prendaId} no encontrada`);

    try {
      const original = await this.objectStorage.read(prenda.objectkeyoriginal);
      const normalizado = await this.imageProcessor.normalizar(original);
      const conAlfa = await this.backgroundRemover.remove(normalizado, { hint: 'apparel' });
      const { cutout, thumb, calidadRecorte } = await this.imageProcessor.procesarRecorte(conAlfa);

      const carpeta = prenda.objectkeyoriginal.replace(/\/original\.[a-z0-9]+$/i, '');
      const objectkeycutout = `${carpeta}/cutout.webp`;
      const objectkeythumb = `${carpeta}/thumb.webp`;

      const [atributos] = await Promise.all([
        this.attributeExtractor.extraer(cutout),
        this.objectStorage.write(objectkeycutout, cutout, 'image/webp'),
        this.objectStorage.write(objectkeythumb, thumb, 'image/webp'),
      ]);

      const subcategoria = await this.buscarSubcategoria(prenda.subcategoriaid);

      await this.prendaRepository.marcarListo(prenda.id, {
        objectkeycutout,
        objectkeythumb,
        calidadrecorte: calidadRecorte,
        formalidad: subcategoria?.formalidaddefecto ?? 3,
        climas: subcategoria?.climasdefecto ?? [],
        colorprimariolab: atributos.colorPrimarioLab,
        colorprimariohsl: atributos.colorPrimarioHsl,
        colorsecundariolab: atributos.colorSecundarioLab,
        esneutro: atributos.esNeutro,
        patron: atributos.patron,
      });
    } catch (err) {
      await this.prendaRepository.marcarFallo(prenda.id);
      throw err;
    }
  }

  private async buscarSubcategoria(subcategoriaid: number) {
    const categorias = await this.categoriaRepository.getAll();
    for (const categoria of categorias) {
      const subcategoria = categoria.subcategorias.find((s) => s.id === subcategoriaid);
      if (subcategoria) return subcategoria;
    }
    return null;
  }
}
