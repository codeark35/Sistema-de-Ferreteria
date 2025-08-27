import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateEntityDto } from './dto/create-entity.dto';
import { UpdateEntityDto } from './dto/update-entity.dto';
import { User, Entity } from '@prisma/client';

interface PaginationParams {
  page: number;
  limit: number;
  search?: string;
}

@Injectable()
export class EntitiesService {
  constructor(private prisma: PrismaService) {}

  async create(createEntityDto: CreateEntityDto, user: User): Promise<Entity> {
    // Solo administradores del sistema pueden crear entidades
    if (user.role !== 'admin') {
      throw new ForbiddenException('Solo los administradores pueden crear entidades');
    }

    return this.prisma.entity.create({
      data: createEntityDto,
    });
  }

  async findAll(params: PaginationParams, user: User) {
    const { page, limit, search } = params;
    const skip = (page - 1) * limit;

    // Solo administradores del sistema pueden ver todas las entidades
    if (user.role !== 'admin') {
      throw new ForbiddenException('Solo los administradores pueden ver todas las entidades');
    }

    const where = search
      ? {
          OR: [
            { name: { contains: search, mode: 'insensitive' as const } },
            { businessName: { contains: search, mode: 'insensitive' as const } },
            { email: { contains: search, mode: 'insensitive' as const } },
          ],
        }
      : {};

    const [items, totalItems] = await Promise.all([
      this.prisma.entity.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.entity.count({ where }),
    ]);

    const totalPages = Math.ceil(totalItems / limit);

    return {
      items,
      meta: {
        totalItems,
        itemCount: items.length,
        itemsPerPage: limit,
        totalPages,
        currentPage: page,
      },
    };
  }

  async getCurrentEntity(user: User): Promise<Entity> {
    const userWithEntity = await this.prisma.user.findUnique({
      where: { id: user.id },
      include: { entity: true },
    });

    if (!userWithEntity?.entity) {
      throw new NotFoundException('Entidad no encontrada');
    }

    return userWithEntity.entity;
  }

  async findOne(id: string, user: User): Promise<Entity> {
    // Solo administradores del sistema o usuarios de la misma entidad pueden ver detalles
    if (user.role !== 'admin' && user.entityId !== id) {
      throw new ForbiddenException('No tienes permisos para ver esta entidad');
    }

    const entity = await this.prisma.entity.findUnique({
      where: { id },
    });

    if (!entity) {
      throw new NotFoundException('Entidad no encontrada');
    }

    return entity;
  }

  async update(id: string, updateEntityDto: UpdateEntityDto, user: User): Promise<Entity> {
    // Solo administradores del sistema o administradores de la entidad pueden actualizar
    if (user.role !== 'admin' && (user.entityId !== id || user.role !== 'entity_admin')) {
      throw new ForbiddenException('No tienes permisos para actualizar esta entidad');
    }

    const entity = await this.prisma.entity.findUnique({
      where: { id },
    });

    if (!entity) {
      throw new NotFoundException('Entidad no encontrada');
    }

    return this.prisma.entity.update({
      where: { id },
      data: updateEntityDto,
    });
  }

  async remove(id: string, user: User): Promise<void> {
    // Solo administradores del sistema pueden eliminar entidades
    if (user.role !== 'admin') {
      throw new ForbiddenException('Solo los administradores pueden eliminar entidades');
    }

    const entity = await this.prisma.entity.findUnique({
      where: { id },
    });

    if (!entity) {
      throw new NotFoundException('Entidad no encontrada');
    }

    await this.prisma.entity.delete({
      where: { id },
    });
  }
}
