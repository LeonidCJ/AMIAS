import { IsOptional, IsString } from 'class-validator';

export class ConcertDeficitQueryDto {
  @IsOptional()
  @IsString()
  cutId?: string;

  @IsOptional()
  @IsString()
  colorId?: string;
}
