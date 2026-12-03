import { DomainException } from '../../../core/exceptions/domain.exception';

export interface ProductSizeRelation {
  sizeId: string;
  label?: string;
  chestCm?: number;
  lengthCm?: number;
}

export interface ConcertEventRelation {
  id: string;
  name: string;
  eventType?: 'CONCERT' | 'SPECIAL_EVENT';
  venue: string | null;
}

export interface TextileCutRelation {
  id: string;
  name: string;
  grammageGsm: number;
}

export interface TextileColorRelation {
  id: string;
  name: string;
  hexCode: string;
}

export interface ProductColorVariantRelation {
  id?: string;
  colorId: string;
  imageUrl: string | null;
  galleryImages?: string[];
  sortOrder: number;
  color?: TextileColorRelation;
}

export class ProductEntity {
  constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly description: string | null,
    public readonly basePrice: number,
    public readonly concertEventId: string | null,
    public readonly cutId: string,
    public readonly sizeIds: string[],
    public readonly imageUrl: string | null,
    public readonly isActive: boolean,
    public readonly createdAt: Date,
    public readonly updatedAt: Date,
    public readonly concertEvent?: ConcertEventRelation,
    public readonly cut?: TextileCutRelation,
    public readonly sizes?: ProductSizeRelation[],
    public readonly discountPercent: number = 0,
    public readonly soldUnits: number = 0,
    public readonly colorId?: string | null,
    public readonly color?: TextileColorRelation,
    public readonly promotionalPrice?: number | null,
    public readonly cuts?: TextileCutRelation[],
    public readonly colorVariants?: ProductColorVariantRelation[],
    public readonly galleryImages: string[] = [],
  ) {
    if (!name || name.trim() === '') {
      throw new DomainException('Product name cannot be empty.');
    }
    if (basePrice <= 0) {
      throw new DomainException(`Invalid product price: ${basePrice}. Price in PEN must be greater than zero.`);
    }
    if (!Number.isFinite(discountPercent) || discountPercent < 0 || discountPercent > 90) {
      throw new DomainException('El porcentaje de descuento debe estar entre 0 y 90.');
    }
    if (!cutId || cutId.trim() === '') {
      throw new DomainException('Product must be associated with a valid Textile Cut/Silhouette.');
    }
  }

  getEffectivePrice(): number {
    if (
      this.promotionalPrice !== undefined &&
      this.promotionalPrice !== null &&
      this.promotionalPrice > 0 &&
      this.promotionalPrice < this.basePrice
    ) {
      return Number(this.promotionalPrice.toFixed(2));
    }
    if (this.discountPercent <= 0) return Number(this.basePrice.toFixed(2));
    return Number((this.basePrice * (1 - this.discountPercent / 100)).toFixed(2));
  }
}
