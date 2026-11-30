import { VenueCapacity } from '../../../core/value-objects/venue-capacity.vo';
import { DomainException } from '../../../core/exceptions/domain.exception';

export type EventCategoryType = 'CONCERT' | 'SPECIAL_EVENT';

export class ConcertEventEntity {
  constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly venue: string | null,
    public readonly capacity: VenueCapacity | null,
    public readonly rate: number,
    public readonly eventDate: Date | null,
    public readonly createdAt: Date,
    public readonly eventType: EventCategoryType = 'CONCERT',
  ) {
    if (!name || name.trim() === '') {
      throw new DomainException('El nombre del evento no puede estar vacío.');
    }
    if (eventType === 'CONCERT') {
      if (!venue || venue.trim() === '') {
        throw new DomainException('El recinto o estadio del concierto es obligatorio.');
      }
      if (!capacity) {
        throw new DomainException('El aforo del recinto es obligatorio para conciertos.');
      }
      if (!eventDate) {
        throw new DomainException('La fecha del concierto es obligatoria.');
      }
    }
  }
}
