import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsEnum, IsNumber, Min, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';

enum StockMovementType {
  PURCHASE = 'PURCHASE',
  SALE = 'SALE',
  ADJUSTMENT = 'ADJUSTMENT',
  TRANSFER = 'TRANSFER',
  RETURN = 'RETURN',
  DAMAGED = 'DAMAGED',
}

export class CreateInventoryMovementDto {
  @ApiProperty({ description: 'ID del producto', required: true })
  @IsNotEmpty()
  @IsString()
  productId: string;

  @ApiProperty({ description: 'Tipo de movimiento', enum: StockMovementType, required: true })
  @IsNotEmpty()
  @IsEnum(StockMovementType)
  type: StockMovementType;

  @ApiProperty({ description: 'Cantidad de movimiento (positivo para entradas, negativo para salidas)', required: true })
  @IsNotEmpty()
  @Type(() => Number)
  @IsNumber()
  quantity: number;

  @ApiProperty({ description: 'Referencia del documento relacionado', required: false })
  @IsOptional()
  @IsString()
  reference?: string;

  @ApiProperty({ description: 'Descripción del movimiento', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'ID del usuario que realiza el movimiento', required: false })
  @IsOptional()
  @IsString()
  userId?: string;
}
