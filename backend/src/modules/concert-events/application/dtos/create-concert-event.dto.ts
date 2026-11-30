import {
  IsDateString,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

export class CreateConcertEventDto {
  @IsString({ message: 'El nombre del evento debe ser una cadena de texto.' })
  @IsNotEmpty({ message: 'El nombre del evento no puede estar vacío.' })
  name!: string;

  @IsOptional()
  @IsIn(['CONCERT', 'SPECIAL_EVENT'], {
    message: 'Tipo de evento inválido (CONCERT o SPECIAL_EVENT).',
  })
  eventType?: 'CONCERT' | 'SPECIAL_EVENT';

  @IsOptional()
  @IsString({ message: 'El lugar/recinto del concierto debe ser una cadena de texto.' })
  venue?: string | null;

  @IsOptional()
  @IsInt({ message: 'El aforo debe ser un número entero.' })
  @Min(1, { message: 'El aforo del recinto debe ser de al menos 1 persona.' })
  capacity?: number | null;

  @IsOptional()
  @IsNumber({}, { message: 'La tasa debe ser un número decimal válido.' })
  rate?: number;

  @IsOptional()
  @IsDateString({}, { message: 'La fecha del evento debe tener un formato ISO 8601 válido.' })
  eventDate?: string | null;
}

export class UpdateConcertEventDto {
  @IsOptional()
  @IsString({ message: 'El nombre del evento debe ser una cadena de texto.' })
  @IsNotEmpty({ message: 'El nombre del evento no puede estar vacío.' })
  name?: string;

  @IsOptional()
  @IsIn(['CONCERT', 'SPECIAL_EVENT'], {
    message: 'Tipo de evento inválido (CONCERT o SPECIAL_EVENT).',
  })
  eventType?: 'CONCERT' | 'SPECIAL_EVENT';

  @IsOptional()
  @IsString({ message: 'El lugar/recinto del concierto debe ser una cadena de texto.' })
  venue?: string | null;

  @IsOptional()
  @IsInt({ message: 'El aforo debe ser un número entero.' })
  @Min(1, { message: 'El aforo del recinto debe ser de al menos 1 persona.' })
  capacity?: number | null;

  @IsOptional()
  @IsNumber({}, { message: 'La tasa debe ser un número decimal válido.' })
  rate?: number;

  @IsOptional()
  @IsDateString({}, { message: 'La fecha del evento debe tener un formato ISO 8601 válido.' })
  eventDate?: string | null;
}
