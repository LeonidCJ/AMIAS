import { IsOptional, IsString } from 'class-validator';

export class StockQueryDto {
  @IsOptional()
  @IsString()
  cutId?: string;

  @IsOptional()
  @IsString()
  colorId?: string;

  @IsOptional()
  @IsString()
  isCritical?: string;
}
