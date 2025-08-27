/*
  Warnings:

  - Added the required column `entityId` to the `brands` table without a default value. This is not possible if the table is not empty.
  - Added the required column `entityId` to the `categories` table without a default value. This is not possible if the table is not empty.
  - Added the required column `entityId` to the `customers` table without a default value. This is not possible if the table is not empty.
  - Added the required column `entityId` to the `locations` table without a default value. This is not possible if the table is not empty.
  - Added the required column `entityId` to the `products` table without a default value. This is not possible if the table is not empty.
  - Added the required column `entityId` to the `promotions` table without a default value. This is not possible if the table is not empty.
  - Added the required column `entityId` to the `purchases` table without a default value. This is not possible if the table is not empty.
  - Added the required column `entityId` to the `sales` table without a default value. This is not possible if the table is not empty.
  - Added the required column `entityId` to the `suppliers` table without a default value. This is not possible if the table is not empty.
  - Added the required column `entityId` to the `users` table without a default value. This is not possible if the table is not empty.

*/

-- CreateTable: Crear la tabla entities primero
CREATE TABLE "entities" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "businessName" TEXT,
    "taxId" TEXT,
    "email" TEXT,
    "phone" TEXT,
    "address" TEXT,
    "city" TEXT,
    "postalCode" TEXT,
    "website" TEXT,
    "logo" TEXT,
    "status" "Status" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "entities_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "entities_name_key" ON "entities"("name");

-- CreateIndex
CREATE UNIQUE INDEX "entities_taxId_key" ON "entities"("taxId");

-- Insertar entidad por defecto para datos existentes
INSERT INTO "entities" ("id", "name", "businessName", "status", "createdAt", "updatedAt")
VALUES ('default-entity-id', 'Ferretería Principal', 'Ferretería Principal S.A.', 'ACTIVE', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- AlterTable: Agregar columnas entityId con valores por defecto temporales
ALTER TABLE "brands" ADD COLUMN "entityId" TEXT DEFAULT 'default-entity-id';
ALTER TABLE "categories" ADD COLUMN "entityId" TEXT DEFAULT 'default-entity-id';
ALTER TABLE "customers" ADD COLUMN "entityId" TEXT DEFAULT 'default-entity-id';
ALTER TABLE "locations" ADD COLUMN "entityId" TEXT DEFAULT 'default-entity-id';
ALTER TABLE "products" ADD COLUMN "entityId" TEXT DEFAULT 'default-entity-id';
ALTER TABLE "promotions" ADD COLUMN "entityId" TEXT DEFAULT 'default-entity-id';
ALTER TABLE "purchases" ADD COLUMN "entityId" TEXT DEFAULT 'default-entity-id';
ALTER TABLE "sales" ADD COLUMN "entityId" TEXT DEFAULT 'default-entity-id';
ALTER TABLE "suppliers" ADD COLUMN "entityId" TEXT DEFAULT 'default-entity-id';
ALTER TABLE "users" ADD COLUMN "entityId" TEXT DEFAULT 'default-entity-id';

-- Actualizar todos los registros existentes con el ID de la entidad por defecto
UPDATE "brands" SET "entityId" = 'default-entity-id' WHERE "entityId" IS NULL;
UPDATE "categories" SET "entityId" = 'default-entity-id' WHERE "entityId" IS NULL;
UPDATE "customers" SET "entityId" = 'default-entity-id' WHERE "entityId" IS NULL;
UPDATE "locations" SET "entityId" = 'default-entity-id' WHERE "entityId" IS NULL;
UPDATE "products" SET "entityId" = 'default-entity-id' WHERE "entityId" IS NULL;
UPDATE "promotions" SET "entityId" = 'default-entity-id' WHERE "entityId" IS NULL;
UPDATE "purchases" SET "entityId" = 'default-entity-id' WHERE "entityId" IS NULL;
UPDATE "sales" SET "entityId" = 'default-entity-id' WHERE "entityId" IS NULL;
UPDATE "suppliers" SET "entityId" = 'default-entity-id' WHERE "entityId" IS NULL;
UPDATE "users" SET "entityId" = 'default-entity-id' WHERE "entityId" IS NULL;

-- Quitar los valores por defecto y hacer las columnas NOT NULL
ALTER TABLE "brands" ALTER COLUMN "entityId" DROP DEFAULT;
ALTER TABLE "brands" ALTER COLUMN "entityId" SET NOT NULL;

ALTER TABLE "categories" ALTER COLUMN "entityId" DROP DEFAULT;
ALTER TABLE "categories" ALTER COLUMN "entityId" SET NOT NULL;

ALTER TABLE "customers" ALTER COLUMN "entityId" DROP DEFAULT;
ALTER TABLE "customers" ALTER COLUMN "entityId" SET NOT NULL;

ALTER TABLE "locations" ALTER COLUMN "entityId" DROP DEFAULT;
ALTER TABLE "locations" ALTER COLUMN "entityId" SET NOT NULL;

ALTER TABLE "products" ALTER COLUMN "entityId" DROP DEFAULT;
ALTER TABLE "products" ALTER COLUMN "entityId" SET NOT NULL;

ALTER TABLE "promotions" ALTER COLUMN "entityId" DROP DEFAULT;
ALTER TABLE "promotions" ALTER COLUMN "entityId" SET NOT NULL;

ALTER TABLE "purchases" ALTER COLUMN "entityId" DROP DEFAULT;
ALTER TABLE "purchases" ALTER COLUMN "entityId" SET NOT NULL;

ALTER TABLE "sales" ALTER COLUMN "entityId" DROP DEFAULT;
ALTER TABLE "sales" ALTER COLUMN "entityId" SET NOT NULL;

ALTER TABLE "suppliers" ALTER COLUMN "entityId" DROP DEFAULT;
ALTER TABLE "suppliers" ALTER COLUMN "entityId" SET NOT NULL;

ALTER TABLE "users" ALTER COLUMN "entityId" DROP DEFAULT;
ALTER TABLE "users" ALTER COLUMN "entityId" SET NOT NULL;

-- AddForeignKey: Agregar las restricciones de clave foránea
ALTER TABLE "users" ADD CONSTRAINT "users_entityId_fkey" FOREIGN KEY ("entityId") REFERENCES "entities"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "categories" ADD CONSTRAINT "categories_entityId_fkey" FOREIGN KEY ("entityId") REFERENCES "entities"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "suppliers" ADD CONSTRAINT "suppliers_entityId_fkey" FOREIGN KEY ("entityId") REFERENCES "entities"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "brands" ADD CONSTRAINT "brands_entityId_fkey" FOREIGN KEY ("entityId") REFERENCES "entities"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "locations" ADD CONSTRAINT "locations_entityId_fkey" FOREIGN KEY ("entityId") REFERENCES "entities"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "products" ADD CONSTRAINT "products_entityId_fkey" FOREIGN KEY ("entityId") REFERENCES "entities"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "customers" ADD CONSTRAINT "customers_entityId_fkey" FOREIGN KEY ("entityId") REFERENCES "entities"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "sales" ADD CONSTRAINT "sales_entityId_fkey" FOREIGN KEY ("entityId") REFERENCES "entities"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "purchases" ADD CONSTRAINT "purchases_entityId_fkey" FOREIGN KEY ("entityId") REFERENCES "entities"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "promotions" ADD CONSTRAINT "promotions_entityId_fkey" FOREIGN KEY ("entityId") REFERENCES "entities"("id") ON DELETE CASCADE ON UPDATE CASCADE;
