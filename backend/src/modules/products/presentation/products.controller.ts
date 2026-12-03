import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  NotFoundException,
  Optional,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CloudinaryMediaService } from '../../../core/storage/cloudinary-media.service';
import { CreateProductDto, UpdateProductDto } from '../application/dtos/create-product.dto';
import { UpdateProductDiscountDto } from '../application/dtos/update-product-discount.dto';
import { CreateProductUseCase } from '../application/use-cases/create-product.use-case';
import { ListActiveProductsUseCase } from '../application/use-cases/list-active-products.use-case';
import { JwtAuthGuard } from '../../auth/infrastructure/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/infrastructure/guards/roles.guard';
import { Roles } from '../../auth/infrastructure/decorators/roles.decorator';
import { UserRole } from '../../auth/domain/user.entity';
import { PRODUCT_REPOSITORY, ProductRepository } from '../domain/product.repository';
import { ProductEntity } from '../domain/product.entity';

function serializeProduct(product: ProductEntity) {
  return {
    id: product.id,
    name: product.name,
    description: product.description,
    basePrice: product.basePrice,
    discountPercent: product.discountPercent,
    promotionalPrice: product.promotionalPrice ?? null,
    effectivePrice: product.getEffectivePrice(),
    soldUnits: product.soldUnits,
    concertEventId: product.concertEventId,
    cutId: product.cutId,
    colorId: product.colorId ?? null,
    imageUrl: product.imageUrl,
    galleryImages:
      product.galleryImages && product.galleryImages.length > 0
        ? product.galleryImages
        : product.imageUrl
          ? [product.imageUrl]
          : [],
    isActive: product.isActive,
    createdAt: product.createdAt,
    concertEvent: product.concertEvent,
    cut: product.cut,
    cuts: product.cuts && product.cuts.length > 0 ? product.cuts : product.cut ? [product.cut] : [],
    color: product.color,
    colorVariants:
      product.colorVariants && product.colorVariants.length > 0
        ? product.colorVariants.map((v) => ({
            ...v,
            galleryImages:
              v.galleryImages && v.galleryImages.length > 0
                ? v.galleryImages
                : v.imageUrl
                  ? [v.imageUrl]
                  : [],
          }))
        : product.color
          ? [
              {
                colorId: product.color.id,
                color: product.color,
                imageUrl: product.imageUrl,
                galleryImages: product.imageUrl ? [product.imageUrl] : [],
                sortOrder: 0,
              },
            ]
          : [],
    sizes: product.sizes,
  };
}

@Controller('products')
export class ProductsController {
  constructor(
    private readonly createProductUseCase: CreateProductUseCase,
    private readonly listActiveProductsUseCase: ListActiveProductsUseCase,
    @Inject(PRODUCT_REPOSITORY)
    private readonly productRepository: ProductRepository,
    @Optional()
    private readonly mediaService?: CloudinaryMediaService,
  ) {}

  private async resolveImageList(images?: string[]): Promise<string[]> {
    if (!images || images.length === 0) return [];
    const unique = Array.from(new Set(images.map((u) => u.trim()).filter(Boolean)));
    const uploaded = await Promise.all(
      unique.map(async (raw) => {
        if (!this.mediaService) return raw;
        return (await this.mediaService.uploadPublicCatalogImage(raw)) ?? raw;
      }),
    );
    return Array.from(new Set(uploaded.filter((u): u is string => Boolean(u))));
  }

  private async resolveVariantImages(
    variants?: { colorId: string; imageUrl?: string | null; galleryImages?: string[] }[],
  ) {
    if (!variants || variants.length === 0) return variants;
    return Promise.all(
      variants.map(async (variant) => {
        const rawList =
          variant.galleryImages && variant.galleryImages.length > 0
            ? variant.galleryImages
            : variant.imageUrl?.trim()
              ? [variant.imageUrl.trim()]
              : [];
        const resolvedGallery = await this.resolveImageList(rawList);
        return {
          colorId: variant.colorId,
          imageUrl: resolvedGallery[0] ?? null,
          galleryImages: resolvedGallery,
        };
      }),
    );
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async create(@Body() dto: CreateProductDto) {
    const resolvedVariants = await this.resolveVariantImages(dto.colorVariants);
    const rawGeneralList =
      dto.galleryImages && dto.galleryImages.length > 0
        ? dto.galleryImages
        : dto.imageUrl?.trim()
          ? [dto.imageUrl.trim()]
          : [];
    const resolvedGallery = await this.resolveImageList(rawGeneralList);
    const resolvedImageUrl =
      resolvedGallery[0] || resolvedVariants?.find((v) => v.imageUrl)?.imageUrl || undefined;

    const product = await this.createProductUseCase.execute({
      ...dto,
      imageUrl: resolvedImageUrl,
      galleryImages: resolvedGallery,
      colorVariants: resolvedVariants,
    });
    return {
      message: 'Product published successfully',
      product: serializeProduct(product),
    };
  }

  @Get()
  async findAll() {
    const products = await this.listActiveProductsUseCase.execute();
    return products.map(serializeProduct);
  }

  @Get('best-sellers')
  async findBestSellers(@Query('limit') limit?: string) {
    const parsed = Math.min(12, Math.max(1, Number(limit) || 3));
    const bestSellers = await this.productRepository.findBestSellers(parsed);
    return bestSellers.map(serializeProduct);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const product = await this.productRepository.findById(id);
    if (!product || !product.isActive) {
      throw new NotFoundException('Prenda no encontrada.');
    }
    return serializeProduct(product);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async update(@Param('id') id: string, @Body() dto: UpdateProductDto) {
    const resolvedVariants = await this.resolveVariantImages(dto.colorVariants);
    const hasGalleryUpdate = dto.galleryImages !== undefined;
    const resolvedGallery = hasGalleryUpdate
      ? await this.resolveImageList(dto.galleryImages)
      : dto.imageUrl !== undefined
        ? dto.imageUrl
          ? await this.resolveImageList([dto.imageUrl])
          : []
        : undefined;
    const primaryVariantImg = resolvedVariants?.find((v) => v.imageUrl)?.imageUrl;
    const nextImageUrl =
      resolvedGallery !== undefined
        ? resolvedGallery[0] || primaryVariantImg || null
        : primaryVariantImg;

    const updated = await this.productRepository.updateById(id, {
      name: dto.name,
      description: dto.description,
      basePrice: dto.basePrice,
      discountPercent: dto.discountPercent,
      concertEventId: dto.concertEventId === '' ? null : dto.concertEventId,
      cutId: dto.cutId ?? dto.cutIds?.[0],
      cutIds: dto.cutIds,
      colorId: dto.colorId === '' ? null : (dto.colorId ?? resolvedVariants?.[0]?.colorId),
      colorVariants: resolvedVariants,
      sizeIds: dto.sizeIds,
      imageUrl: nextImageUrl,
      ...(resolvedGallery !== undefined ? { galleryImages: resolvedGallery } : {}),
    });
    return {
      message: `¡Prenda '${updated.name}' actualizada correctamente!`,
      product: serializeProduct(updated),
    };
  }

  @Patch(':id/discount')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async updateDiscount(
    @Param('id') id: string,
    @Body() dto: UpdateProductDiscountDto,
  ) {
    const updated = await this.productRepository.updateDiscount(id, {
      discountPercent: dto.discountPercent,
      promotionalPrice: dto.promotionalPrice,
    });
    return {
      message:
        updated.discountPercent > 0
          ? updated.promotionalPrice
            ? `Precio promocional S/ ${updated.promotionalPrice.toFixed(2)} (-${updated.discountPercent}%) aplicado.`
            : `Descuento del ${updated.discountPercent}% aplicado al producto.`
          : 'Descuento removido del producto.',
      product: serializeProduct(updated),
    };
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async delete(@Param('id') id: string) {
    const result = await this.productRepository.deleteById(id);

    return {
      mode: result.mode,
      message:
        result.mode === 'archived'
          ? `Prenda '${result.productName}' retirada del catálogo y tienda (respaldada internamente para conservar tu historial de entregas).`
          : `Prenda '${result.productName}' eliminada definitivamente del catálogo.`,
    };
  }
}
