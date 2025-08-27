import { ApiProperty } from '@nestjs/swagger';

class DailySaleDto {
  @ApiProperty({ description: 'Fecha de la venta' })
  date: string;

  @ApiProperty({ description: 'Cantidad de ventas en el día' })
  count: number;

  @ApiProperty({ description: 'Ingreso total del día' })
  revenue: number;
}

class SalesPeriodDto {
  @ApiProperty({ description: 'Fecha de inicio del periodo' })
  start: string;

  @ApiProperty({ description: 'Fecha de fin del periodo' })
  end: string;
}

export class SalesReportDto {
  @ApiProperty({ description: 'Total de ventas en el periodo' })
  totalSales: number;

  @ApiProperty({ description: 'Ingreso total en el periodo' })
  totalRevenue: number;

  @ApiProperty({ description: 'Ventas agrupadas por día', type: [DailySaleDto] })
  dailySales: DailySaleDto[];

  @ApiProperty({ description: 'Información del periodo', type: SalesPeriodDto })
  period: SalesPeriodDto;
}
