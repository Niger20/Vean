import { Clima } from '../enums';

export class SubcategoriaEntity {
  constructor(
    public readonly id: number,
    public readonly categoriaid: number,
    public readonly slug: string,
    public readonly formalidaddefecto: number,
    public readonly climasdefecto: Clima[],
  ) {}
}

export class CategoriaEntity {
  constructor(
    public readonly id: number,
    public readonly slug: string,
    public readonly capa: number,
    public readonly obligatoria: boolean,
    public readonly subcategorias: SubcategoriaEntity[] = [],
  ) {}
}
