import {
  Body,
  Controller,
  Get,
  Header,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { GetStockMonitorUseCase } from '../application/use-cases/get-stock-monitor.use-case';
import { RegisterBatchInflowUseCase } from '../application/use-cases/register-batch-inflow.use-case';
import { GetInventoryParametersUseCase } from '../application/use-cases/get-inventory-parameters.use-case';
import { CalculateConcertDeficitUseCase } from '../application/use-cases/calculate-concert-deficit.use-case';
import {
  ExportSalesDatasetUseCase,
  GenerateSalesSnapshotUseCase,
} from '../application/use-cases/sales-snapshot.use-cases';
import { CreateBatchInflowDto } from '../application/dtos/create-batch-inflow.dto';
import { StockQueryDto } from '../application/dtos/stock-query.dto';
import { ConcertDeficitQueryDto } from '../application/dtos/concert-deficit-query.dto';
import { CreateSalesSnapshotDto } from '../application/dtos/create-sales-snapshot.dto';
import { JwtAuthGuard } from '../../auth/infrastructure/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/infrastructure/guards/roles.guard';
import { Roles } from '../../auth/infrastructure/decorators/roles.decorator';
import { UserRole } from '../../auth/domain/user.entity';

@Controller('inventory')
export class InventoryController {
  constructor(
    private readonly getStockMonitorUseCase: GetStockMonitorUseCase,
    private readonly registerBatchInflowUseCase: RegisterBatchInflowUseCase,
    private readonly getInventoryParametersUseCase: GetInventoryParametersUseCase,
    private readonly calculateConcertDeficitUseCase: CalculateConcertDeficitUseCase,
    private readonly generateSalesSnapshotUseCase: GenerateSalesSnapshotUseCase,
    private readonly exportSalesDatasetUseCase: ExportSalesDatasetUseCase,
  ) {}

  @Get('stocks')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.OPERARIO)
  async getStocks(@Query() query: StockQueryDto) {
    const isCriticalFilter =
      query.isCritical === 'true'
        ? true
        : query.isCritical === 'false'
        ? false
        : undefined;

    const result = await this.getStockMonitorUseCase.execute({
      cutId: query.cutId || undefined,
      colorId: query.colorId || undefined,
      isCritical: isCriticalFilter,
    });

    return {
      summary: result.summary,
      stocks: result.stocks,
      items: result.stocks,
    };
  }

  @Post('batches')
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.OPERARIO)
  async registerBatch(@Body() dto: CreateBatchInflowDto) {
    const result = await this.registerBatchInflowUseCase.execute(dto);
    return {
      message: `Lote ${result.batch.batchNumber} registrado en transacción atómica (+${result.batch.totalUnitsAdded} prendas en ${result.batch.totalSkusUpdated} SKU).`,
      ...result,
    };
  }

  @Post('stocks')
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.OPERARIO)
  async registerBatchStocksAlias(@Body() dto: CreateBatchInflowDto) {
    return this.registerBatch(dto);
  }

  @Post('stocks/batch')
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.OPERARIO)
  async registerBatchStocksBatchAlias(@Body() dto: CreateBatchInflowDto) {
    return this.registerBatch(dto);
  }

  @Get('parameters/cuts')
  async getParameterCuts() {
    return this.getInventoryParametersUseCase.getCuts();
  }

  @Get('parameters/colors')
  async getParameterColors() {
    return this.getInventoryParametersUseCase.getColors();
  }

  @Get('parameters/sizes')
  async getParameterSizes() {
    return this.getInventoryParametersUseCase.getSizes();
  }

  @Get([
    'prediction/concert/:concertEventId/deficit',
    'predictions/concert/:concertEventId/deficit',
    'predictions/:concertEventId/deficit',
    'prediction/:concertEventId/deficit',
  ])
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.OPERARIO)
  async getConcertDeficitPrediction(
    @Param('concertEventId') concertEventId: string,
    @Query() query: ConcertDeficitQueryDto,
  ) {
    return this.calculateConcertDeficitUseCase.execute({
      concertEventId,
      cutId: query.cutId || undefined,
      colorId: query.colorId || undefined,
    });
  }

  /**
   * Congela un Snapshot Inmutable de Ventas Estructuradas al cierre del concierto.
   */
  @Post([
    'analytics/snapshots/concert/:concertEventId',
    'snapshots/concert/:concertEventId',
    'snapshots/:concertEventId',
  ])
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.OPERARIO)
  async freezeConcertSalesSnapshot(
    @Param('concertEventId') concertEventId: string,
  ) {
    const result = await this.generateSalesSnapshotUseCase.execute(
      concertEventId,
    );
    return {
      message: result.alreadyFrozen
        ? `El snapshot ${result.snapshot.snapshotCode} ya se encontraba congelado de forma inmutable.`
        : `Snapshot inmutable ${result.snapshot.snapshotCode} generado y congelado exitosamente.`,
      ...result,
    };
  }

  @Post(['analytics/snapshots', 'snapshots'])
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.OPERARIO)
  async freezeConcertSalesSnapshotFromBody(
    @Body() dto: CreateSalesSnapshotDto,
  ) {
    return this.freezeConcertSalesSnapshot(dto.concertEventId);
  }

  /**
   * Lista los Snapshots Inmutables de Ventas para calibración histórica.
   */
  @Get(['analytics/snapshots', 'snapshots'])
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async listSalesSnapshots() {
    const snapshots = await this.exportSalesDatasetUseCase.listSnapshots();
    return {
      totalSnapshots: snapshots.length,
      heuristicBaselineConversionRate: 0.004,
      empiricalSizeBaseline: { S: 0.15, M: 0.35, L: 0.35, XL: 0.15 },
      snapshots,
    };
  }

  /**
   * Exporta el dataset estructurado descargable en formato JSON ("amias_sales_dataset.json").
   */
  @Get(['analytics/dataset/export', 'dataset/export', 'sales-dataset/export'])
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Header('Content-Disposition', 'attachment; filename="amias_sales_dataset.json"')
  async exportAmiasSalesDataset() {
    return this.exportSalesDatasetUseCase.exportDataset();
  }
}
