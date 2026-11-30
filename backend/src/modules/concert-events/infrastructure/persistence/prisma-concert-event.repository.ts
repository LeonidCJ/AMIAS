import { Injectable } from '@nestjs/common';
import { ConcertEventRepository, UpdateConcertEventInput } from '../../domain/concert-event.repository';
import { ConcertEventEntity, EventCategoryType } from '../../domain/concert-event.entity';
import { PrismaService } from '../../../../prisma/prisma.service';
import { VenueCapacity } from '../../../../core/value-objects/venue-capacity.vo';

@Injectable()
export class PrismaConcertEventRepository implements ConcertEventRepository {
  constructor(private readonly prisma: PrismaService) {}

  async save(event: ConcertEventEntity): Promise<ConcertEventEntity> {
    const record = await this.prisma.concertEvent.create({
      data: {
        name: event.name,
        eventType: event.eventType,
        venue: event.venue,
        capacity: event.capacity ? event.capacity.getValue() : null,
        rate: event.rate,
        eventDate: event.eventDate,
      },
    });
    return this.toDomain(record);
  }

  async updateById(id: string, input: UpdateConcertEventInput): Promise<ConcertEventEntity> {
    const record = await this.prisma.concertEvent.update({
      where: { id },
      data: {
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.eventType !== undefined ? { eventType: input.eventType } : {}),
        ...(input.venue !== undefined ? { venue: input.venue } : {}),
        ...(input.capacity !== undefined ? { capacity: input.capacity } : {}),
        ...(input.rate !== undefined ? { rate: input.rate } : {}),
        ...(input.eventDate !== undefined ? { eventDate: input.eventDate } : {}),
      },
    });
    return this.toDomain(record);
  }

  async findAllOrderedByDate(): Promise<ConcertEventEntity[]> {
    const records = await this.prisma.concertEvent.findMany({
      where: { isArchived: false },
      orderBy: [{ eventType: 'asc' }, { eventDate: 'asc' }, { createdAt: 'desc' }],
    });
    return records.map((r) => this.toDomain(r));
  }

  async findById(id: string): Promise<ConcertEventEntity | null> {
    const record = await this.prisma.concertEvent.findUnique({ where: { id } });
    if (!record) return null;
    return this.toDomain(record);
  }

  async deleteById(id: string): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      const [snapshotCount, orderItemsCount] = await Promise.all([
        tx.salesSnapshot.count({ where: { concertEventId: id } }),
        tx.orderItem.count({ where: { product: { concertEventId: id } } }),
      ]);

      if (snapshotCount > 0 || orderItemsCount > 0) {
        await tx.product.updateMany({ where: { concertEventId: id }, data: { isActive: false } });
        await tx.concertEvent.update({ where: { id }, data: { isArchived: true } });
        return;
      }

      await tx.productSize.deleteMany({ where: { product: { concertEventId: id } } });
      await tx.product.deleteMany({ where: { concertEventId: id } });
      await tx.concertEvent.delete({ where: { id } });
    });
  }

  private toDomain(record: any): ConcertEventEntity {
    const eventType: EventCategoryType =
      record.eventType === 'SPECIAL_EVENT' ? 'SPECIAL_EVENT' : 'CONCERT';
    return new ConcertEventEntity(
      record.id,
      record.name,
      record.venue ?? null,
      typeof record.capacity === 'number' && record.capacity > 0
        ? new VenueCapacity(record.capacity)
        : null,
      record.rate,
      record.eventDate ?? null,
      record.createdAt,
      eventType,
    );
  }
}
