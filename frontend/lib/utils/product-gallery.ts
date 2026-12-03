export interface GallerySlide {
  imageUrl: string;
  label: string;
}

interface VariantLike {
  colorId?: string;
  imageUrl?: string | null;
  galleryImages?: string[];
  color?: { name?: string } | null;
}

interface ProductGalleryLike {
  imageUrl?: string | null;
  galleryImages?: string[];
  colorVariants?: VariantLike[];
}

function dedupeUrls(urls: (string | null | undefined)[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of urls) {
    const clean = (raw || '').trim();
    if (!clean || seen.has(clean)) continue;
    seen.add(clean);
    out.push(clean);
  }
  return out;
}

export function getVariantPhotos(variant?: VariantLike | null): string[] {
  if (!variant) return [];
  return dedupeUrls([...(variant.galleryImages || []), variant.imageUrl]);
}

export function getProductGeneralPhotos(product?: ProductGalleryLike | null): string[] {
  if (!product) return [];
  return dedupeUrls([...(product.galleryImages || []), product.imageUrl]);
}

export function resolveGarmentGallery(
  product?: ProductGalleryLike | null,
  activeVariant?: VariantLike | null,
): GallerySlide[] {
  if (!product) return [];
  const variantPhotos = getVariantPhotos(activeVariant);
  const generalPhotos = getProductGeneralPhotos(product);
  const colorName = activeVariant?.color?.name || 'Edición Oficial';

  const slides: GallerySlide[] = [];
  const seen = new Set<string>();

  for (const url of variantPhotos) {
    if (seen.has(url)) continue;
    seen.add(url);
    slides.push({ imageUrl: url, label: colorName });
  }

  for (const url of generalPhotos) {
    if (seen.has(url)) continue;
    seen.add(url);
    slides.push({
      imageUrl: url,
      label: variantPhotos.length > 0 ? 'Galería del modelo' : colorName,
    });
  }

  return slides;
}

export function countTotalUniqueProductPhotos(product?: ProductGalleryLike | null): number {
  if (!product) return 0;
  const all = [
    ...getProductGeneralPhotos(product),
    ...(product.colorVariants || []).flatMap((v) => getVariantPhotos(v)),
  ];
  return dedupeUrls(all).length;
}
