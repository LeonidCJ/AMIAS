import { ProductEntity } from './product.entity';

export const PRODUCT_REPOSITORY = 'PRODUCT_REPOSITORY';

export interface UpdateProductInput {
  name?: string;
  description?: string | null;
  basePrice?: number;
  discountPercent?: number;
  concertEventId?: string | null;
  cutId?: string;
  colorId?: string | null;
  sizeIds?: string[];
  imageUrl?: string | null;
}

export interface UpdateProductDiscountInput {
  discountPercent?: number;
  promotionalPrice?: number | null;
}

export interface ProductRepository {
  save(product: ProductEntity, sizeIds: string[]): Promise<ProductEntity>;
  findAllActive(): Promise<ProductEntity[]>;
  findBestSellers(limit?: number): Promise<ProductEntity[]>;
  findById(id: string): Promise<ProductEntity | null>;
  updateById(id: string, input: UpdateProductInput): Promise<ProductEntity>;
  updateDiscount(id: string, input: number | UpdateProductDiscountInput): Promise<ProductEntity>;
  deleteById(id: string): Promise<void>;
}
