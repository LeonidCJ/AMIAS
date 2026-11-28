import { Injectable } from '@nestjs/common';
import { ConcertEventRepository } from '../../domain/concert-event.repository';
import { ConcertEventEntity } from '../../domain/concert-event.entity';
import { PrismaService } from '../../../../prisma/prisma.service';
import { VenueCapacity } from '../../../../core/value-objects/venue-capacity.vo';

@Injectable()
export class PrismaConcertEventRepository implements ConcertEventRepository {
  constructor(private readonly prisma: PrismaService) {}

  async save(event: ConcertEventEntity): Promise<ConcertEventEntity> {
    const record = await this.prisma.concertEvent.create({
      data: {
        name: event.name,
        venue: event.venue,
        capacity: event.capacity.getValue(),
        rate: event.rate,
        eventDate: event.eventDate,
      },
    });
    return this.toDomain(record);
  }

  async findAllOrderedByDate(): Promise<ConcertEventEntity[]> {
    const records = await this.prisma.concertEvent.findMany({
      where: { isArchived: false },
      orderBy: { eventDate: 'asc' },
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
    return new ConcertEventEntity(
      record.id,
      record.name,
      record.venue,
      new VenueCapacity(record.capacity),
      record.rate,
      record.eventDate,
      record.createdAt,
    );
  }
}
