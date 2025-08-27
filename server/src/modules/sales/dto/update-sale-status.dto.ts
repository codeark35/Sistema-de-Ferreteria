import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsEnum, IsString } from 'class-validator';

enum SaleStatus {
  COMPLETED = 'COMPLETED',
  CANCELED = 'CANCELED'
}

export class UpdateSaleStatusDto {
  @ApiProperty({ description: 'Nuevo estado de la venta', enum: SaleStatus, required: true })
  @IsNotEmpty()
  @IsEnum(SaleStatus)
  status: SaleStatus;

  @ApiProperty({ description: 'Razón del cambio de estado', required: true })
  @IsNotEmpty()
  @IsString()
  reason: string;
}
