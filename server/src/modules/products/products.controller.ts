import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RateLimitGuard } from '../../common/guards/rate-limit.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Productos')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RateLimitGuard)
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  @ApiOperation({ summary: 'Crear nuevo producto' })
  @ApiResponse({ status: 201, description: 'Producto creado exitosamente' })
  @ApiResponse({ status: 409, description: 'SKU o código de barras duplicado' })
  create(@Body() createProductDto: CreateProductDto, @CurrentUser() user: any) {
    // Los administradores necesitan especificar una entidad válida para crear productos
    // Si no se especifica, usar la primera entidad disponible
    const entityId = user.entityId || user.entity?.id;
    return this.productsService.create(createProductDto, entityId);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener lista de productos' })
  @ApiQuery({ name: 'page', required: false, example: 1 })
  @ApiQuery({ name: 'limit', required: false, example: 10 })
  @ApiQuery({ name: 'search', required: false, description: 'Buscar por nombre, SKU o código de barras' })
  @ApiQuery({ name: 'categoryId', required: false, description: 'Filtrar por categoría' })
  @ApiResponse({ status: 200, description: 'Lista de productos obtenida exitosamente' })
  findAll(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
    @Query('categoryId') categoryId?: string,
    @CurrentUser() user?: any,
  ) {
    // Los administradores pueden ver productos de todas las entidades
    const entityId = user?.role === 'admin' ? undefined : user?.entityId;
    return this.productsService.findAll(
      page ? parseInt(page) : 1,
      limit ? parseInt(limit) : 10,
      search,
      categoryId,
      entityId,
    );
  }

  @Get('low-stock')
  @ApiOperation({ summary: 'Obtener productos con stock bajo' })
  @ApiResponse({ status: 200, description: 'Lista de productos con stock bajo' })
  getLowStock(@CurrentUser() user?: any) {
    // Los administradores pueden ver productos de todas las entidades
    const entityId = user?.role === 'admin' ? undefined : user?.entityId;
    return this.productsService.getLowStock(entityId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener producto por ID' })
  @ApiResponse({ status: 200, description: 'Producto encontrado' })
  @ApiResponse({ status: 404, description: 'Producto no encontrado' })
  findOne(@Param('id') id: string, @CurrentUser() user?: any) {
    // Los administradores pueden ver productos de todas las entidades
    const entityId = user?.role === 'admin' ? undefined : user?.entityId;
    return this.productsService.findOne(id, entityId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar producto' })
  @ApiResponse({ status: 200, description: 'Producto actualizado exitosamente' })
  @ApiResponse({ status: 404, description: 'Producto no encontrado' })
  @ApiResponse({ status: 409, description: 'SKU o código de barras duplicado' })
  update(@Param('id') id: string, @Body() updateProductDto: UpdateProductDto, @CurrentUser() user?: any) {
    // Los administradores pueden actualizar productos de todas las entidades
    const entityId = user?.role === 'admin' ? undefined : user?.entityId;
    return this.productsService.update(id, updateProductDto, entityId);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar producto' })
  @ApiResponse({ status: 200, description: 'Producto eliminado exitosamente' })
  @ApiResponse({ status: 404, description: 'Producto no encontrado' })
  remove(@Param('id') id: string, @CurrentUser() user?: any) {
    // Los administradores pueden eliminar productos de todas las entidades
    const entityId = user?.role === 'admin' ? undefined : user?.entityId;
    return this.productsService.remove(id, entityId);
  }
}
