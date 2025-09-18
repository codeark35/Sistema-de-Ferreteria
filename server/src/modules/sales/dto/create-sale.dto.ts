import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional, IsNumber, Min, IsArray, ValidateNested, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';

enum PaymentMethod {
  CASH = 'CASH',
  CARD = 'CARD',
  TRANSFER = 'TRANSFER',
  CREDIT = 'CREDIT',
  CHECK = 'CHECK'
}

enum InvoiceType {
  FACTURA_A = 'FACTURA_A',
  FACTURA_B = 'FACTURA_B',
  FACTURA_C = 'FACTURA_C',
  NOTA_CREDITO = 'NOTA_CREDITO',
  NOTA_DEBITO = 'NOTA_DEBITO',
  PRESUPUESTO = 'PRESUPUESTO',
  REMITO = 'REMITO'
}

class SaleItemDto {
  @ApiProperty({ description: 'ID del producto', required: true })
  @IsNotEmpty()
  @IsString()
  productId: string;

  @ApiProperty({ description: 'Cantidad del producto', required: true })
  @IsNotEmpty()
  @Type(() => Number)
  @IsNumber()
  @Min(0.001)
  quantity: number;

  @ApiProperty({ description: 'Precio unitario', required: true })
  @IsNotEmpty()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  unitPrice: number;

  @ApiProperty({ description: 'Descuento por item (porcentaje)', required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  discount?: number;

  @ApiProperty({ description: 'Cantidad real a descontar del stock (para productos dimensionales)', required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  stockDeduction?: number;
}

export class CreateSaleDto {
  @ApiProperty({ description: 'ID del cliente', required: false })
  @IsOptional()
  @IsString()
  customerId?: string;

  @ApiProperty({ description: 'Número de comprobante', required: true })
  @IsNotEmpty()
  @IsString()
  number: string;

  @ApiProperty({ description: 'Tipo de comprobante', enum: InvoiceType, default: InvoiceType.FACTURA_B })
  @IsNotEmpty()
  @IsEnum(InvoiceType)
  invoiceType: InvoiceType = InvoiceType.FACTURA_B;

  @ApiProperty({ description: 'Método de pago', enum: PaymentMethod, required: true })
  @IsNotEmpty()
  @IsEnum(PaymentMethod)
  paymentMethod: PaymentMethod;

  @ApiProperty({ description: 'ID del vendedor/usuario', required: true })
  @IsNotEmpty()
  @IsString()
  userId: string;

  @ApiProperty({ description: 'Descuento total (porcentaje)', required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  discount?: number;

  @ApiProperty({ description: 'Notas adicionales', required: false })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({ description: 'Items de la venta', type: [SaleItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SaleItemDto)
  items: SaleItemDto[];
}
