import { Body, Controller, Delete, Get, Inject, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { CreateConcertEventDto, UpdateConcertEventDto } from '../application/dtos/create-concert-event.dto';
import { CreateConcertEventUseCase } from '../application/use-cases/create-concert-event.use-case';
import { ListActiveEventsUseCase } from '../application/use-cases/list-active-events.use-case';
import { JwtAuthGuard } from '../../auth/infrastructure/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/infrastructure/guards/roles.guard';
import { Roles } from '../../auth/infrastructure/decorators/roles.decorator';
import { UserRole } from '../../auth/domain/user.entity';
import {
  CONCERT_EVENT_REPOSITORY,
  ConcertEventRepository,
} from '../domain/concert-event.repository';

function mapEventResponse(event: any) {
  return {
    id: event.id,
    name: event.name,
    eventType: event.eventType || 'CONCERT',
    venue: event.venue ?? null,
    capacity: event.capacity ? event.capacity.getValue() : null,
    rate: event.rate,
    eventDate: event.eventDate ?? null,
    createdAt: event.createdAt,
  };
}

@Controller('concert-events')
export class ConcertEventsController {
  constructor(
    private readonly createConcertEventUseCase: CreateConcertEventUseCase,
    private readonly listActiveEventsUseCase: ListActiveEventsUseCase,
    @Inject(CONCERT_EVENT_REPOSITORY)
    private readonly concertEventRepository: ConcertEventRepository,
  ) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async create(@Body() dto: CreateConcertEventDto) {
    const event = await this.createConcertEventUseCase.execute(
      dto.name,
      dto.venue ?? null,
      dto.capacity ?? null,
      dto.rate ?? 0.004,
      dto.eventDate ? new Date(dto.eventDate) : null,
      dto.eventType || 'CONCERT',
    );
    return {
      message: 'Evento creado correctamente',
      event: mapEventResponse(event),
    };
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async update(@Param('id') id: string, @Body() dto: UpdateConcertEventDto) {
    const event = await this.createConcertEventUseCase.update(id, {
      ...(dto.name !== undefined ? { name: dto.name } : {}),
      ...(dto.eventType !== undefined ? { eventType: dto.eventType } : {}),
      ...(dto.venue !== undefined ? { venue: dto.venue } : {}),
      ...(dto.capacity !== undefined ? { capacity: dto.capacity } : {}),
      ...(dto.rate !== undefined ? { rate: dto.rate } : {}),
      ...(dto.eventDate !== undefined
        ? { eventDate: dto.eventDate ? new Date(dto.eventDate) : null }
        : {}),
    });
    return {
      message: 'Evento actualizado correctamente.',
      event: mapEventResponse(event),
    };
  }

  @Get()
  async findAll() {
    const events = await this.listActiveEventsUseCase.execute();
    return events.map(mapEventResponse);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async delete(@Param('id') id: string) {
    await this.concertEventRepository.deleteById(id);

    return {
      message: 'Concierto/Gira eliminada correctamente del sistema.',
    };
  }
}
