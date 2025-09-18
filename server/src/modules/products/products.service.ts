import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CacheService } from '../../common/cache/cache.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Decimal } from '@prisma/client/runtime/library';

@Injectable()
export class ProductsService {
  constructor(
    private prisma: PrismaService,
    private cacheService: CacheService
  ) {}

  /**
   * Genera un SKU único automáticamente
   * Formato: [PREFIJO_CATEGORIA]-[NUMERO_SECUENCIAL]
   * Ejemplo: HER-001, MAT-001, FON-001
   */
  private async generateSku(categoryId: string): Promise<string> {
    // Obtener la categoría para el prefijo
    const category = await this.prisma.category.findUnique({
      where: { id: categoryId },
    });

    if (!category) {
      throw new NotFoundException('Categoría no encontrada');
    }

    // Generar prefijo basado en el nombre de la categoría
    const prefix = this.generateCategoryPrefix(category.name);

    // Buscar el último SKU con este prefijo
    const lastProduct = await this.prisma.product.findFirst({
      where: {
        sku: {
          startsWith: prefix + '-',
        },
      },
      orderBy: {
        sku: 'desc',
      },
    });

    let nextNumber = 1;
    if (lastProduct) {
      // Extraer el número del último SKU
      const lastSkuParts = lastProduct.sku.split('-');
      if (lastSkuParts.length === 2) {
        const lastNumber = parseInt(lastSkuParts[1]);
        if (!isNaN(lastNumber)) {
          nextNumber = lastNumber + 1;
        }
      }
    }

    // Formatear el número con ceros a la izquierda
    const formattedNumber = nextNumber.toString().padStart(3, '0');
    
    return `${prefix}-${formattedNumber}`;
  }

  /**
   * Genera un prefijo de 3 letras basado en el nombre de la categoría
   */
  private generateCategoryPrefix(categoryName: string): string {
    // Mapeo de categorías conocidas
    const categoryMap: { [key: string]: string } = {
      'Herramientas': 'HER',
      'Materiales de Construcción': 'MAT',
      'Fontanería': 'FON',
      'Electricidad': 'ELE',
      'Ferretería General': 'FER',
      'Pinturas': 'PIN',
      'Jardín': 'JAR',
    };

    // Si existe un mapeo específico, usarlo
    if (categoryMap[categoryName]) {
      return categoryMap[categoryName];
    }

    // Si no, generar uno automáticamente
    const words = categoryName.split(' ');
    if (words.length >= 2) {
      // Tomar las primeras letras de las primeras palabras
      return (words[0].substring(0, 2) + words[1].substring(0, 1)).toUpperCase();
    } else {
      // Tomar las primeras 3 letras de la palabra
      return categoryName.substring(0, 3).toUpperCase();
    }
  }

  async create(createProductDto: CreateProductDto, entityId: string) {
    // Generar SKU automáticamente si no se proporciona
    let sku = createProductDto.sku;
    if (!sku || sku.trim() === '') {
      sku = await this.generateSku(createProductDto.categoryId);
    } else {
      // Verificar si el SKU manual ya existe
      const existingSku = await this.prisma.product.findUnique({
        where: { sku: sku },
      });

      if (existingSku) {
        throw new ConflictException('El SKU ya existe');
      }
    }

    // Verificar si el código de barras ya existe (si se proporciona)
    if (createProductDto.barcode) {
      const existingBarcode = await this.prisma.product.findUnique({
        where: { barcode: createProductDto.barcode },
      });

      if (existingBarcode) {
        throw new ConflictException('El código de barras ya existe');
      }
    }

    return this.prisma.product.create({
      data: {
        ...createProductDto,
        sku, // Usar el SKU generado o validado
        costPrice: new Decimal(createProductDto.costPrice),
        retailPrice: new Decimal(createProductDto.retailPrice),
        wholesalePrice: new Decimal(createProductDto.wholesalePrice),
        currentStock: new Decimal(createProductDto.currentStock),
        minStock: new Decimal(createProductDto.minStock),
        maxStock: createProductDto.maxStock ? new Decimal(createProductDto.maxStock) : null,
        taxRate: new Decimal(createProductDto.taxRate),
        weight: createProductDto.weight ? new Decimal(createProductDto.weight) : null,
        entityId: entityId,
      },
      include: {
        category: true,
        brand: true,
        location: true,
      },
    });
  }

  async findAll(page = 1, limit = 10, search?: string, categoryId?: string, entityId?: string) {
    // Crear clave de caché única
    const cacheKey = `products:${entityId}:${page}:${limit}:${search || 'all'}:${categoryId || 'all'}`;
    
    // Intentar obtener del caché primero
    const cached = await this.cacheService.get(cacheKey);
    if (cached) {
      return cached;
    }

    const skip = (page - 1) * limit;
    
    const where: any = {
      ...(entityId && { entityId }),
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' as any } },
          { sku: { contains: search, mode: 'insensitive' as any } },
          { barcode: { contains: search, mode: 'insensitive' as any } },
        ],
      }),
      ...(categoryId && { categoryId }),
    };

    const [products, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        skip,
        take: limit,
        include: {
          category: true,
          brand: true,
          location: true,
        },
        orderBy: { name: 'asc' },
      }),
      this.prisma.product.count({ where }),
    ]);

    const result = {
      data: products,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };

    // Cachear resultado por 2 minutos (búsquedas) o 5 minutos (listas generales)
    const ttl = search ? 2 * 60 * 1000 : 5 * 60 * 1000;
    await this.cacheService.set(cacheKey, result, ttl);

    return result;
  }

  async findOne(id: string, entityId?: string) {
    const whereClause = {
      id,
      ...(entityId && { entityId }),
    };

    const product = await this.prisma.product.findUnique({
      where: whereClause,
      include: {
        category: true,
        brand: true,
        location: true,
        suppliers: {
          include: {
            supplier: true,
          },
        },
        kitItems: {
          include: {
            component: true,
          },
        },
      },
    });

    if (!product) {
      throw new NotFoundException('Producto no encontrado');
    }

    return product;
  }

  async update(id: string, updateProductDto: UpdateProductDto, entityId?: string) {
    await this.findOne(id, entityId); // Verificar que existe y pertenece a la entidad

    // Verificar SKU duplicado si se está actualizando
    if (updateProductDto.sku) {
      const existingSku = await this.prisma.product.findUnique({
        where: { sku: updateProductDto.sku },
      });

      if (existingSku && existingSku.id !== id) {
        throw new ConflictException('El SKU ya existe');
      }
    }

    // Verificar código de barras duplicado si se está actualizando
    if (updateProductDto.barcode) {
      const existingBarcode = await this.prisma.product.findUnique({
        where: { barcode: updateProductDto.barcode },
      });

      if (existingBarcode && existingBarcode.id !== id) {
        throw new ConflictException('El código de barras ya existe');
      }
    }

    return this.prisma.product.update({
      where: { id },
      data: {
        ...updateProductDto,
        ...(updateProductDto.costPrice && { costPrice: new Decimal(updateProductDto.costPrice) }),
        ...(updateProductDto.retailPrice && { retailPrice: new Decimal(updateProductDto.retailPrice) }),
        ...(updateProductDto.wholesalePrice && { wholesalePrice: new Decimal(updateProductDto.wholesalePrice) }),
        ...(updateProductDto.currentStock && { currentStock: new Decimal(updateProductDto.currentStock) }),
        ...(updateProductDto.minStock && { minStock: new Decimal(updateProductDto.minStock) }),
        ...(updateProductDto.maxStock && { maxStock: new Decimal(updateProductDto.maxStock) }),
        ...(updateProductDto.taxRate && { taxRate: new Decimal(updateProductDto.taxRate) }),
        ...(updateProductDto.weight && { weight: new Decimal(updateProductDto.weight) }),
      },
      include: {
        category: true,
        brand: true,
        location: true,
      },
    });
  }

  async remove(id: string, entityId?: string) {
    await this.findOne(id, entityId); // Verificar que existe y pertenece a la entidad

    return this.prisma.product.delete({
      where: { id },
    });
  }

  async getLowStock(entityId?: string) {
    const whereClause: any = {
      isActive: true,
      currentStock: {
        lt: this.prisma.product.fields.minStock,
      },
    };

    // Filtrar por entidad si se proporciona
    if (entityId) {
      whereClause.entityId = entityId;
    }

    return this.prisma.product.findMany({
      where: whereClause,
      include: {
        category: true,
        brand: true,
        location: true,
      },
      orderBy: { currentStock: 'asc' },
    });
  }
}
