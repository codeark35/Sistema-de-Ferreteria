import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateSupplierDto } from './dto/create-supplier.dto';
import { UpdateSupplierDto } from './dto/update-supplier.dto';

@Injectable()
export class SuppliersService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(page: number, limit: number, search?: string, entityId?: string) {
    const skip = (page - 1) * +limit;  // Convertir a número
    const take = +limit;  // Convertir a número
    
    const where = {
      ...(entityId && { entityId }),
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' as any } },
          { businessName: { contains: search, mode: 'insensitive' as any } },
          { taxId: { contains: search, mode: 'insensitive' as any } },
        ],
      }),
    };

    const [suppliers, totalItems] = await Promise.all([
      this.prisma.supplier.findMany({
        where,
        skip,
        take,
        orderBy: { name: 'asc' },
      }),
      this.prisma.supplier.count({
        where,
      }),
    ]);

    return {
      items: suppliers,
      meta: {
        totalItems,
        itemCount: suppliers.length,
        itemsPerPage: limit,
        totalPages: Math.ceil(totalItems / limit),
        currentPage: page,
      },
    };
  }

  async findOne(id: string, entityId?: string) {
    const whereClause = {
      id,
      ...(entityId && { entityId }),
    };

    const supplier = await this.prisma.supplier.findUnique({
      where: whereClause,
    });

    if (!supplier) {
      throw new NotFoundException(`Proveedor con ID ${id} no encontrado`);
    }

    return supplier;
  }

  async create(createSupplierDto: CreateSupplierDto, entityId: string) {
    try {
      // Verificar si ya existe un proveedor con el mismo taxId (si se proporciona)
      if (createSupplierDto.taxId) {
        const existingSupplier = await this.prisma.supplier.findUnique({
          where: { taxId: createSupplierDto.taxId },
        });

        if (existingSupplier) {
          throw new BadRequestException(`Ya existe un proveedor con el número de identificación fiscal ${createSupplierDto.taxId}`);
        }
      }

      return this.prisma.supplier.create({
        data: {
          ...createSupplierDto,
          entityId: entityId,
        },
      });
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(`Error al crear el proveedor: ${error.message}`);
    }
  }

  async update(id: string, updateSupplierDto: UpdateSupplierDto, entityId?: string) {
    try {
      // Verificar si el proveedor existe y pertenece a la entidad
      const whereClause = {
        id,
        ...(entityId && { entityId }),
      };

      const supplier = await this.prisma.supplier.findUnique({
        where: whereClause,
      });

      if (!supplier) {
        throw new NotFoundException(`Proveedor con ID ${id} no encontrado`);
      }

      // Verificar si ya existe un proveedor con el mismo taxId (si se proporciona)
      if (updateSupplierDto.taxId) {
        const existingSupplier = await this.prisma.supplier.findFirst({
          where: {
            taxId: updateSupplierDto.taxId,
            id: { not: id },
            ...(entityId && { entityId }),
          },
        });

        if (existingSupplier) {
          throw new BadRequestException(`Ya existe un proveedor con el número de identificación fiscal ${updateSupplierDto.taxId}`);
        }
      }

      return this.prisma.supplier.update({
        where: { id },
        data: updateSupplierDto,
      });
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(`Error al actualizar el proveedor: ${error.message}`);
    }
  }

  async remove(id: string, entityId?: string) {
    try {
      // Verificar si el proveedor existe y pertenece a la entidad
      const whereClause = {
        id,
        ...(entityId && { entityId }),
      };

      const supplier = await this.prisma.supplier.findUnique({
        where: whereClause,
      });

      if (!supplier) {
        throw new NotFoundException(`Proveedor con ID ${id} no encontrado`);
      }

      // Verificar si hay relaciones que dependen de este proveedor
      const supplierProductsCount = await this.prisma.supplierProduct.count({
        where: { supplierId: id },
      });

      const purchasesCount = await this.prisma.purchase.count({
        where: { supplierId: id },
      });

      if (supplierProductsCount > 0 || purchasesCount > 0) {
        throw new BadRequestException(
          `No se puede eliminar el proveedor porque tiene ${supplierProductsCount} productos y ${purchasesCount} compras asociadas`,
        );
      }

      // Eliminar el proveedor
      await this.prisma.supplier.delete({
        where: { id },
      });

      return {
        id,
        message: `Proveedor con ID ${id} eliminado exitosamente`,
      };
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(`Error al eliminar el proveedor: ${error.message}`);
    }
  }
}
