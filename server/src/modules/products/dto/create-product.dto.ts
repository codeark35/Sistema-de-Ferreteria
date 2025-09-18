import { IsString, IsOptional, IsDecimal, IsBoolean, IsEnum, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { ProductType } from '@prisma/client';

export class CreateProductDto {
  @ApiProperty({ example: 'PROD-001', required: false, description: 'SKU del producto. Si no se proporciona, se generará automáticamente.' })
  @IsOptional()
  @IsString()
  sku?: string;

  @ApiProperty({ example: '1234567890123', required: false })
  @IsOptional()
  @IsString()
  barcode?: string;

  @ApiProperty({ example: 'Martillo 500g' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'Martillo de carpintero 500 gramos', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: 'Material: Acero forjado, Mango: Madera de hickory, Norma: ISO 9001', required: false })
  @IsOptional()
  @IsString()
  technicalSpecs?: string;

  @ApiProperty({ example: 'MFG-001', required: false })
  @IsOptional()
  @IsString()
  manufacturerCode?: string;

  @ApiProperty({ enum: ProductType, example: ProductType.UNIT })
  @IsEnum(ProductType)
  type: ProductType;

  @ApiProperty({ example: 'UN' })
  @IsString()
  unit: string;

  @ApiProperty({ example: '150.00' })
  @IsDecimal()
  costPrice: string;

  @ApiProperty({ example: '250.00' })
  @IsDecimal()
  retailPrice: string;

  @ApiProperty({ example: '200.00' })
  @IsDecimal()
  wholesalePrice: string;

  @ApiProperty({ example: '10' })
  @IsDecimal()
  currentStock: string;

  @ApiProperty({ example: '5' })
  @IsDecimal()
  minStock: string;

  @ApiProperty({ example: '100', required: false })
  @IsOptional()
  @IsDecimal()
  maxStock?: string;

  @ApiProperty({ example: true })
  @IsBoolean()
  isActive: boolean;

  @ApiProperty({ example: true })
  @IsBoolean()
  isTaxable: boolean;

  @ApiProperty({ example: '21' })
  @IsDecimal()
  taxRate: string;

  @ApiProperty({ example: '0.5', required: false })
  @IsOptional()
  @IsDecimal()
  weight?: string;

  @ApiProperty({ example: 'cat-uuid' })
  @IsUUID()
  categoryId: string;

  @ApiProperty({ example: 'brand-uuid', required: false })
  @IsOptional()
  @IsUUID()
  brandId?: string;

  @ApiProperty({ example: 'location-uuid', required: false })
  @IsOptional()
  @IsUUID()
  locationId?: string;
}
