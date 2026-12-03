import { Inject, Injectable } from '@nestjs/common';
import { DomainException } from '../../../../core/exceptions/domain.exception';
import { PRODUCT_REPOSITORY, ProductRepository } from '../../domain/product.repository';
import { ProductEntity } from '../../domain/product.entity';
import { CreateProductDto } from '../dtos/create-product.dto';

@Injectable()
export class CreateProductUseCase {
  constructor(
    @Inject(PRODUCT_REPOSITORY)
    private readonly productRepository: ProductRepository,
  ) {}

  async execute(dto: CreateProductDto): Promise<ProductEntity> {
    const resolvedCutIds = Array.from(
      new Set([...(dto.cutIds || []), ...(dto.cutId ? [dto.cutId] : [])].filter(Boolean)),
    );
    if (resolvedCutIds.length === 0) {
      throw new DomainException('Debes seleccionar al menos un Corte / Silueta textil.');
    }

    const rawVariants =
      dto.colorVariants && dto.colorVariants.length > 0
        ? dto.colorVariants
        : dto.colorId
          ? [{ colorId: dto.colorId, imageUrl: dto.imageUrl || null, galleryImages: dto.galleryImages || [] }]
          : [];

    const seenColors = new Set<string>();
    const resolvedColorVariants = rawVariants
      .filter((v) => {
        if (!v.colorId || seenColors.has(v.colorId)) return false;
        seenColors.add(v.colorId);
        return true;
      })
      .map((v) => {
        const cleanGallery = Array.from(
          new Set((v.galleryImages || []).map((u) => u.trim()).filter(Boolean)),
        );
        const primary = cleanGallery[0] || v.imageUrl?.trim() || null;
        return {
          colorId: v.colorId,
          imageUrl: primary,
          galleryImages: cleanGallery.length > 0 ? cleanGallery : primary ? [primary] : [],
        };
      });

    const cleanProductGallery = Array.from(
      new Set((dto.galleryImages || []).map((u) => u.trim()).filter(Boolean)),
    );
    const primaryCutId = dto.cutId && resolvedCutIds.includes(dto.cutId) ? dto.cutId : resolvedCutIds[0];
    const primaryColorId = dto.colorId ?? resolvedColorVariants[0]?.colorId ?? null;
    const primaryImageUrl =
      cleanProductGallery[0] ||
      dto.imageUrl?.trim() ||
      resolvedColorVariants.find((v) => v.imageUrl)?.imageUrl ||
      null;
    const finalProductGallery =
      cleanProductGallery.length > 0 ? cleanProductGallery : dto.imageUrl?.trim() ? [dto.imageUrl.trim()] : [];

    const product = new ProductEntity(
      '',
      dto.name,
      dto.description || null,
      dto.basePrice,
      dto.concertEventId?.trim() || null,
      primaryCutId,
      dto.sizeIds,
      primaryImageUrl,
      true,
      new Date(),
      new Date(),
      undefined,
      undefined,
      undefined,
      dto.discountPercent ?? 0,
      0,
      primaryColorId,
      undefined,
      null,
      undefined,
      undefined,
      finalProductGallery,
    );

    return this.productRepository.save(product, dto.sizeIds, {
      cutIds: resolvedCutIds,
      colorVariants: resolvedColorVariants,
      galleryImages: finalProductGallery,
    });
  }
}
