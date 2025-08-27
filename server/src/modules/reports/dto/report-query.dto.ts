import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsOptional, IsInt, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export class ReportQueryDto {
  @ApiProperty({ description: 'Fecha de inicio del reporte (ISO format)', required: true })
  @IsDateString()
  startDate: string;

  @ApiProperty({ description: 'Fecha de fin del reporte (ISO format)', required: true })
  @IsDateString()
  endDate: string;

  @ApiProperty({ description: 'Límite de resultados', required: false, default: 10 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  @Type(() => Number)
  limit?: number = 10;
}
