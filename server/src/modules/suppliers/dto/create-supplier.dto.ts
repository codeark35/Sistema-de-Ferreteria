import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsEmail, IsString, MaxLength, IsEnum, IsNumber, Min } from 'class-validator';
import { Type } from 'class-transformer';

enum Status {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  SUSPENDED = 'SUSPENDED'
}

export class CreateSupplierDto {
  @ApiProperty({ description: 'Nombre del proveedor', required: true })
  @IsString()
  @MaxLength(100)
  name: string;

  @ApiProperty({ description: 'Razón social/Nombre comercial', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  businessName?: string;

  @ApiProperty({ description: 'Número de identificación fiscal (CUIT/CUIL)', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  taxId?: string;

  @ApiProperty({ description: 'Email del proveedor', required: false })
  @IsOptional()
  @IsEmail()
  @MaxLength(255)
  email?: string;

  @ApiProperty({ description: 'Teléfono del proveedor', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  phone?: string;

  @ApiProperty({ description: 'Dirección del proveedor', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  address?: string;

  @ApiProperty({ description: 'Ciudad del proveedor', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  city?: string;

  @ApiProperty({ description: 'Código postal del proveedor', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  postalCode?: string;

  @ApiProperty({ description: 'Persona de contacto', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  contactPerson?: string;

  @ApiProperty({ description: 'Términos de pago en días', required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  paymentTerms?: number;

  @ApiProperty({ description: 'Estado del proveedor', enum: Status, default: Status.ACTIVE, required: false })
  @IsOptional()
  @IsEnum(Status)
  status?: Status = Status.ACTIVE;
}
