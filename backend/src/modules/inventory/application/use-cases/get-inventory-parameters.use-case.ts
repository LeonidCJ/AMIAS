import { Inject, Injectable } from '@nestjs/common';
import {
  INVENTORY_REPOSITORY,
  InventoryRepository,
  TextileColorParameter,
  TextileCutParameter,
  TextileSizeParameter,
} from '../../domain/inventory.repository';

/**
 * Caso de uso TR-038:
 * Provee las listas de parámetros maestros (Cortes, Colores Reactivos y Tallas)
 * para poblar los selectores dinámicos del formulario de ingreso de lotes.
 */
@Injectable()
export class GetInventoryParametersUseCase {
  constructor(
    @Inject(INVENTORY_REPOSITORY)
    private readonly inventoryRepository: InventoryRepository,
  ) {}

  async getCuts(): Promise<TextileCutParameter[]> {
    return this.inventoryRepository.findAllCuts();
  }

  async getColors(): Promise<TextileColorParameter[]> {
    return this.inventoryRepository.findAllColors();
  }

  async getSizes(): Promise<TextileSizeParameter[]> {
    return this.inventoryRepository.findAllSizes();
  }
}
