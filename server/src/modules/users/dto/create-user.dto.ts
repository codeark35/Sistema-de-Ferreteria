import { IsEmail, IsString, MinLength, IsOptional, IsNotEmpty, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateUserDto {
  @ApiProperty({ example: 'Juan' })
  @IsNotEmpty()
  @IsString()
  firstName: string;

  @ApiProperty({ example: 'Pérez' })
  @IsNotEmpty()
  @IsString()
  lastName: string;

  @ApiProperty({ example: 'usuario@ejemplo.com' })
  @IsNotEmpty()
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'contraseña123', minLength: 6 })
  @IsNotEmpty()
  @IsString()
  @MinLength(6)
  password: string;

  @ApiProperty({ example: 'admin', enum: ['admin', 'manager', 'employee'] })
  @IsNotEmpty()
  @IsEnum(['admin', 'manager', 'employee'])
  role: 'admin' | 'manager' | 'employee';

  @ApiProperty({ example: '+1234567890', required: false })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({ example: 'Gerente de Ventas', required: false })
  @IsOptional()
  @IsString()
  position?: string;

  @ApiProperty({ example: 'entity-id-123' })
  @IsNotEmpty()
  @IsString()
  entityId: string;
}
