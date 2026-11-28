import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { TEXTILE_SIZE_REPOSITORY, TextileSizeRepository } from '../../domain/textile-size.repository';
import { TextileSizeEntity } from '../../domain/textile-size.entity';

@Injectable()
export class CreateTextileSizeUseCase {
  constructor(
    @Inject(TEXTILE_SIZE_REPOSITORY)
    private readonly sizeRepository: TextileSizeRepository,
  ) {}

  async execute(label: string, chestCm: number, lengthCm: number, shoulderCm: number, heightRef?: string): Promise<TextileSizeEntity> {
    const cleanLabel = label.trim().toUpperCase();
    if (!cleanLabel) {
      throw new BadRequestException('La etiqueta de talla no puede estar vacía.');
    }
    const size = new TextileSizeEntity('', cleanLabel, chestCm, lengthCm, shoulderCm, heightRef?.trim() || null, new Date());
    return this.sizeRepository.save(size);
  }
}
