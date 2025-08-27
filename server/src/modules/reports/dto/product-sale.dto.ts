import { ApiProperty } from '@nestjs/swagger';

export class ProductDto {
  @ApiProperty({ description: 'ID del producto' })
  id: string;

  @ApiProperty({ description: 'Nombre del producto' })
  name: string;

  @ApiProperty({ description: 'Código SKU del producto' })
  sku: string;

  @ApiProperty({ description: 'Precio de venta' })
  retailPrice: number;

  @ApiProperty({ description: 'Precio de costo' })
  costPrice: number;

  @ApiProperty({ description: 'Categoría del producto' })
  category: string;

  @ApiProperty({ description: 'Marca del producto' })
  brand: string;
}

export class ProductSaleDto {
  @ApiProperty({ description: 'Información del producto' })
  product: ProductDto;

  @ApiProperty({ description: 'Cantidad vendida' })
  soldQuantity: number;

  @ApiProperty({ description: 'Ingreso total generado' })
  revenue: number;

  @ApiProperty({ description: 'Costo total' })
  cost: number;

  @ApiProperty({ description: 'Ganancia total' })
  profit: number;
}

export class TopProductsReportDto {
  @ApiProperty({ description: 'Lista de productos más vendidos', type: [ProductSaleDto] })
  products: ProductSaleDto[];

  @ApiProperty({ description: 'Total de productos vendidos diferentes' })
  totalProducts: number;

  @ApiProperty({ description: 'Cantidad total vendida' })
  totalQuantity: number;

  @ApiProperty({ description: 'Ingreso total generado' })
  totalRevenue: number;

  @ApiProperty({ description: 'Ganancia total' })
  totalProfit: number;

  @ApiProperty({ description: 'Información del período' })
  period: {
    start: string;
    end: string;
  };
}
