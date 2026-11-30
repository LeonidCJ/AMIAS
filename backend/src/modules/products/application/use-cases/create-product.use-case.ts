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
          ? [{ colorId: dto.colorId, imageUrl: dto.imageUrl || null }]
          : [];

    const seenColors = new Set<string>();
    const resolvedColorVariants = rawVariants.filter((v) => {
      if (!v.colorId || seenColors.has(v.colorId)) return false;
      seenColors.add(v.colorId);
      return true;
    });

    const primaryCutId = dto.cutId && resolvedCutIds.includes(dto.cutId) ? dto.cutId : resolvedCutIds[0];
    const primaryColorId = dto.colorId ?? resolvedColorVariants[0]?.colorId ?? null;
    const primaryImageUrl = dto.imageUrl || resolvedColorVariants.find((v) => v.imageUrl)?.imageUrl || null;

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
    );

    return this.productRepository.save(product, dto.sizeIds, {
      cutIds: resolvedCutIds,
      colorVariants: resolvedColorVariants,
    });
  }
}
