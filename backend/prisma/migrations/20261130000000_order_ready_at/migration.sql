-- AlterTable
ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "readyAt" TIMESTAMP(3);

-- Backfill existing READY/COMPLETED orders with their latest status transition timestamp
UPDATE "orders"
SET "readyAt" = "updatedAt"
WHERE "readyAt" IS NULL AND "status" IN ('READY', 'COMPLETED');
