import { ProductEntity } from './product.entity';

export const PRODUCT_REPOSITORY = 'PRODUCT_REPOSITORY';

export interface ProductColorVariantInput {
  colorId: string;
  imageUrl?: string | null;
  galleryImages?: string[];
}

export interface ProductSaveVariantsInput {
  cutIds?: string[];
  colorVariants?: ProductColorVariantInput[];
  galleryImages?: string[];
}

export interface UpdateProductInput {
  name?: string;
  description?: string | null;
  basePrice?: number;
  discountPercent?: number;
  concertEventId?: string | null;
  cutId?: string;
  cutIds?: string[];
  colorId?: string | null;
  colorVariants?: ProductColorVariantInput[];
  sizeIds?: string[];
  imageUrl?: string | null;
  galleryImages?: string[];
}

export interface UpdateProductDiscountInput {
  discountPercent?: number;
  promotionalPrice?: number | null;
}

export interface ProductRepository {
  save(
    product: ProductEntity,
    sizeIds: string[],
    variants?: ProductSaveVariantsInput,
  ): Promise<ProductEntity>;
  findAllActive(): Promise<ProductEntity[]>;
  findBestSellers(limit?: number): Promise<ProductEntity[]>;
  findById(id: string): Promise<ProductEntity | null>;
  updateById(id: string, input: UpdateProductInput): Promise<ProductEntity>;
  updateDiscount(id: string, input: number | UpdateProductDiscountInput): Promise<ProductEntity>;
  deleteById(id: string): Promise<{ mode: 'deleted' | 'archived'; productName: string }>;
}
