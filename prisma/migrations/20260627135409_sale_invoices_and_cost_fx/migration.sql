-- CreateEnum
CREATE TYPE "CostType" AS ENUM ('TRANSPORT', 'ACCOMMODATION', 'MEALS', 'OTHER');

-- CreateEnum
CREATE TYPE "Currency" AS ENUM ('PLN', 'EUR', 'USD', 'GBP', 'CHF');

-- CreateTable
CREATE TABLE "SaleInvoice" (
    "id" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "client" TEXT NOT NULL,
    "invoiceNumber" TEXT,
    "invoiceDate" DATE NOT NULL,
    "amount" DECIMAL(12,2) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SaleInvoice_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SaleInvoice_eventId_idx" ON "SaleInvoice"("eventId");

-- AddForeignKey
ALTER TABLE "SaleInvoice" ADD CONSTRAINT "SaleInvoice_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- DataMigration: przenieś dotychczasowy pojedynczy klient/cena sprzedaży z Event do faktury sprzedaży
INSERT INTO "SaleInvoice" ("id", "eventId", "client", "invoiceNumber", "invoiceDate", "amount", "createdAt")
SELECT gen_random_uuid()::text, "id", COALESCE(NULLIF("client", ''), 'Klient'), NULL, "eventDate", "salePrice", CURRENT_TIMESTAMP
FROM "Event";

-- AlterTable
ALTER TABLE "Event" DROP COLUMN "client",
DROP COLUMN "salePrice";

-- AlterTable: nowe kolumny CostItem — najpierw z wartościami domyślnymi, żeby wypełnić istniejące wiersze
ALTER TABLE "CostItem"
ADD COLUMN     "costType" "CostType" NOT NULL DEFAULT 'OTHER',
ADD COLUMN     "currency" "Currency" NOT NULL DEFAULT 'PLN',
ADD COLUMN     "exchangeRate" DECIMAL(12,6) NOT NULL DEFAULT 1,
ADD COLUMN     "documentNumber" TEXT,
ADD COLUMN     "rateDate" DATE,
ADD COLUMN     "amountForeign" DECIMAL(12,2),
ADD COLUMN     "documentDate" DATE;

-- DataMigration: dla istniejących kosztów kwota w walucie = dotychczasowa kwota PLN, data dokumentu = data imprezy
UPDATE "CostItem" SET "amountForeign" = "amount" WHERE "amountForeign" IS NULL;

UPDATE "CostItem" ci SET "documentDate" = e."eventDate"
FROM "Event" e
WHERE e."id" = ci."eventId" AND ci."documentDate" IS NULL;

-- AlterTable: teraz, gdy dane są wypełnione, dociągamy NOT NULL
ALTER TABLE "CostItem"
ALTER COLUMN "amountForeign" SET NOT NULL,
ALTER COLUMN "documentDate" SET NOT NULL;

-- Usuń wartości domyślne użyte tylko do jednorazowego wypełnienia istniejących wierszy
ALTER TABLE "CostItem"
ALTER COLUMN "costType" DROP DEFAULT,
ALTER COLUMN "currency" DROP DEFAULT,
ALTER COLUMN "exchangeRate" DROP DEFAULT;
