import { ConcertEventEntity, EventCategoryType } from './concert-event.entity';

export const CONCERT_EVENT_REPOSITORY = 'CONCERT_EVENT_REPOSITORY';

export interface UpdateConcertEventInput {
  name?: string;
  eventType?: EventCategoryType;
  venue?: string | null;
  capacity?: number | null;
  rate?: number;
  eventDate?: Date | null;
}

export interface ConcertEventRepository {
  save(event: ConcertEventEntity): Promise<ConcertEventEntity>;
  updateById(id: string, input: UpdateConcertEventInput): Promise<ConcertEventEntity>;
  findAllOrderedByDate(): Promise<ConcertEventEntity[]>;
  findById(id: string): Promise<ConcertEventEntity | null>;
  deleteById(id: string): Promise<void>;
}
