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
}

export const colorVariantSchema = z.object({
  colorId: z.string().min(1, 'Color inválido.'),
  imageUrl: z.string().optional().nullable(),
});

export const createProductFormSchema = z.object({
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
  cutIds: z.array(z.string()).min(1, 'Debes seleccionar al menos un Corte / Silueta disponible.'),
  colorId: z.string().optional(),
  colorVariants: z
    .array(colorVariantSchema)
    .min(1, 'Debes seleccionar al menos un Color disponible para el modelo.'),
  sizeIds: z.array(z.string()).min(1, 'Debes seleccionar al menos una Talla activa para la prenda.'),
  imageUrl: z.string().optional(),
});

export type CreateProductFormData = z.infer<typeof createProductFormSchema>;
