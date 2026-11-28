import { Inject, Injectable } from '@nestjs/common';
import {
  TEXTILE_CUT_REPOSITORY,
  TextileCutRepository,
} from '../../domain/textile-cut.repository';

@Injectable()
export class ReplenishStockUseCase {
  constructor(
    @Inject(TEXTILE_CUT_REPOSITORY)
    private readonly cutRepository: TextileCutRepository,
  ) {}

  async execute(cutId: string, colorId: string, sizeId: string, quantity: number) {
    return this.cutRepository.replenishStock(cutId, colorId, sizeId, quantity);
  }
}
