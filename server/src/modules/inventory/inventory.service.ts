import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateInventoryMovementDto } from './dto/create-inventory-movement.dto';
import { InventoryAdjustmentDto } from './dto/inventory-adjustment.dto';

@Injectable()
export class InventoryService {
  constructor(private readonly prisma: PrismaService) {}

  async getMovements(page: number, limit: number, productId?: string, startDate?: string, endDate?: string) {
    const skip = (page - 1) * +limit;  // Convertir a número
    const take = +limit;  // Convertir a número
    
    const whereClause: any = {};
    
    if (productId) {
      whereClause.productId = productId;
    }
    
    if (startDate && endDate) {
      whereClause.createdAt = {
        gte: new Date(startDate),
        lte: new Date(endDate)
      };
    }

    const [movements, totalItems] = await Promise.all([
      this.prisma.stockMovement.findMany({
        where: whereClause,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: {
          product: {
            select: {
              id: true,
              name: true,
              sku: true
            }
          }
        }
      }),
      this.prisma.stockMovement.count({
        where: whereClause,
      }),
    ]);

    return {
      items: movements,
      meta: {
        totalItems,
        itemCount: movements.length,
        itemsPerPage: limit,
        totalPages: Math.ceil(totalItems / limit),
        currentPage: page,
      },
    };
  }

  async getInventoryValue(entityId?: string) {
    try {
      // Construir filtros
      const whereClause: any = {
        isActive: true,
      };

      // Filtrar por entidad si se proporciona
      if (entityId) {
        whereClause.entityId = entityId;
      }

      // Calcula el valor total del inventario (cantidad * costo)
      const products = await this.prisma.product.findMany({
        where: whereClause,
        select: {
          id: true,
          name: true,
          currentStock: true,
          costPrice: true,
        },
      });

      const productsWithValue = products.map(product => ({
        id: product.id,
        name: product.name,
        currentStock: product.currentStock,
        costPrice: product.costPrice,
        value: Number(product.currentStock) * Number(product.costPrice)
      }));

      const totalValue = productsWithValue.reduce(
        (total, product) => total + product.value,
        0
      );

      return {
        totalValue,
        productCount: products.length,
        products: productsWithValue.slice(0, 5), // Top 5 productos por valor
        updatedAt: new Date(),
      };
    } catch (error) {
      throw new BadRequestException(`Error al calcular el valor del inventario: ${error.message}`);
    }
  }

  async createMovement(createMovementDto: CreateInventoryMovementDto) {
    try {
      // Verificar si el producto existe
      const product = await this.prisma.product.findUnique({
        where: { id: createMovementDto.productId },
      });

      if (!product) {
        throw new NotFoundException(`Producto con ID ${createMovementDto.productId} no encontrado`);
      }

      // Crear el movimiento de stock
      const movement = await this.prisma.stockMovement.create({
        data: {
          productId: createMovementDto.productId,
          type: createMovementDto.type,
          quantity: createMovementDto.quantity,
          reference: createMovementDto.reference,
          description: createMovementDto.description,
          userId: createMovementDto.userId,
        },
      });

      // Actualizar el stock del producto
      await this.prisma.product.update({
        where: { id: createMovementDto.productId },
        data: {
          currentStock: {
            increment: createMovementDto.quantity,
          },
        },
      });

      return {
        success: true,
        message: 'Movimiento de inventario creado exitosamente',
        movement,
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(`Error al crear el movimiento de inventario: ${error.message}`);
    }
  }

  async adjustInventory(adjustmentDto: InventoryAdjustmentDto) {
    try {
      // Verificar si el producto existe
      const product = await this.prisma.product.findUnique({
        where: { id: adjustmentDto.productId },
      });

      if (!product) {
        throw new NotFoundException(`Producto con ID ${adjustmentDto.productId} no encontrado`);
      }

      // Calcular la diferencia para el ajuste
      const currentStock = Number(product.currentStock);
      const difference = adjustmentDto.newQuantity - currentStock;

      // Crear el movimiento de ajuste
      const movement = await this.prisma.stockMovement.create({
        data: {
          productId: adjustmentDto.productId,
          type: 'ADJUSTMENT',
          quantity: difference,
          description: `Ajuste de inventario: ${adjustmentDto.reason || 'Sin motivo especificado'}`,
        },
      });

      // Actualizar el stock del producto directamente al valor nuevo
      await this.prisma.product.update({
        where: { id: adjustmentDto.productId },
        data: {
          currentStock: adjustmentDto.newQuantity,
        },
      });

      return {
        success: true,
        message: 'Ajuste de inventario realizado exitosamente',
        previousStock: currentStock,
        newStock: adjustmentDto.newQuantity,
        difference,
        movement,
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(`Error al realizar el ajuste de inventario: ${error.message}`);
    }
  }
}
