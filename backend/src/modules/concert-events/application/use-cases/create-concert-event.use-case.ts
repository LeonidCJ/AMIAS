import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { CONCERT_EVENT_REPOSITORY, ConcertEventRepository } from '../../domain/concert-event.repository';
import { ConcertEventEntity, EventCategoryType } from '../../domain/concert-event.entity';
import { VenueCapacity } from '../../../../core/value-objects/venue-capacity.vo';

@Injectable()
export class CreateConcertEventUseCase {
  constructor(
    @Inject(CONCERT_EVENT_REPOSITORY)
    private readonly concertEventRepository: ConcertEventRepository,
  ) {}

  async execute(
    name: string,
    venue?: string | null,
    capacity?: number | null,
    rate?: number,
    eventDate?: Date | null,
    eventType: EventCategoryType = 'CONCERT',
  ): Promise<ConcertEventEntity> {
    const isSpecial = eventType === 'SPECIAL_EVENT';
    const venueCapacity = isSpecial
      ? null
      : new VenueCapacity(typeof capacity === 'number' ? capacity : 0);

    const event = new ConcertEventEntity(
      '',
      name.trim(),
      isSpecial ? null : (venue?.trim() || null),
      venueCapacity,
      rate || 0.004,
      isSpecial ? null : (eventDate ?? null),
      new Date(),
      eventType,
    );
    return this.concertEventRepository.save(event);
  }

  async update(
    id: string,
    input: {
      name?: string;
      eventType?: EventCategoryType;
      venue?: string | null;
      capacity?: number | null;
      rate?: number;
      eventDate?: Date | null;
    },
  ): Promise<ConcertEventEntity> {
    const existing = await this.concertEventRepository.findById(id);
    if (!existing) {
      throw new NotFoundException(`El evento con ID '${id}' no fue encontrado.`);
    }

    const nextType = input.eventType || existing.eventType;
    const isSpecial = nextType === 'SPECIAL_EVENT';
    const nextName = input.name !== undefined ? input.name.trim() : existing.name;
    const nextVenue = isSpecial
      ? null
      : input.venue !== undefined
        ? (input.venue?.trim() || null)
        : existing.venue;
    const nextCapacityNum = isSpecial
      ? null
      : input.capacity !== undefined
        ? input.capacity
        : existing.capacity?.getValue() ?? null;
    const nextDate = isSpecial
      ? null
      : input.eventDate !== undefined
        ? input.eventDate
        : existing.eventDate;

    // Validate domain invariants before updating
    new ConcertEventEntity(
      existing.id,
      nextName,
      nextVenue,
      nextCapacityNum != null ? new VenueCapacity(nextCapacityNum) : null,
      input.rate ?? existing.rate,
      nextDate,
      existing.createdAt,
      nextType,
    );

    return this.concertEventRepository.updateById(id, {
      name: nextName,
      eventType: nextType,
      venue: nextVenue,
      capacity: nextCapacityNum,
      rate: input.rate ?? existing.rate,
      eventDate: nextDate,
    });
  }
}
