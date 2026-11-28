import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { OrderStatus } from '../../domain/order.entity';

export class UpdateOrderStatusDto {
  @IsEnum(OrderStatus, { message: 'Estado de orden no válido.' })
  status!: OrderStatus;

  @IsOptional()
  @IsString({ message: 'La razón debe ser texto.' })
  @MaxLength(500, { message: 'La razón no puede superar 500 caracteres.' })
  reason?: string;
}
