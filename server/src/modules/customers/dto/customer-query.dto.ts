import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsInt, Min, IsString, MaxLength } from 'class-validator';
import { Type } from 'class-transformer';

export class CustomerQueryDto {
  @ApiProperty({ description: 'Página actual', required: false, default: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  page?: number = 1;

  @ApiProperty({ description: 'Cantidad de resultados por página', required: false, default: 10 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  limit?: number = 10;

  @ApiProperty({ description: 'Término de búsqueda', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string;
}
