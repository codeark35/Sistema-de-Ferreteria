import { Controller, Get, Post, Body, Param, Query, UseGuards, HttpException, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RateLimitGuard } from '../../common/guards/rate-limit.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { InventoryService } from './inventory.service';
import { InventoryMovementQueryDto } from './dto/inventory-movement-query.dto';
import { CreateInventoryMovementDto } from './dto/create-inventory-movement.dto';
import { InventoryAdjustmentDto } from './dto/inventory-adjustment.dto';

@ApiTags('Inventario')
@Controller('inventory')
@UseGuards(JwtAuthGuard, RateLimitGuard)
@ApiBearerAuth()
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Get()
  @ApiOperation({ summary: 'Obtener movimientos de inventario' })
  @ApiResponse({ status: 200, description: 'Movimientos de inventario obtenidos exitosamente' })
  @ApiResponse({ status: 400, description: 'Solicitud inválida' })
  async getMovements(@Query() query: InventoryMovementQueryDto, @CurrentUser() user: any) {
    try {
      return await this.inventoryService.getMovements(
        query.page, 
        query.limit, 
        query.productId, 
        query.startDate, 
        query.endDate
      );
    } catch (error) {
      throw new HttpException(
        {
          status: HttpStatus.INTERNAL_SERVER_ERROR,
          error: 'Error al obtener los movimientos de inventario',
          details: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('value')
  @ApiOperation({ summary: 'Obtener valor total del inventario' })
  @ApiResponse({ status: 200, description: 'Valor del inventario obtenido exitosamente' })
  async getInventoryValue(@CurrentUser() user: any) {
    try {
      // Los administradores pueden ver inventario de todas las entidades
      const entityId = user?.role === 'admin' ? undefined : user.entityId;
      return await this.inventoryService.getInventoryValue(entityId);
    } catch (error) {
      throw new HttpException(
        {
          status: HttpStatus.INTERNAL_SERVER_ERROR,
          error: 'Error al calcular el valor del inventario',
          details: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post()
  @ApiOperation({ summary: 'Crear un nuevo movimiento de inventario' })
  @ApiResponse({ status: 201, description: 'Movimiento de inventario creado exitosamente' })
  @ApiResponse({ status: 400, description: 'Datos inválidos para el movimiento de inventario' })
  async createMovement(@Body() createMovementDto: CreateInventoryMovementDto) {
    try {
      return await this.inventoryService.createMovement(createMovementDto);
    } catch (error) {
      throw new HttpException(
        {
          status: HttpStatus.BAD_REQUEST,
          error: 'Error al crear el movimiento de inventario',
          details: error.message,
        },
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Post('adjustment')
  @ApiOperation({ summary: 'Realizar un ajuste de inventario' })
  @ApiResponse({ status: 201, description: 'Ajuste de inventario realizado exitosamente' })
  @ApiResponse({ status: 400, description: 'Datos inválidos para el ajuste de inventario' })
  async adjustInventory(@Body() adjustmentDto: InventoryAdjustmentDto) {
    try {
      return await this.inventoryService.adjustInventory(adjustmentDto);
    } catch (error) {
      throw new HttpException(
        {
          status: HttpStatus.BAD_REQUEST,
          error: 'Error al realizar el ajuste de inventario',
          details: error.message,
        },
        HttpStatus.BAD_REQUEST,
      );
    }
  }
}
