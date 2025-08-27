import { Injectable } from '@nestjs/common';
import { PrismaService } from './prisma/prisma.service';

@Injectable()
export abstract class BaseTenantService {
  protected prisma: PrismaService;

  constructor(prisma: PrismaService) {
    this.prisma = prisma;
  }

  /**
   * Crea condiciones WHERE con filtro de entidad
   */
  protected createTenantWhere(entityId?: string, additionalWhere: any = {}) {
    return {
      ...(entityId && { entityId }),
      ...additionalWhere,
    };
  }

  /**
   * Busca registros con paginación y filtro de entidad
   */
  protected async findManyWithPagination(
    model: string,
    where: any,
    page: number = 1,
    limit: number = 10,
    include?: any,
    orderBy?: any
  ) {
    const skip = (page - 1) * limit;
    
    const [data, total] = await Promise.all([
      (this.prisma as any)[model].findMany({
        where,
        skip,
        take: limit,
        include,
        orderBy: orderBy || { createdAt: 'desc' },
      }),
      (this.prisma as any)[model].count({ where }),
    ]);

    return {
      items: data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Crea condiciones de búsqueda con soporte multi-tenant
   */
  protected createSearchWhere(
    search?: string,
    searchFields: string[] = [],
    entityId?: string,
    additionalWhere: any = {}
  ) {
    const where: any = {
      ...(entityId && { entityId }),
      ...additionalWhere,
    };

    if (search && searchFields.length > 0) {
      where.OR = searchFields.map(field => ({
        [field]: {
          contains: search,
          mode: 'insensitive' as any,
        },
      }));
    }

    return where;
  }

  /**
   * Verifica si un registro pertenece a la entidad especificada
   */
  protected async verifyEntityOwnership(
    model: string,
    id: string,
    entityId?: string
  ): Promise<boolean> {
    if (!entityId) {
      return true; // Si no se especifica entidad, permitir acceso (para super admin)
    }

    const record = await (this.prisma as any)[model].findUnique({
      where: { id },
      select: { entityId: true },
    });

    return record?.entityId === entityId;
  }

  /**
   * Encuentra un registro único con verificación de entidad
   */
  protected async findUniqueWithTenant(
    model: string,
    id: string,
    entityId?: string,
    include?: any
  ) {
    const where: any = { id };
    if (entityId) {
      where.entityId = entityId;
    }

    return (this.prisma as any)[model].findUnique({
      where,
      include,
    });
  }
}
