import { Controller, Get, Post, Body, Param, Query, UseGuards, HttpException, HttpStatus, Put } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RateLimitGuard } from '../../common/guards/rate-limit.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { SalesService } from './sales.service';
import { SaleQueryDto } from './dto/sale-query.dto';
import { CreateSaleDto } from './dto/create-sale.dto';
import { UpdateSaleStatusDto } from './dto/update-sale-status.dto';

@ApiTags('Ventas')
@Controller('sales')
@UseGuards(JwtAuthGuard, RateLimitGuard)
@ApiBearerAuth()
export class SalesController {
  constructor(private readonly salesService: SalesService) {}

  @Get()
  @ApiOperation({ summary: 'Obtener lista de ventas' })
  @ApiResponse({ status: 200, description: 'Lista de ventas obtenida exitosamente' })
  async findAll(@Query() query: SaleQueryDto, @CurrentUser() user: any) {
    try {
      return await this.salesService.findAll(
        query.page,
        query.limit,
        query.startDate,
        query.endDate,
        query.customerId,
        // Los administradores pueden ver ventas de todas las entidades
        user?.role === 'admin' ? undefined : user.entityId
      );
    } catch (error) {
      throw new HttpException(
        {
          status: HttpStatus.INTERNAL_SERVER_ERROR,
          error: 'Error al obtener la lista de ventas',
          details: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener una venta por ID' })
  @ApiResponse({ status: 200, description: 'Venta obtenida exitosamente' })
  @ApiResponse({ status: 404, description: 'Venta no encontrada' })
  async findOne(@Param('id') id: string) {
    try {
      return await this.salesService.findOne(id);
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        {
          status: HttpStatus.INTERNAL_SERVER_ERROR,
          error: 'Error al obtener la venta',
          details: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post()
  @ApiOperation({ summary: 'Crear una nueva venta' })
  @ApiResponse({ status: 201, description: 'Venta creada exitosamente' })
  @ApiResponse({ status: 400, description: 'Datos de venta inválidos' })
  async create(@Body() createSaleDto: CreateSaleDto, @CurrentUser() user: any) {
    try {
      console.log('📥 Datos recibidos en sales controller:', JSON.stringify(createSaleDto, null, 2));
      return await this.salesService.create(createSaleDto, user.entityId);
    } catch (error) {
      console.error('❌ Error en sales controller:', error);
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        {
          status: HttpStatus.BAD_REQUEST,
          error: 'Error al crear la venta',
          details: error.message,
        },
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Put(':id/status')
  @ApiOperation({ summary: 'Actualizar el estado de una venta (completada/cancelada)' })
  @ApiResponse({ status: 200, description: 'Estado de venta actualizado exitosamente' })
  @ApiResponse({ status: 404, description: 'Venta no encontrada' })
  @ApiResponse({ status: 400, description: 'Datos de actualización inválidos' })
  async updateStatus(
    @Param('id') id: string,
    @Body() updateStatusDto: UpdateSaleStatusDto,
  ) {
    try {
      return await this.salesService.updateStatus(id, updateStatusDto);
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        {
          status: HttpStatus.BAD_REQUEST,
          error: 'Error al actualizar el estado de la venta',
          details: error.message,
        },
        HttpStatus.BAD_REQUEST,
      );
    }
  }
}
