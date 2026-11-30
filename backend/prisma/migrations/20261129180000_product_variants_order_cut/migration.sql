-- CreateTable product_cuts (Multi-cut support per garment model)
CREATE TABLE IF NOT EXISTS "product_cuts" (
    "productId" TEXT NOT NULL,
    "cutId" TEXT NOT NULL,

    CONSTRAINT "product_cuts_pkey" PRIMARY KEY ("productId","cutId")
);

-- CreateTable product_color_variants (Multi-color with per-color photo support)
CREATE TABLE IF NOT EXISTS "product_color_variants" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "colorId" TEXT NOT NULL,
    "imageUrl" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "product_color_variants_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "product_color_variants_productId_idx" ON "product_color_variants"("productId");
CREATE UNIQUE INDEX IF NOT EXISTS "product_color_variants_productId_colorId_key" ON "product_color_variants"("productId", "colorId");

-- AlterTable order_items: store chosen cutId per item
ALTER TABLE "order_items" ADD COLUMN IF NOT EXISTS "cutId" TEXT;

-- AddForeignKeys safely
DO $$ BEGIN
  ALTER TABLE "product_cuts" ADD CONSTRAINT "product_cuts_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  ALTER TABLE "product_cuts" ADD CONSTRAINT "product_cuts_cutId_fkey" FOREIGN KEY ("cutId") REFERENCES "textile_cuts"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  ALTER TABLE "product_color_variants" ADD CONSTRAINT "product_color_variants_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  ALTER TABLE "product_color_variants" ADD CONSTRAINT "product_color_variants_colorId_fkey" FOREIGN KEY ("colorId") REFERENCES "textile_colors"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  ALTER TABLE "order_items" ADD CONSTRAINT "order_items_cutId_fkey" FOREIGN KEY ("cutId") REFERENCES "textile_cuts"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- Backfill existing products into product_cuts and product_color_variants idempotently
INSERT INTO "product_cuts" ("productId", "cutId")
SELECT "id", "cutId" FROM "products" WHERE "cutId" IS NOT NULL
ON CONFLICT DO NOTHING;

INSERT INTO "product_color_variants" ("id", "productId", "colorId", "imageUrl", "sortOrder")
SELECT 'pcv-' || "id", "id", "colorId", "imageUrl", 0
FROM "products"
WHERE "colorId" IS NOT NULL
ON CONFLICT DO NOTHING;
