import { z } from 'zod';

export interface ConcertEventOption {
  id: string;
  name: string;
  eventType?: 'CONCERT' | 'SPECIAL_EVENT';
  venue?: string | null;
}

export interface TextileCutOption {
  id: string;
  name: string;
  grammageGsm: number;
}

export interface TextileColorOption {
  id: string;
  name: string;
  hexCode: string;
}

export interface ColorVariantFormValue {
  colorId: string;
  imageUrl?: string | null;
  galleryImages?: string[];
}

export const colorVariantSchema = z.object({
  colorId: z.string().min(1, 'Color inválido.'),
  imageUrl: z.string().optional().nullable(),
  galleryImages: z.array(z.string()).optional(),
});

export const createProductFormSchema = z
  .object({
    name: z.string().min(1, 'El nombre de la prenda es obligatorio.'),
    description: z.string().optional(),
    basePrice: z
      .coerce
      .number({ invalid_type_error: 'El precio debe ser un número válido.' })
      .min(0.01, 'El precio base en Soles (S/) debe ser mayor a 0.'),
    discountPercent: z
      .coerce
      .number()
      .int('El descuento debe ser entero.')
      .min(0, 'Mínimo 0%.')
      .max(90, 'Máximo 90%.')
      .optional(),
    concertEventId: z.string().optional(),
    cutId: z.string().optional(),
    cutIds: z.array(z.string()).min(1, 'Selecciona al menos un corte.'),
    colorId: z.string().optional(),
    colorVariants: z
      .array(colorVariantSchema)
      .min(1, 'Selecciona al menos un color.'),
    sizeIds: z.array(z.string()).min(1, 'Selecciona al menos una talla.'),
    imageUrl: z.string().optional(),
    galleryImages: z.array(z.string()).optional(),
  })
  .superRefine((data, ctx) => {
    const hasGeneral =
      Boolean(data.imageUrl?.trim()) ||
      Boolean(data.galleryImages?.some((u) => u.trim().length > 0));
    const hasVariantPhoto = data.colorVariants.some(
      (v) =>
        Boolean(v.imageUrl?.trim()) ||
        Boolean(v.galleryImages?.some((u) => u.trim().length > 0)),
    );
    if (!hasGeneral && !hasVariantPhoto) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['galleryImages'],
        message: 'Agrega al menos una foto general o de algún color.',
      });
    }
  });

export type CreateProductFormData = z.infer<typeof createProductFormSchema>;

export function buildProductPayloadFromForm(data: CreateProductFormData) {
  const cleanedVariants = data.colorVariants.map((v) => {
    const imgs = Array.from(new Set((v.galleryImages || []).map((u) => u.trim()).filter(Boolean)));
    const cover = imgs[0] || v.imageUrl?.trim() || null;
    return {
      colorId: v.colorId,
      imageUrl: cover,
      galleryImages: imgs.length > 0 ? imgs : cover ? [cover] : [],
    };
  });
  const cleanedGallery = Array.from(
    new Set((data.galleryImages || []).map((u) => u.trim()).filter(Boolean)),
  );
  const firstVariantImg = cleanedVariants.find((v) => v.imageUrl)?.imageUrl || '';
  const resolvedRefImg = cleanedGallery[0] || data.imageUrl?.trim() || firstVariantImg;

  return {
    name: data.name.trim(),
    description: data.description?.trim() || '',
    basePrice: Number(data.basePrice),
    concertEventId: data.concertEventId?.trim() || '',
    cutId: data.cutIds[0],
    cutIds: data.cutIds,
    colorId: cleanedVariants[0]?.colorId || '',
    colorVariants: cleanedVariants,
    sizeIds: data.sizeIds,
    imageUrl: resolvedRefImg,
    galleryImages: cleanedGallery,
  };
}
