import { Controller, Get, Post, Body, Param, Query, UseGuards, HttpException, HttpStatus, Put, Delete } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RateLimitGuard } from '../../common/guards/rate-limit.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { SuppliersService } from './suppliers.service';
import { SupplierQueryDto } from './dto/supplier-query.dto';
import { CreateSupplierDto } from './dto/create-supplier.dto';
import { UpdateSupplierDto } from './dto/update-supplier.dto';

@ApiTags('Proveedores')
@Controller('suppliers')
@UseGuards(JwtAuthGuard, RateLimitGuard)
@ApiBearerAuth()
export class SuppliersController {
  constructor(private readonly suppliersService: SuppliersService) {}

  @Get()
  @ApiOperation({ summary: 'Obtener lista de proveedores' })
  @ApiResponse({ status: 200, description: 'Lista de proveedores obtenida exitosamente' })
  async findAll(@Query() query: SupplierQueryDto, @CurrentUser() user: any) {
    try {
      // Los administradores pueden ver proveedores de todas las entidades
      const entityId = user?.role === 'admin' ? undefined : user.entityId;
      return await this.suppliersService.findAll(query.page, query.limit, query.search, entityId);
    } catch (error) {
      throw new HttpException(
        {
          status: HttpStatus.INTERNAL_SERVER_ERROR,
          error: 'Error al obtener la lista de proveedores',
          details: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener un proveedor por ID' })
  @ApiResponse({ status: 200, description: 'Proveedor obtenido exitosamente' })
  @ApiResponse({ status: 404, description: 'Proveedor no encontrado' })
  async findOne(@Param('id') id: string, @CurrentUser() user: any) {
    try {
      // Los administradores pueden ver proveedores de todas las entidades
      const entityId = user?.role === 'admin' ? undefined : user.entityId;
      return await this.suppliersService.findOne(id, entityId);
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        {
          status: HttpStatus.INTERNAL_SERVER_ERROR,
          error: 'Error al obtener el proveedor',
          details: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post()
  @ApiOperation({ summary: 'Crear un nuevo proveedor' })
  @ApiResponse({ status: 201, description: 'Proveedor creado exitosamente' })
  @ApiResponse({ status: 400, description: 'Datos de proveedor inválidos' })
  async create(@Body() createSupplierDto: CreateSupplierDto, @CurrentUser() user: any) {
    try {
      return await this.suppliersService.create(createSupplierDto, user.entityId);
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        {
          status: HttpStatus.BAD_REQUEST,
          error: 'Error al crear el proveedor',
          details: error.message,
        },
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Put(':id')
  @ApiOperation({ summary: 'Actualizar un proveedor existente' })
  @ApiResponse({ status: 200, description: 'Proveedor actualizado exitosamente' })
  @ApiResponse({ status: 404, description: 'Proveedor no encontrado' })
  @ApiResponse({ status: 400, description: 'Datos de proveedor inválidos' })
  async update(@Param('id') id: string, @Body() updateSupplierDto: UpdateSupplierDto, @CurrentUser() user: any) {
    try {
      return await this.suppliersService.update(id, updateSupplierDto, user.entityId);
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        {
          status: HttpStatus.BAD_REQUEST,
          error: 'Error al actualizar el proveedor',
          details: error.message,
        },
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar un proveedor' })
  @ApiResponse({ status: 200, description: 'Proveedor eliminado exitosamente' })
  @ApiResponse({ status: 404, description: 'Proveedor no encontrado' })
  @ApiResponse({ status: 400, description: 'No se puede eliminar el proveedor' })
  async remove(@Param('id') id: string, @CurrentUser() user: any) {
    try {
      return await this.suppliersService.remove(id, user.entityId);
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        {
          status: HttpStatus.BAD_REQUEST,
          error: 'Error al eliminar el proveedor',
          details: error.message,
        },
        HttpStatus.BAD_REQUEST,
      );
    }
  }
}
