import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { JwtAuthGuard } from '../../auth/infrastructure/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/infrastructure/guards/roles.guard';
import { Roles } from '../../auth/infrastructure/decorators/roles.decorator';
import { UserRole } from '../../auth/domain/user.entity';
import { GetFinanceDashboardUseCase } from '../application/use-cases/get-finance-dashboard.use-case';
import { ManageFinanceEntriesUseCase } from '../application/use-cases/manage-finance-entries.use-case';
import { FinanceQueryDto } from '../application/dtos/finance-query.dto';
import { CreateFinanceEntryDto } from '../application/dtos/create-finance-entry.dto';

@Controller('finance')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class FinanceController {
  constructor(
    private readonly getFinanceDashboardUseCase: GetFinanceDashboardUseCase,
    private readonly manageFinanceEntriesUseCase: ManageFinanceEntriesUseCase,
  ) {}

  @Get('summary')
  async getSummary(@Query() query: FinanceQueryDto) {
    return this.getFinanceDashboardUseCase.execute({
      period: query.period,
      from: query.from,
      to: query.to,
    });
  }

  @Get('entries')
  async listEntries(@Query() query: FinanceQueryDto) {
    const entries = await this.manageFinanceEntriesUseCase.list({
      period: query.period,
      from: query.from,
      to: query.to,
      type: query.type,
    });
    return { entries };
  }

  @Post('entries')
  @HttpCode(HttpStatus.CREATED)
  async createEntry(
    @Body() dto: CreateFinanceEntryDto,
    @Req() req: Request & { user?: { userId: string } },
  ) {
    const entry = await this.manageFinanceEntriesUseCase.create(
      dto,
      req.user?.userId,
    );
    return {
      message:
        entry.type === 'INCOME'
          ? 'Ingreso manual registrado correctamente.'
          : 'Gasto operativo registrado correctamente.',
      entry,
    };
  }

  @Delete('entries/:id')
  async deleteEntry(@Param('id') id: string) {
    const result = await this.manageFinanceEntriesUseCase.delete(id);
    return {
      message: 'Movimiento financiero eliminado correctamente.',
      ...result,
    };
  }

  @Get('export.csv')
  async exportCsv(@Query() query: FinanceQueryDto, @Res() res: Response) {
    const { filename, csv } = await this.manageFinanceEntriesUseCase.exportCsv({
      period: query.period,
      from: query.from,
      to: query.to,
    });

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.status(HttpStatus.OK).send(csv);
  }
}
