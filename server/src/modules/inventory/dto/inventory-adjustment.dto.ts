import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsNumber, Min, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';

export class InventoryAdjustmentDto {
  @ApiProperty({ description: 'ID del producto', required: true })
  @IsNotEmpty()
  @IsString()
  productId: string;

  @ApiProperty({ description: 'Nueva cantidad de stock', required: true })
  @IsNotEmpty()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  newQuantity: number;

  @ApiProperty({ description: 'Razón del ajuste', required: false })
  @IsOptional()
  @IsString()
  reason?: string;
}
