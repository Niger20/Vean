import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

type SubcategoriaSeed = {
  slug: string;
  formalidaddefecto: number;
  climasdefecto: ('CALOR' | 'LLUVIA' | 'FRESCO')[];
};

type CategoriaSeed = {
  slug: string;
  capa: number;
  obligatoria: boolean;
  subcategorias: SubcategoriaSeed[];
};

const categorias: CategoriaSeed[] = [
  {
    slug: 'top',
    capa: 2,
    obligatoria: true,
    subcategorias: [
      { slug: 'camisa', formalidaddefecto: 4, climasdefecto: ['CALOR', 'FRESCO'] },
      { slug: 'polo', formalidaddefecto: 3, climasdefecto: ['CALOR', 'FRESCO'] },
      { slug: 'camiseta', formalidaddefecto: 1, climasdefecto: ['CALOR'] },
      { slug: 'blusa', formalidaddefecto: 4, climasdefecto: ['CALOR', 'FRESCO'] },
      { slug: 'sueter', formalidaddefecto: 3, climasdefecto: ['FRESCO', 'LLUVIA'] },
    ],
  },
  {
    slug: 'bottom',
    capa: 3,
    obligatoria: true,
    subcategorias: [
      { slug: 'jeans', formalidaddefecto: 2, climasdefecto: ['CALOR', 'FRESCO'] },
      { slug: 'chino', formalidaddefecto: 3, climasdefecto: ['CALOR', 'FRESCO'] },
      { slug: 'short', formalidaddefecto: 1, climasdefecto: ['CALOR'] },
      { slug: 'falda', formalidaddefecto: 3, climasdefecto: ['CALOR', 'FRESCO'] },
      { slug: 'pantalon-vestir', formalidaddefecto: 5, climasdefecto: ['FRESCO'] },
    ],
  },
  {
    slug: 'abrigo',
    capa: 1,
    obligatoria: false,
    subcategorias: [
      { slug: 'chaqueta', formalidaddefecto: 3, climasdefecto: ['FRESCO', 'LLUVIA'] },
      { slug: 'blazer', formalidaddefecto: 5, climasdefecto: ['FRESCO'] },
      { slug: 'abrigo-largo', formalidaddefecto: 4, climasdefecto: ['FRESCO', 'LLUVIA'] },
      { slug: 'chaleco', formalidaddefecto: 3, climasdefecto: ['FRESCO'] },
      { slug: 'rompevientos', formalidaddefecto: 1, climasdefecto: ['LLUVIA', 'FRESCO'] },
    ],
  },
  {
    slug: 'calzado',
    capa: 4,
    obligatoria: false,
    subcategorias: [
      { slug: 'tenis', formalidaddefecto: 1, climasdefecto: ['CALOR', 'FRESCO'] },
      { slug: 'mocasin', formalidaddefecto: 4, climasdefecto: ['CALOR', 'FRESCO'] },
      { slug: 'bota', formalidaddefecto: 3, climasdefecto: ['FRESCO', 'LLUVIA'] },
      { slug: 'sandalia', formalidaddefecto: 1, climasdefecto: ['CALOR'] },
      { slug: 'zapato-formal', formalidaddefecto: 5, climasdefecto: ['FRESCO'] },
    ],
  },
  {
    slug: 'accesorio',
    capa: 5,
    obligatoria: false,
    subcategorias: [
      { slug: 'cinturon', formalidaddefecto: 3, climasdefecto: ['CALOR', 'FRESCO'] },
      { slug: 'bufanda', formalidaddefecto: 3, climasdefecto: ['FRESCO', 'LLUVIA'] },
      { slug: 'gorra', formalidaddefecto: 1, climasdefecto: ['CALOR'] },
      { slug: 'reloj', formalidaddefecto: 4, climasdefecto: ['CALOR', 'FRESCO'] },
      { slug: 'bolso', formalidaddefecto: 3, climasdefecto: ['CALOR', 'FRESCO'] },
    ],
  },
];

async function main() {
  for (const categoria of categorias) {
    await prisma.categoria.upsert({
      where: { slug: categoria.slug },
      update: { capa: categoria.capa, obligatoria: categoria.obligatoria },
      create: {
        slug: categoria.slug,
        capa: categoria.capa,
        obligatoria: categoria.obligatoria,
        subcategorias: {
          create: categoria.subcategorias.map((s) => ({
            slug: s.slug,
            formalidaddefecto: s.formalidaddefecto,
            climasdefecto: s.climasdefecto,
          })),
        },
      },
    });
  }

  console.log(`Sembradas ${categorias.length} categorias y ${categorias.reduce((n, c) => n + c.subcategorias.length, 0)} subcategorias.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
