import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateSaleDto } from './dto/create-sale.dto';
import { Decimal } from '@prisma/client/runtime/library';
import { UpdateSaleStatusDto } from './dto/update-sale-status.dto';

@Injectable()
export class SalesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(page: number, limit: number, startDate?: string, endDate?: string, customerId?: string, entityId?: string) {
    const skip = (page - 1) * +limit;  // Convertir a número
    const take = +limit;  // Convertir a número
    
    const whereClause: any = {};
    
    // Filtrar por entidad si se proporciona
    if (entityId) {
      whereClause.entityId = entityId;
    }
    
    if (startDate && endDate) {
      whereClause.createdAt = {
        gte: new Date(startDate),
        lte: new Date(endDate)
      };
    }
    
    if (customerId) {
      whereClause.customerId = customerId;
    }

    const [sales, totalItems] = await Promise.all([
      this.prisma.sale.findMany({
        where: whereClause,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: {
          customer: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              businessName: true
            }
          },
          items: {
            include: {
              product: {
                select: {
                  id: true,
                  name: true,
                  sku: true
                }
              }
            }
          }
        }
      }),
      this.prisma.sale.count({
        where: whereClause,
      }),
    ]);

    return {
      items: sales,
      meta: {
        totalItems,
        itemCount: sales.length,
        itemsPerPage: limit,
        totalPages: Math.ceil(totalItems / limit),
        currentPage: page,
      }
    };
  }

  async findOne(id: string) {
    const sale = await this.prisma.sale.findUnique({
      where: { id },
      include: {
        customer: true,
        items: {
          include: {
            product: true
          }
        }
      }
    });

    if (!sale) {
      throw new NotFoundException(`Venta con ID ${id} no encontrada`);
    }

    return sale;
  }

  async create(createSaleDto: CreateSaleDto, entityId: string) {
    try {
      console.log('📥 Datos recibidos en sales service:', JSON.stringify(createSaleDto, null, 2));
      
      // Validar que los productos existan y tengan stock suficiente
      console.log('🔍 Validando productos...');
      for (const item of createSaleDto.items) {
        const product = await this.prisma.product.findUnique({
          where: { id: item.productId },
        });

        if (!product) {
          throw new BadRequestException(`Producto con ID ${item.productId} no encontrado`);
        }

        // Usar stockDeduction si está disponible, sino usar quantity
        const stockToDeduct = item.stockDeduction || item.quantity;
        
        if (Number(product.currentStock) < stockToDeduct) {
          throw new BadRequestException(
            `Stock insuficiente para el producto ${product.name}. Disponible: ${product.currentStock}, Solicitado: ${stockToDeduct}`,
          );
        }
      }

      // Calcular total de la venta
      const itemsWithSubtotal = createSaleDto.items.map(item => ({
        ...item,
        subtotal: item.quantity * item.unitPrice * (1 - (item.discount || 0) / 100),
      }));

      const subtotal = itemsWithSubtotal.reduce((sum, item) => sum + item.subtotal, 0);
      const discount = createSaleDto.discount || 0;
      const discountAmount = subtotal * (discount / 100);
      const total = subtotal - discountAmount;

      console.log('💰 Cálculos de venta:', {
        subtotal,
        discount,
        discountAmount,
        total
      });

      // Crear la venta en una transacción
      return this.prisma.$transaction(async (prisma) => {
        // 1. Crear la venta
        const sale = await prisma.sale.create({
          data: {
            number: createSaleDto.number,
            customerId: createSaleDto.customerId,
            userId: createSaleDto.userId,
            type: createSaleDto.invoiceType,
            paymentMethod: createSaleDto.paymentMethod,
            subtotal: new Decimal(subtotal),
            discountAmount: new Decimal(discountAmount),
            taxAmount: new Decimal(0), // Sin impuestos por ahora
            total: new Decimal(total),
            paidAmount: new Decimal(total), // Asumimos que se paga completo
            changeAmount: new Decimal(0), // Sin vuelto por ahora
            notes: createSaleDto.notes,
            status: 'COMPLETED',
            entityId: entityId,
            items: {
              create: createSaleDto.items.map(item => {
                const itemSubtotal = item.quantity * item.unitPrice;
                const itemDiscountAmount = itemSubtotal * ((item.discount || 0) / 100);
                const itemTotal = itemSubtotal - itemDiscountAmount;
                return {
                  productId: item.productId,
                  quantity: new Decimal(item.quantity),
                  unitPrice: new Decimal(item.unitPrice),
                  discount: new Decimal(item.discount || 0),
                  subtotal: new Decimal(itemTotal), // El subtotal final después del descuento
                };
              }),
            },
          },
          include: {
            customer: true,
            items: {
              include: {
                product: true,
              },
            },
          },
        });

        // 2. Actualizar el stock de los productos
        for (const item of createSaleDto.items) {
          // Usar stockDeduction si está disponible, sino usar quantity
          const realStockDeduction = item.stockDeduction || item.quantity;
          
          await prisma.product.update({
            where: { id: item.productId },
            data: {
              currentStock: {
                decrement: realStockDeduction,
              },
            },
          });

          // 3. Registrar el movimiento de stock
          await prisma.stockMovement.create({
            data: {
              productId: item.productId,
              type: 'SALE',
              quantity: -realStockDeduction, // Negativo porque es una salida (cantidad real descontada)
              reference: `Venta #${sale.number}`,
              description: `Venta #${sale.number} - ${item.quantity} unidad${item.quantity !== 1 ? 'es' : ''}${item.stockDeduction ? ` (${realStockDeduction} metros descontados)` : ''}`,
            },
          });
        }

        return sale;
      });
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(`Error al crear la venta: ${error.message}`);
    }
  }

  async updateStatus(id: string, updateStatusDto: UpdateSaleStatusDto) {
    try {
      // Verificar que la venta existe
      const sale = await this.prisma.sale.findUnique({
        where: { id },
        include: {
          items: true,
        },
      });

      if (!sale) {
        throw new NotFoundException(`Venta con ID ${id} no encontrada`);
      }

      // Verificar que la venta no esté ya cancelada si se intenta cancelar
      if (sale.status === 'CANCELED' && updateStatusDto.status === 'CANCELED') {
        throw new BadRequestException('La venta ya está cancelada');
      }

      // Si se está cancelando la venta, restaurar el stock
      if (updateStatusDto.status === 'CANCELED') {
        return this.prisma.$transaction(async (prisma) => {
          // 1. Actualizar el estado de la venta
          const updatedSale = await prisma.sale.update({
            where: { id },
            data: {
              status: updateStatusDto.status,
              notes: updateStatusDto.reason,
            },
            include: {
              customer: true,
              items: {
                include: {
                  product: true,
                },
              },
            },
          });

          // 2. Restaurar el stock de los productos
          for (const item of sale.items) {
            await prisma.product.update({
              where: { id: item.productId },
              data: {
                currentStock: {
                  increment: item.quantity,
                },
              },
            });

            // 3. Registrar el movimiento de stock de devolución
            await prisma.stockMovement.create({
              data: {
                productId: item.productId,
                type: 'RETURN',
                quantity: item.quantity, // Positivo porque es una devolución
                reference: `Cancelación Venta #${sale.number}`,
                description: `Cancelación Venta #${sale.number}: ${updateStatusDto.reason}`,
              },
            });
          }

          return updatedSale;
        });
      }

      // Si solo se está cambiando el estado a COMPLETED
      return this.prisma.sale.update({
        where: { id },
        data: {
          status: updateStatusDto.status,
        },
        include: {
          customer: true,
          items: {
            include: {
              product: true,
            },
          },
        },
      });
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(`Error al actualizar el estado de la venta: ${error.message}`);
    }
  }
}
