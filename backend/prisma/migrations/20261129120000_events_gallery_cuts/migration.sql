-- Extend ConcertEvent to support SPECIAL_EVENT (festividades sin recinto/aforo/fecha obligatoria)
ALTER TABLE "concert_events"
  ADD COLUMN IF NOT EXISTS "eventType" TEXT NOT NULL DEFAULT 'CONCERT',
  ALTER COLUMN "venue" DROP NOT NULL,
  ALTER COLUMN "capacity" DROP NOT NULL,
  ALTER COLUMN "eventDate" DROP NOT NULL;

-- Track explicit DTF customization flag on order items (distingue catálogo directo vs DTF)
ALTER TABLE "order_items"
  ADD COLUMN IF NOT EXISTS "isCustomDtf" BOOLEAN NOT NULL DEFAULT false;

UPDATE "order_items"
SET "isCustomDtf" = true
WHERE "customArtUrl" IS NOT NULL OR "customPlacementJson" IS NOT NULL;

-- Dynamic delivery showcase gallery ("Nuestros pedidos en acción")
CREATE TABLE IF NOT EXISTS "delivery_showcases" (
  "id" TEXT NOT NULL,
  "imageUrl" TEXT NOT NULL,
  "caption" TEXT,
  "location" TEXT,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "delivery_showcases_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "delivery_showcases_isActive_sortOrder_createdAt_idx"
  ON "delivery_showcases"("isActive", "sortOrder", "createdAt");

-- Ensure Boxy Fit exists as its own cut alongside Oversize and Regular without breaking existing cut IDs
UPDATE "textile_cuts"
SET "name" = 'Jersey Algodón 20/1 Oversize'
WHERE "name" = 'Jersey Algodón 20/1 Oversize Boxy';

INSERT INTO "textile_cuts" ("id", "name", "grammageGsm", "basePrice", "description", "createdAt")
SELECT
  'cut-boxy-fit-240',
  'Jersey Algodón 20/1 Boxy Fit',
  240,
  69,
  'Silueta cuadrada corta al torso con hombros anchos y caída estructurada.',
  CURRENT_TIMESTAMP
WHERE NOT EXISTS (
  SELECT 1 FROM "textile_cuts" WHERE LOWER("name") LIKE '%boxy fit%'
);

-- Seed initial inventory SKUs for Boxy Fit across existing colors and sizes cleanly
INSERT INTO "inventory_stocks" ("id", "cutId", "colorId", "sizeId", "quantity", "createdAt", "updatedAt")
SELECT
  md5(c."id" || col."id" || sz."id"),
  c."id",
  col."id",
  sz."id",
  50,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
FROM "textile_cuts" c
CROSS JOIN "textile_colors" col
CROSS JOIN "textile_sizes" sz
WHERE c."id" = 'cut-boxy-fit-240'
ON CONFLICT ("cutId", "colorId", "sizeId") DO NOTHING;
