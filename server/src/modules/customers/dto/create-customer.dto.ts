import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsEmail, IsString, MaxLength, IsEnum, IsDateString, IsNumber, Min, Max, IsBoolean, IsCurrency, ValidateIf } from 'class-validator';
import { Type } from 'class-transformer';

enum CustomerType {
  INDIVIDUAL = 'INDIVIDUAL',
  BUSINESS = 'BUSINESS',
  CONTRACTOR = 'CONTRACTOR'
}

enum Status {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  SUSPENDED = 'SUSPENDED'
}

export class CreateCustomerDto {
  @ApiProperty({ description: 'Código único del cliente', required: true })
  @IsString()
  @MaxLength(50)
  code: string;

  @ApiProperty({ description: 'Tipo de cliente', enum: CustomerType, default: CustomerType.INDIVIDUAL })
  @IsEnum(CustomerType)
  type: CustomerType = CustomerType.INDIVIDUAL;

  @ApiProperty({ description: 'Nombre del cliente', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  @ValidateIf(o => o.type === CustomerType.INDIVIDUAL || !o.businessName)
  firstName?: string;

  @ApiProperty({ description: 'Apellido del cliente', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  @ValidateIf(o => o.type === CustomerType.INDIVIDUAL || !o.businessName)
  lastName?: string;

  @ApiProperty({ description: 'Nombre comercial (para clientes empresariales)', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  @ValidateIf(o => o.type !== CustomerType.INDIVIDUAL || !o.firstName)
  businessName?: string;

  @ApiProperty({ description: 'Número de identificación fiscal', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  taxId?: string;

  @ApiProperty({ description: 'Email del cliente', required: false })
  @IsOptional()
  @IsEmail()
  @MaxLength(255)
  email?: string;

  @ApiProperty({ description: 'Teléfono del cliente', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  phone?: string;

  @ApiProperty({ description: 'Teléfono móvil del cliente', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  mobile?: string;

  @ApiProperty({ description: 'Dirección del cliente', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  address?: string;

  @ApiProperty({ description: 'Ciudad del cliente', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  city?: string;

  @ApiProperty({ description: 'Código postal del cliente', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  postalCode?: string;

  @ApiProperty({ description: 'Fecha de nacimiento del cliente', required: false })
  @IsOptional()
  @IsDateString()
  birthDate?: string;

  @ApiProperty({ description: 'Límite de crédito del cliente', required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  creditLimit?: number;

  @ApiProperty({ description: 'Términos de pago (días)', required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  paymentTerms?: number;

  @ApiProperty({ description: 'Lista de precios', default: 'RETAIL', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  priceList?: string = 'RETAIL';

  @ApiProperty({ description: 'Porcentaje de descuento', required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(100)
  discount?: number;

  @ApiProperty({ description: 'Estado del cliente', enum: Status, default: Status.ACTIVE })
  @IsOptional()
  @IsEnum(Status)
  status?: Status = Status.ACTIVE;

  @ApiProperty({ description: 'Cliente en lista negra', default: false })
  @IsOptional()
  @IsBoolean()
  isBlacklisted?: boolean = false;
}
