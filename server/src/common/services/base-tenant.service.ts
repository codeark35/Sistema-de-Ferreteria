import { PrismaService } from '../prisma/prisma.service';

export abstract class BaseTenantService {
  constructor(protected readonly prisma: PrismaService) {}

  /**
   * Crea un whereClause que incluye automáticamente el filtro de entityId
   */
  protected createTenantWhere(additionalWhere: any = {}, entityId?: string): any {
    return {
      ...(entityId && { entityId }),
      ...additionalWhere,
    };
  }

  /**
   * Crea un whereClause para búsquedas que incluye OR conditions y filtro de entidad
   */
  protected createSearchWhere(
    searchFields: string[], 
    search?: string, 
    additionalWhere: any = {}, 
    entityId?: string
  ): any {
    const baseWhere = this.createTenantWhere(additionalWhere, entityId);
    
    if (!search) {
      return baseWhere;
    }

    const searchConditions = searchFields.map(field => ({
      [field]: { contains: search, mode: 'insensitive' as any }
    }));

    return {
      ...baseWhere,
      OR: searchConditions,
    };
  }

  /**
   * Crear paginación estándar con filtro de entidad
   */
  protected async findManyWithPagination<T>(
    model: any, 
    page: number, 
    limit: number, 
    whereClause: any, 
    include?: any,
    orderBy?: any
  ) {
    const skip = (page - 1) * +limit;
    const take = +limit;

    const [items, totalItems] = await Promise.all([
      model.findMany({
        where: whereClause,
        skip,
        take,
        include,
        orderBy,
      }),
      model.count({
        where: whereClause,
      }),
    ]);

    return {
      items,
      meta: {
        totalItems,
        itemCount: items.length,
        itemsPerPage: limit,
        totalPages: Math.ceil(totalItems / limit),
        currentPage: page,
      },
    };
  }

  /**
   * Buscar por ID con filtro de entidad
   */
  protected async findUniqueWithTenant<T>(
    model: any,
    id: string,
    entityId?: string,
    include?: any
  ): Promise<T | null> {
    return model.findUnique({
      where: this.createTenantWhere({ id }, entityId),
      include,
    });
  }
}
