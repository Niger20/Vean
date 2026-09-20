-- CreateEnum
CREATE TYPE "Clima" AS ENUM ('CALOR', 'LLUVIA', 'FRESCO');

-- CreateEnum
CREATE TYPE "EstadoPrenda" AS ENUM ('UPLOADING', 'PROCESSING', 'READY', 'FAILED');

-- CreateEnum
CREATE TYPE "Patron" AS ENUM ('LISO', 'RAYA', 'CUADRO', 'ESTAMPADO');

-- CreateEnum
CREATE TYPE "Ocasion" AS ENUM ('CASA', 'TRABAJO', 'ESTUDIO', 'SALIDA', 'FORMAL', 'DEPORTE');

-- CreateEnum
CREATE TYPE "SenalFeedback" AS ENUM ('LIKE', 'DISLIKE', 'GUARDADO', 'USADO', 'OMITIDO', 'REGENERADO');

-- CreateTable
CREATE TABLE "usuarios" (
    "id" SERIAL NOT NULL,
    "correo" TEXT NOT NULL,
    "passwordhash" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "creadoen" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "usuarios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "categorias" (
    "id" SERIAL NOT NULL,
    "slug" TEXT NOT NULL,
    "capa" INTEGER NOT NULL,
    "obligatoria" BOOLEAN NOT NULL,

    CONSTRAINT "categorias_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "subcategorias" (
    "id" SERIAL NOT NULL,
    "categoriaid" INTEGER NOT NULL,
    "slug" TEXT NOT NULL,
    "formalidaddefecto" INTEGER NOT NULL,
    "climasdefecto" "Clima"[],

    CONSTRAINT "subcategorias_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "prendas" (
    "id" SERIAL NOT NULL,
    "usuarioid" INTEGER NOT NULL,
    "subcategoriaid" INTEGER NOT NULL,
    "estado" "EstadoPrenda" NOT NULL DEFAULT 'PROCESSING',
    "objectkeyoriginal" TEXT NOT NULL,
    "objectkeycutout" TEXT,
    "objectkeythumb" TEXT,
    "colorprimariolab" DOUBLE PRECISION[],
    "colorprimariohsl" DOUBLE PRECISION[],
    "colorsecundariolab" DOUBLE PRECISION[],
    "esneutro" BOOLEAN,
    "patron" "Patron",
    "formalidad" INTEGER,
    "climas" "Clima"[],
    "material" TEXT,
    "calidadrecorte" DOUBLE PRECISION,
    "origenatributos" JSONB,
    "vecesusada" INTEGER NOT NULL DEFAULT 0,
    "ultimouso" TIMESTAMP(3),
    "archivada" BOOLEAN NOT NULL DEFAULT false,
    "eliminadaen" TIMESTAMP(3),
    "creadaen" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "prendas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "outfits" (
    "id" SERIAL NOT NULL,
    "usuarioid" INTEGER NOT NULL,
    "ocasion" "Ocasion" NOT NULL,
    "clima" "Clima" NOT NULL,
    "puntaje" DOUBLE PRECISION NOT NULL,
    "desglose" JSONB NOT NULL,
    "objectkeycomposite" TEXT,
    "creadoen" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "outfits_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "outfit_items" (
    "outfitid" INTEGER NOT NULL,
    "prendaid" INTEGER NOT NULL,
    "slot" TEXT NOT NULL,

    CONSTRAINT "outfit_items_pkey" PRIMARY KEY ("outfitid","prendaid")
);

-- CreateTable
CREATE TABLE "preferencias" (
    "usuarioid" INTEGER NOT NULL,
    "pesos" JSONB NOT NULL,
    "coloresvetados" JSONB NOT NULL,
    "paresvetados" JSONB NOT NULL,
    "perfilestilo" TEXT[],
    "actualizadoen" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "preferencias_pkey" PRIMARY KEY ("usuarioid")
);

-- CreateTable
CREATE TABLE "outfit_feedback" (
    "id" BIGSERIAL NOT NULL,
    "usuarioid" INTEGER NOT NULL,
    "outfitid" INTEGER NOT NULL,
    "senal" "SenalFeedback" NOT NULL,
    "creadoen" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "outfit_feedback_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_correo_key" ON "usuarios"("correo");

-- CreateIndex
CREATE UNIQUE INDEX "categorias_slug_key" ON "categorias"("slug");

-- CreateIndex
CREATE INDEX "prendas_usuarioid_subcategoriaid_idx" ON "prendas"("usuarioid", "subcategoriaid");

-- CreateIndex
CREATE INDEX "prendas_usuarioid_ultimouso_idx" ON "prendas"("usuarioid", "ultimouso");

-- CreateIndex
CREATE INDEX "outfits_usuarioid_creadoen_idx" ON "outfits"("usuarioid", "creadoen");

-- CreateIndex
CREATE INDEX "outfit_feedback_usuarioid_creadoen_idx" ON "outfit_feedback"("usuarioid", "creadoen");

-- AddForeignKey
ALTER TABLE "subcategorias" ADD CONSTRAINT "subcategorias_categoriaid_fkey" FOREIGN KEY ("categoriaid") REFERENCES "categorias"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "prendas" ADD CONSTRAINT "prendas_usuarioid_fkey" FOREIGN KEY ("usuarioid") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "prendas" ADD CONSTRAINT "prendas_subcategoriaid_fkey" FOREIGN KEY ("subcategoriaid") REFERENCES "subcategorias"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "outfits" ADD CONSTRAINT "outfits_usuarioid_fkey" FOREIGN KEY ("usuarioid") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "outfit_items" ADD CONSTRAINT "outfit_items_outfitid_fkey" FOREIGN KEY ("outfitid") REFERENCES "outfits"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "outfit_items" ADD CONSTRAINT "outfit_items_prendaid_fkey" FOREIGN KEY ("prendaid") REFERENCES "prendas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "preferencias" ADD CONSTRAINT "preferencias_usuarioid_fkey" FOREIGN KEY ("usuarioid") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "outfit_feedback" ADD CONSTRAINT "outfit_feedback_outfitid_fkey" FOREIGN KEY ("outfitid") REFERENCES "outfits"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
