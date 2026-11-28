import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { CreateTextileColorDto } from '../application/dtos/create-textile-color.dto';
import { CreateTextileCutDto } from '../application/dtos/create-textile-cut.dto';
import { CreateTextileSizeDto } from '../application/dtos/create-textile-size.dto';
import { ReplenishStockDto } from '../application/dtos/replenish-stock.dto';
import {
  CreatePrintZoneDto,
  RecalculateZonePriceDto,
  UpdatePrintZoneDto,
  UpdateTextileColorDto,
  UpdateTextileCutDto,
  UpdateTextileSizeDto,
} from '../application/dtos/master-data-crud.dtos';
import { CreateTextileColorUseCase } from '../application/use-cases/create-textile-color.use-case';
import { CreateTextileCutUseCase } from '../application/use-cases/create-textile-cut.use-case';
import { CreateTextileSizeUseCase } from '../application/use-cases/create-textile-size.use-case';
import { ListMasterDataUseCase } from '../application/use-cases/list-master-data.use-case';
import { ReplenishStockUseCase } from '../application/use-cases/replenish-stock.use-case';
import { MasterDataCrudService } from '../application/use-cases/master-data-crud.service';
import { JwtAuthGuard } from '../../auth/infrastructure/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/infrastructure/guards/roles.guard';
import { Roles } from '../../auth/infrastructure/decorators/roles.decorator';
import { UserRole } from '../../auth/domain/user.entity';

@Controller('master-data')
export class MasterDataController {
  constructor(
    private readonly createColorUseCase: CreateTextileColorUseCase,
    private readonly createCutUseCase: CreateTextileCutUseCase,
    private readonly createSizeUseCase: CreateTextileSizeUseCase,
    private readonly listMasterDataUseCase: ListMasterDataUseCase,
    private readonly replenishStockUseCase: ReplenishStockUseCase,
    private readonly crudService: MasterDataCrudService,
  ) {}

  @Post('pricing/recalculate')
  @Throttle({ default: { limit: Number(process.env.THROTTLE_PRICING_LIMIT || 120), ttl: 60_000 } })
  async recalculatePrice(@Body() dto: RecalculateZonePriceDto) {
    return this.crudService.recalculatePrice(dto);
  }

  @Post('colors')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async createColor(@Body() dto: CreateTextileColorDto) {
    const color = await this.createColorUseCase.execute(dto.name, dto.hexCode);
    return {
      message: 'Color textil creado correctamente.',
      color: { id: color.id, name: color.name, hexCode: color.hexCode.getValue(), createdAt: color.createdAt },
    };
  }

  @Patch('colors/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async updateColor(@Param('id') id: string, @Body() dto: UpdateTextileColorDto) {
    const color = await this.crudService.updateColor(id, dto);
    return { message: 'Color textil actualizado.', color };
  }

  @Delete('colors/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async deleteColor(@Param('id') id: string) {
    return this.crudService.deleteColor(id);
  }

  @Post('cuts')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async createCut(@Body() dto: CreateTextileCutDto) {
    const cut = await this.createCutUseCase.execute(dto.name, dto.grammageGsm, dto.description, dto.basePrice ?? 55);
    return {
      message: 'Silueta textil creada correctamente.',
      cut: { id: cut.id, name: cut.name, grammageGsm: cut.grammageGsm.getValue(), basePrice: cut.basePrice, description: cut.description, createdAt: cut.createdAt },
    };
  }

  @Patch('cuts/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async updateCut(@Param('id') id: string, @Body() dto: UpdateTextileCutDto) {
    const cut = await this.crudService.updateCut(id, dto);
    return { message: 'Silueta textil actualizada.', cut };
  }

  @Delete('cuts/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async deleteCut(@Param('id') id: string) {
    return this.crudService.deleteCut(id);
  }

  @Post('sizes')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async createSize(@Body() dto: CreateTextileSizeDto) {
    const size = await this.createSizeUseCase.execute(dto.label, dto.chestCm, dto.lengthCm, dto.shoulderCm, dto.heightRef);
    return { message: 'Talla creada correctamente.', size };
  }

  @Patch('sizes/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async updateSize(@Param('id') id: string, @Body() dto: UpdateTextileSizeDto) {
    const size = await this.crudService.updateSize(id, dto);
    return { message: 'Talla actualizada.', size };
  }

  @Delete('sizes/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async deleteSize(@Param('id') id: string) {
    return this.crudService.deleteSize(id);
  }

  @Post('print-zones')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async createPrintZone(@Body() dto: CreatePrintZoneDto) {
    const zone = await this.crudService.createPrintZone(dto);
    return { message: 'Zona de impresión creada correctamente.', zone };
  }

  @Patch('print-zones/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async updatePrintZone(@Param('id') id: string, @Body() dto: UpdatePrintZoneDto) {
    const zone = await this.crudService.updatePrintZone(id, dto);
    return { message: 'Zona de impresión y tarifa actualizadas.', zone };
  }

  @Delete('print-zones/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async deletePrintZone(@Param('id') id: string) {
    return this.crudService.deletePrintZone(id);
  }

  @Post('inventory/replenish')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.OPERARIO)
  async replenishStock(@Body() dto: ReplenishStockDto) {
    const stock = await this.replenishStockUseCase.execute(dto.cutId, dto.colorId, dto.sizeId, dto.quantity);
    return { message: 'Stock de tela reabastecido exitosamente.', stock };
  }

  private async buildMasterPayload(includeInactiveZones: boolean) {
    const [data, printZones] = await Promise.all([
      this.listMasterDataUseCase.execute(),
      this.crudService.listPrintZones(includeInactiveZones),
    ]);
    return {
      colors: data.colors.map((c) => ({ id: c.id, name: c.name, hexCode: c.hexCode.getValue(), createdAt: c.createdAt })),
      cuts: data.cuts.map((cu) => ({ id: cu.id, name: cu.name, grammageGsm: cu.grammageGsm.getValue(), basePrice: cu.basePrice, description: cu.description, createdAt: cu.createdAt })),
      sizes: data.sizes.map((s) => ({ id: s.id, label: s.label, chestCm: s.chestCm, lengthCm: s.lengthCm, shoulderCm: s.shoulderCm, heightRef: s.heightRef, createdAt: s.createdAt })),
      printZones,
    };
  }

  @Get()
  async findAll() {
    return this.buildMasterPayload(false);
  }

  @Get('admin')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async findAllForAdmin() {
    return this.buildMasterPayload(true);
  }
}
