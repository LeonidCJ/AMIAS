-- DropForeignKey
ALTER TABLE IF EXISTS "sales_snapshots" DROP CONSTRAINT IF EXISTS "sales_snapshots_concertEventId_fkey";

-- DropTable
DROP TABLE IF EXISTS "sales_snapshots";

-- CreateEnum
CREATE TYPE "FinanceEntryType" AS ENUM ('INCOME', 'EXPENSE');

-- CreateEnum
CREATE TYPE "FinanceCategory" AS ENUM ('MANUAL_SALE', 'DTF_SUPPLIES', 'PACKAGING', 'MARKETING', 'SHIPPING_COST', 'WORKSHOP_OVERHEAD', 'OTHER');

-- CreateTable
CREATE TABLE "finance_entries" (
    "id" TEXT NOT NULL,
    "type" "FinanceEntryType" NOT NULL,
    "category" "FinanceCategory" NOT NULL DEFAULT 'OTHER',
    "concept" TEXT NOT NULL,
    "amount" DECIMAL(12,2) NOT NULL,
    "paymentMethod" TEXT NOT NULL DEFAULT 'YAPE',
    "entryDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "notes" TEXT,
    "createdByUserId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "finance_entries_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "finance_entries_entryDate_idx" ON "finance_entries"("entryDate");

-- CreateIndex
CREATE INDEX "finance_entries_type_entryDate_idx" ON "finance_entries"("type", "entryDate");
