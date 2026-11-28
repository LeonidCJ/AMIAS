import { IsNotEmpty, IsUUID } from 'class-validator';

export class CreateSalesSnapshotDto {
  @IsUUID('4', { message: 'El concertEventId debe ser un UUID válido.' })
  @IsNotEmpty({ message: 'Debes enviar concertEventId para generar el snapshot.' })
  concertEventId: string;
}
