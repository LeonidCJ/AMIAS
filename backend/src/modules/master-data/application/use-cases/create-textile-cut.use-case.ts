import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { TEXTILE_CUT_REPOSITORY, TextileCutRepository } from '../../domain/textile-cut.repository';
import { TextileCutEntity } from '../../domain/textile-cut.entity';
import { FabricGsm } from '../../../../core/value-objects/fabric-gsm.vo';

@Injectable()
export class CreateTextileCutUseCase {
  constructor(
    @Inject(TEXTILE_CUT_REPOSITORY)
    private readonly cutRepository: TextileCutRepository,
  ) {}

  async execute(name: string, grammageGsm: number, description?: string, basePrice = 55): Promise<TextileCutEntity> {
    const cleanName = name.trim();
    if (!cleanName) {
      throw new BadRequestException('El nombre de la silueta no puede estar vacío.');
    }
    const gsm = new FabricGsm(grammageGsm);
    const cut = new TextileCutEntity('', cleanName, gsm, description?.trim() || null, new Date(), basePrice);
    return this.cutRepository.save(cut);
  }
}
