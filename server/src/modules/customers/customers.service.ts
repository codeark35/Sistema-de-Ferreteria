import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';

@Injectable()
export class CustomersService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(page: number, limit: number, search?: string, entityId?: string) {
    const skip = (page - 1) * +limit;  // Convertir a número
    const take = +limit;  // Convertir a número
    
    const whereClause = {
      ...(entityId && { entityId }),
      ...(search && {
        OR: [
          { firstName: { contains: search, mode: 'insensitive' as any } },
          { lastName: { contains: search, mode: 'insensitive' as any } },
          { email: { contains: search, mode: 'insensitive' as any } },
          { businessName: { contains: search, mode: 'insensitive' as any } },
          { code: { contains: search, mode: 'insensitive' as any } },
        ],
      }),
    };

    const [customers, totalItems] = await Promise.all([
      this.prisma.customer.findMany({
        where: whereClause,
        skip,
        take,
        orderBy: { lastName: 'asc' },
      }),
      this.prisma.customer.count({
        where: whereClause,
      }),
    ]);

    return {
      items: customers,
      meta: {
        totalItems,
        itemCount: customers.length,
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

    const customer = await this.prisma.customer.findUnique({
      where: whereClause,
    });

    if (!customer) {
      throw new NotFoundException(`Cliente con ID ${id} no encontrado`);
    }

    return customer;
  }

  async create(createCustomerDto: CreateCustomerDto, entityId: string) {
    try {
      // Verificar si ya existe un cliente con el mismo código
      const existingCustomerByCode = await this.prisma.customer.findUnique({
        where: { code: createCustomerDto.code },
      });

      if (existingCustomerByCode) {
        throw new BadRequestException(`Ya existe un cliente con el código ${createCustomerDto.code}`);
      }

      // Verificar si ya existe un cliente con el mismo taxId (si se proporciona)
      if (createCustomerDto.taxId) {
        const existingCustomerByTaxId = await this.prisma.customer.findUnique({
          where: { taxId: createCustomerDto.taxId },
        });

        if (existingCustomerByTaxId) {
          throw new BadRequestException(`Ya existe un cliente con el número de identificación fiscal ${createCustomerDto.taxId}`);
        }
      }

      // Preparar datos para la creación
      const customerData = {
        ...createCustomerDto,
        // Convertir datos de tipos
        birthDate: createCustomerDto.birthDate ? new Date(createCustomerDto.birthDate) : undefined,
        creditLimit: createCustomerDto.creditLimit ? parseFloat(createCustomerDto.creditLimit.toString()) : undefined,
        discount: createCustomerDto.discount ? parseFloat(createCustomerDto.discount.toString()) : undefined,
        entityId: entityId,
      };

      return this.prisma.customer.create({
        data: customerData,
      });
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(`Error al crear el cliente: ${error.message}`);
    }
  }

  async update(id: string, updateCustomerDto: UpdateCustomerDto, entityId?: string) {
    try {
      // Verificar si el cliente existe y pertenece a la entidad
      const whereClause = {
        id,
        ...(entityId && { entityId }),
      };

      const customer = await this.prisma.customer.findUnique({
        where: whereClause,
      });

      if (!customer) {
        throw new NotFoundException(`Cliente con ID ${id} no encontrado`);
      }

      // Verificar si ya existe un cliente con el mismo código (si se proporciona)
      if (updateCustomerDto.code) {
        const existingCustomerByCode = await this.prisma.customer.findFirst({
          where: {
            code: updateCustomerDto.code,
            id: { not: id },
            ...(entityId && { entityId }),
          },
        });

        if (existingCustomerByCode) {
          throw new BadRequestException(`Ya existe un cliente con el código ${updateCustomerDto.code}`);
        }
      }

      // Verificar si ya existe un cliente con el mismo taxId (si se proporciona)
      if (updateCustomerDto.taxId) {
        const existingCustomerByTaxId = await this.prisma.customer.findFirst({
          where: {
            taxId: updateCustomerDto.taxId,
            id: { not: id },
            ...(entityId && { entityId }),
          },
        });

        if (existingCustomerByTaxId) {
          throw new BadRequestException(`Ya existe un cliente con el número de identificación fiscal ${updateCustomerDto.taxId}`);
        }
      }

      // Preparar datos para la actualización
      const customerData = {
        ...updateCustomerDto,
        // Convertir datos de tipos
        birthDate: updateCustomerDto.birthDate ? new Date(updateCustomerDto.birthDate) : undefined,
        creditLimit: updateCustomerDto.creditLimit ? parseFloat(updateCustomerDto.creditLimit.toString()) : undefined,
        discount: updateCustomerDto.discount ? parseFloat(updateCustomerDto.discount.toString()) : undefined,
      };

      return this.prisma.customer.update({
        where: { id },
        data: customerData,
      });
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(`Error al actualizar el cliente: ${error.message}`);
    }
  }

  async remove(id: string, entityId?: string) {
    try {
      // Verificar si el cliente existe y pertenece a la entidad
      const whereClause = {
        id,
        ...(entityId && { entityId }),
      };

      const customer = await this.prisma.customer.findUnique({
        where: whereClause,
      });

      if (!customer) {
        throw new NotFoundException(`Cliente con ID ${id} no encontrado`);
      }

      // Verificar si el cliente tiene ventas asociadas
      const salesCount = await this.prisma.sale.count({
        where: { customerId: id },
      });

      if (salesCount > 0) {
        throw new BadRequestException(`No se puede eliminar el cliente porque tiene ${salesCount} ventas asociadas`);
      }

      return this.prisma.customer.delete({
        where: { id },
      });
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(`Error al eliminar el cliente: ${error.message}`);
    }
  }
}
