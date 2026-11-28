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
    isActive: product.isActive,
    createdAt: product.createdAt,
    concertEvent: product.concertEvent,
    cut: product.cut,
    color: product.color,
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

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async create(@Body() dto: CreateProductDto) {
    const resolvedImageUrl =
      dto.imageUrl && this.mediaService
        ? (await this.mediaService.uploadPublicCatalogImage(dto.imageUrl)) ?? dto.imageUrl
        : dto.imageUrl;
    const product = await this.createProductUseCase.execute({
      ...dto,
      imageUrl: resolvedImageUrl || undefined,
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
    if (!product) {
      throw new NotFoundException('Prenda no encontrada.');
    }
    return serializeProduct(product);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async update(@Param('id') id: string, @Body() dto: UpdateProductDto) {
    const nextImageUrl =
      dto.imageUrl === ''
        ? null
        : dto.imageUrl && this.mediaService
          ? await this.mediaService.uploadPublicCatalogImage(dto.imageUrl)
          : dto.imageUrl;
    const updated = await this.productRepository.updateById(id, {
      name: dto.name,
      description: dto.description,
      basePrice: dto.basePrice,
      discountPercent: dto.discountPercent,
      concertEventId: dto.concertEventId === '' ? null : dto.concertEventId,
      cutId: dto.cutId,
      colorId: dto.colorId === '' ? null : dto.colorId,
      sizeIds: dto.sizeIds,
      imageUrl: nextImageUrl,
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
    await this.productRepository.deleteById(id);

    return {
      message: 'Prenda eliminada exitosamente del catálogo.',
    };
  }
}
