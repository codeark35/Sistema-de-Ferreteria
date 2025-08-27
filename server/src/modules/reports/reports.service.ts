import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  async getSalesReport(startDate: string, endDate: string, entityId?: string) {
    try {
      // Parse dates
      const start = new Date(startDate);
      const end = new Date(endDate);

      if (isNaN(start.getTime()) || isNaN(end.getTime())) {
        throw new BadRequestException('Fechas inválidas');
      }

      if (start > end) {
        throw new BadRequestException('La fecha de inicio debe ser anterior a la fecha de fin');
      }

      // Construir filtros
      const whereClause: any = {
        createdAt: {
          gte: start,
          lte: end,
        },
        status: 'COMPLETED',
      };

      // Filtrar por entidad si se proporciona
      if (entityId) {
        whereClause.entityId = entityId;
      }

      // Consultar ventas en el período
      const sales = await this.prisma.sale.findMany({
        where: whereClause,
        include: {
          items: true,
        },
      });

      // Agrupar ventas por día
      const salesByDay = sales.reduce((acc, sale) => {
        const date = sale.createdAt.toISOString().split('T')[0];
        if (!acc[date]) {
          acc[date] = { count: 0, revenue: 0 };
        }
        acc[date].count++;
        acc[date].revenue += Number(sale.total);
        return acc;
      }, {});

      // Convertir a array para la respuesta
      const dailySales = Object.keys(salesByDay).map(date => ({
        date,
        count: salesByDay[date].count,
        revenue: salesByDay[date].revenue,
      }));

      // Calcular totales
      const totalSales = sales.length;
      const totalRevenue = sales.reduce((sum, sale) => sum + Number(sale.total), 0);

      return {
        totalSales,
        totalRevenue,
        dailySales,
        period: {
          start: start.toISOString(),
          end: end.toISOString()
        }
      };
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(`Error al generar el reporte de ventas: ${error.message}`);
    }
  }

  async getInventoryReport(entityId?: string) {
    try {
      // Construir filtros
      const whereClause: any = {
        isActive: true,
      };

      // Filtrar por entidad si se proporciona
      if (entityId) {
        whereClause.entityId = entityId;
      }

      // Query for products with low stock
      const lowStockProducts = await this.prisma.product.findMany({
        where: {
          ...whereClause,
          currentStock: {
            lte: this.prisma.product.fields.minStock
          }
        },
        include: {
          category: true,
          brand: true,
          location: true
        },
        orderBy: {
          currentStock: 'asc'
        }
      });

      // Get inventory statistics
      const products = await this.prisma.product.findMany({
        where: whereClause,
        select: {
          id: true,
          name: true,
          sku: true,
          currentStock: true,
          costPrice: true,
          retailPrice: true,
        },
      });

      // Calculate inventory value
      const productsWithValues = products.map(product => {
        const stock = Number(product.currentStock);
        const cost = Number(product.costPrice);
        const retail = Number(product.retailPrice);
        return {
          ...product,
          costValue: stock * cost,
          retailValue: stock * retail,
          profit: stock * (retail - cost)
        };
      });

      // Total values
      const totalCostValue = productsWithValues.reduce((sum, p) => sum + p.costValue, 0);
      const totalRetailValue = productsWithValues.reduce((sum, p) => sum + p.retailValue, 0);
      const totalProfit = productsWithValues.reduce((sum, p) => sum + p.profit, 0);

      // Top products by value
      const topByValue = [...productsWithValues]
        .sort((a, b) => b.costValue - a.costValue)
        .slice(0, 10);

      return {
        totalItems: products.length,
        totalCostValue,
        totalRetailValue,
        potentialProfit: totalProfit,
        lowStockCount: lowStockProducts.length,
        lowStock: lowStockProducts.map(p => ({
          id: p.id,
          name: p.name,
          sku: p.sku,
          currentStock: p.currentStock,
          minStock: p.minStock,
          category: p.category?.name || 'Sin categoría',
          brand: p.brand?.name || 'Sin marca'
        })),
        topItemsByValue: topByValue.map(p => ({
          id: p.id,
          name: p.name,
          sku: p.sku,
          currentStock: p.currentStock,
          costValue: p.costValue,
          retailValue: p.retailValue
        })),
        updatedAt: new Date()
      };
    } catch (error) {
      throw new BadRequestException(`Error al generar el reporte de inventario: ${error.message}`);
    }
  }

  async getTopProductsReport(startDate: string, endDate: string, limit: number = 10, entityId?: string) {
    try {
      // Parse dates
      const start = new Date(startDate);
      const end = new Date(endDate);

      if (isNaN(start.getTime()) || isNaN(end.getTime())) {
        throw new BadRequestException('Fechas inválidas');
      }

      if (start > end) {
        throw new BadRequestException('La fecha de inicio debe ser anterior a la fecha de fin');
      }

      // Ensure limit is valid
      const resultLimit = Math.max(1, Math.min(50, limit || 10));

      // Construir filtros
      const whereClause: any = {
        createdAt: {
          gte: start,
          lte: end,
        },
        status: 'COMPLETED',
      };

      // Filtrar por entidad si se proporciona
      if (entityId) {
        whereClause.entityId = entityId;
      }

      // Get sales items for the period
      const saleItems = await this.prisma.saleItem.findMany({
        where: {
          sale: whereClause
        },
        include: {
          product: {
            select: {
              id: true,
              name: true,
              sku: true,
              retailPrice: true,
              costPrice: true,
              category: {
                select: { name: true }
              },
              brand: {
                select: { name: true }
              }
            }
          }
        }
      });
      
      type ProductSaleType = {
        product: {
          id: string;
          name: string;
          sku: string;
          retailPrice: number;
          costPrice: number;
          category: string;
          brand: string;
        };
        soldQuantity: number;
        revenue: number;
        cost: number;
        profit: number;
      };
      
      const productSales: Record<string, ProductSaleType> = {};
      
      for (const item of saleItems) {
        const productId = item.productId;
        
        if (!productSales[productId]) {
          productSales[productId] = {
            product: {
              id: item.product.id,
              name: item.product.name,
              sku: item.product.sku,
              retailPrice: Number(item.product.retailPrice),
              costPrice: Number(item.product.costPrice),
              category: item.product.category?.name || 'Sin categoría',
              brand: item.product.brand?.name || 'Sin marca'
            },
            soldQuantity: 0,
            revenue: 0,
            cost: 0,
            profit: 0
          };
        }
        
        const quantity = Number(item.quantity);
        const unitPrice = Number(item.unitPrice);
        const costPrice = Number(item.product.costPrice);
        
        productSales[productId].soldQuantity += quantity;
        productSales[productId].revenue += quantity * unitPrice;
        productSales[productId].cost += quantity * costPrice;
        productSales[productId].profit += quantity * (unitPrice - costPrice);
      }

      // Convert to array and sort by revenue
      const productsArray = Object.values(productSales);
      
      const sortedProducts = [...productsArray]
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, resultLimit);

      // Calculate total values
      let totalQuantity = 0;
      let totalRevenue = 0;
      let totalProfit = 0;
      
      for (const product of productsArray) {
        totalQuantity += product.soldQuantity;
        totalRevenue += product.revenue;
        totalProfit += product.profit;
      }
      
      return {
        products: sortedProducts,
        totalProducts: productsArray.length,
        totalQuantity,
        totalRevenue,
        totalProfit,
        period: {
          start: start.toISOString(),
          end: end.toISOString()
        }
      };
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(`Error al generar el reporte de productos más vendidos: ${error.message}`);
    }
  }
}
