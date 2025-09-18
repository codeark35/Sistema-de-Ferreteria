import { Controller, Get, Query, UseGuards, HttpException, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RateLimitGuard } from '../../common/guards/rate-limit.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ReportsService } from './reports.service';
import { ReportQueryDto } from './dto/report-query.dto';
import { TopProductsReportDto } from './dto/product-sale.dto';
import { InventoryReportDto } from './dto/inventory-report.dto';
import { SalesReportDto } from './dto/sales-report.dto';

@ApiTags('Reportes')
@Controller('reports')
@UseGuards(JwtAuthGuard, RateLimitGuard)
@ApiBearerAuth()
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('sales')
  @ApiOperation({ summary: 'Obtener reporte de ventas por período' })
  @ApiResponse({ status: 200, description: 'Reporte de ventas obtenido exitosamente', type: SalesReportDto })
  @ApiResponse({ status: 400, description: 'Parámetros de consulta inválidos' })
  async getSalesReport(@Query() query: ReportQueryDto, @CurrentUser() user: any) {
    try {
      // Los administradores pueden ver reportes de todas las entidades
      const entityId = user?.role === 'admin' ? undefined : user.entityId;
      return await this.reportsService.getSalesReport(query.startDate, query.endDate, entityId);
    } catch (error) {
      throw new HttpException(
        {
          status: HttpStatus.BAD_REQUEST,
          error: 'Error al obtener el reporte de ventas',
          details: error.message,
        },
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Get('inventory')
  @ApiOperation({ summary: 'Obtener reporte de inventario actual' })
  @ApiResponse({ status: 200, description: 'Reporte de inventario obtenido exitosamente', type: InventoryReportDto })
  @ApiResponse({ status: 400, description: 'Error al generar reporte de inventario' })
  async getInventoryReport(@CurrentUser() user: any) {
    try {
      // Los administradores pueden ver reportes de todas las entidades
      const entityId = user?.role === 'admin' ? undefined : user.entityId;
      return await this.reportsService.getInventoryReport(entityId);
    } catch (error) {
      throw new HttpException(
        {
          status: HttpStatus.BAD_REQUEST,
          error: 'Error al obtener el reporte de inventario',
          details: error.message,
        },
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Get('top-products')
  @ApiOperation({ summary: 'Obtener reporte de productos más vendidos' })
  @ApiResponse({ status: 200, description: 'Reporte de productos más vendidos obtenido exitosamente', type: TopProductsReportDto })
  @ApiResponse({ status: 400, description: 'Parámetros de consulta inválidos' })
  async getTopProductsReport(@Query() query: ReportQueryDto, @CurrentUser() user: any) {
    try {
      return await this.reportsService.getTopProductsReport(
        query.startDate, 
        query.endDate, 
        query.limit,
        // Los administradores pueden ver reportes de todas las entidades
        user?.role === 'admin' ? undefined : user.entityId
      );
    } catch (error) {
      throw new HttpException(
        {
          status: HttpStatus.BAD_REQUEST,
          error: 'Error al obtener el reporte de productos más vendidos',
          details: error.message,
        },
        HttpStatus.BAD_REQUEST,
      );
    }
  }
}
