import { ApiProperty } from '@nestjs/swagger';

export class InventoryProductDto {
  @ApiProperty({ description: 'ID del producto' })
  id: string;

  @ApiProperty({ description: 'Nombre del producto' })
  name: string;

  @ApiProperty({ description: 'Código SKU del producto' })
  sku: string;

  @ApiProperty({ description: 'Stock actual' })
  currentStock: number;

  @ApiProperty({ description: 'Stock mínimo' })
  minStock: number;

  @ApiProperty({ description: 'Categoría del producto' })
  category: string;

  @ApiProperty({ description: 'Marca del producto' })
  brand: string;
}

export class TopValueProductDto {
  @ApiProperty({ description: 'ID del producto' })
  id: string;

  @ApiProperty({ description: 'Nombre del producto' })
  name: string;

  @ApiProperty({ description: 'Código SKU del producto' })
  sku: string;

  @ApiProperty({ description: 'Stock actual' })
  currentStock: number;

  @ApiProperty({ description: 'Valor del inventario a costo' })
  costValue: number;

  @ApiProperty({ description: 'Valor del inventario a precio de venta' })
  retailValue: number;
}

export class InventoryReportDto {
  @ApiProperty({ description: 'Número total de productos en inventario' })
  totalItems: number;

  @ApiProperty({ description: 'Valor total del inventario a costo' })
  totalCostValue: number;

  @ApiProperty({ description: 'Valor total del inventario a precio de venta' })
  totalRetailValue: number;

  @ApiProperty({ description: 'Ganancia potencial total' })
  potentialProfit: number;

  @ApiProperty({ description: 'Cantidad de productos con stock bajo' })
  lowStockCount: number;

  @ApiProperty({ description: 'Productos con stock bajo', type: [InventoryProductDto] })
  lowStock: InventoryProductDto[];

  @ApiProperty({ description: 'Productos con mayor valor en inventario', type: [TopValueProductDto] })
  topItemsByValue: TopValueProductDto[];

  @ApiProperty({ description: 'Fecha de actualización del reporte' })
  updatedAt: Date;
}
