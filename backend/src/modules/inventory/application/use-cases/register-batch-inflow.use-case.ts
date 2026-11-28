import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import {
  INVENTORY_REPOSITORY,
  InventoryRepository,
  RegisterBatchInflowOutput,
} from '../../domain/inventory.repository';
import { CreateBatchInflowDto } from '../dtos/create-batch-inflow.dto';

/**
 * Caso de uso TR-039:
 * Registra un lote de ingreso de prendas lisas y ejecuta la suma atómica (ACID)
 * sobre las existencias de `inventory_stocks`.
 */
@Injectable()
export class RegisterBatchInflowUseCase {
  constructor(
    @Inject(INVENTORY_REPOSITORY)
    private readonly inventoryRepository: InventoryRepository,
  ) {}

  async execute(dto: CreateBatchInflowDto): Promise<RegisterBatchInflowOutput> {
    const cleanBatchNumber = dto.batchNumber.trim().toUpperCase();
    const cleanSupplier = dto.supplier.trim();
    const cleanNotes = dto.notes?.trim() || undefined;

    if (!cleanBatchNumber) {
      throw new BadRequestException('El código de lote (batchNumber) no puede estar vacío.');
    }
    if (!cleanSupplier) {
      throw new BadRequestException('El proveedor textil (supplier) no puede estar vacío.');
    }
    if (!Array.isArray(dto.items) || dto.items.length === 0) {
      throw new BadRequestException('El lote debe contener al menos 1 ítem de prenda lisa.');
    }

    // Validar que no existan combinaciones (cutId + colorId + sizeId) repetidas dentro del mismo lote
    const seenKeys = new Set<string>();
    for (let i = 0; i < dto.items.length; i++) {
      const item = dto.items[i];
      if (!item.cutId || !item.colorId || !item.sizeId) {
        throw new BadRequestException(
          `La línea #${i + 1} del lote debe especificar corte (cutId), color (colorId) y talla (sizeId).`,
        );
      }
      if (!Number.isInteger(item.quantity) || item.quantity < 1) {
        throw new BadRequestException(
          `La línea #${i + 1} del lote debe tener una cantidad entera mayor o igual a 1.`,
        );
      }

      const compositeKey = `${item.cutId}::${item.colorId}::${item.sizeId}`;
      if (seenKeys.has(compositeKey)) {
        throw new BadRequestException(
          `Combinación duplicada en el mismo lote (línea #${i + 1}). Agrupa las cantidades del mismo corte, color y talla en una sola línea.`,
        );
      }
      seenKeys.add(compositeKey);
    }

    return this.inventoryRepository.registerBatchInflowTransaction({
      batchNumber: cleanBatchNumber,
      supplier: cleanSupplier,
      notes: cleanNotes,
      items: dto.items.map((item) => ({
        cutId: item.cutId,
        colorId: item.colorId,
        sizeId: item.sizeId,
        quantity: item.quantity,
        unitCost: item.unitCost,
      })),
    });
  }
}
