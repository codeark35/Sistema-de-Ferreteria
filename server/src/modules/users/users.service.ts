import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User, Prisma } from '@prisma/client';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async create(createUserDto: CreateUserDto, entityId: string): Promise<User> {
    // Verificar si el email ya existe
    const existingUser = await this.prisma.user.findUnique({
      where: { email: createUserDto.email }
    });

    if (existingUser) {
      throw new ConflictException('El email ya está registrado');
    }

    // Hash de la contraseña
    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);

    // Generar username desde el email
    const username = createUserDto.email.split('@')[0];

    // Extraer entityId del DTO y usar el del parámetro
    const { entityId: _, ...userData } = createUserDto;

    return this.prisma.user.create({
      data: {
        ...userData,
        username,
        password: hashedPassword,
        entityId,
      },
      include: {
        entity: true,
      },
    });
  }

  async findAll(entityId?: string, params?: {
    page?: number;
    limit?: number;
    search?: string;
  }) {
    const { page = 1, limit = 10, search } = params || {};
    const skip = (page - 1) * limit;

    const where: Prisma.UserWhereInput = {
      ...(entityId && { entityId }), // Solo filtrar por entityId si se proporciona
      ...(search && {
        OR: [
          { firstName: { contains: search, mode: 'insensitive' } },
          { lastName: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    const [items, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip,
        take: limit,
        include: {
          entity: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      items,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string, entityId?: string): Promise<User> {
    const whereClause = entityId ? { id, entityId } : { id };
    
    const user = await this.prisma.user.findFirst({
      where: whereClause,
      include: {
        entity: true,
      },
    });

    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    return user;
  }

  async update(id: string, updateUserDto: UpdateUserDto, entityId?: string): Promise<User> {
    const user = await this.findOne(id, entityId);

    // Si se actualiza el email, verificar que no exista
    if (updateUserDto.email && updateUserDto.email !== user.email) {
      const existingUser = await this.prisma.user.findUnique({
        where: { email: updateUserDto.email }
      });

      if (existingUser) {
        throw new ConflictException('El email ya está registrado');
      }
    }

    // Si se actualiza la contraseña, hacer hash
    let dataToUpdate = { ...updateUserDto };
    if (updateUserDto.password) {
      dataToUpdate.password = await bcrypt.hash(updateUserDto.password, 10);
    }

    return this.prisma.user.update({
      where: { id },
      data: dataToUpdate,
      include: {
        entity: true,
      },
    });
  }

  async remove(id: string, entityId?: string): Promise<void> {
    // Si es admin (entityId undefined), buscar el usuario sin filtro de entidad
    if (entityId) {
      await this.findOne(id, entityId);
    } else {
      // Para admins, verificar que el usuario existe sin filtro de entidad
      const user = await this.prisma.user.findUnique({
        where: { id },
      });
      
      if (!user) {
        throw new NotFoundException('Usuario no encontrado');
      }
    }
    
    await this.prisma.user.delete({
      where: { id },
    });
  }

  async resetPassword(id: string, newPassword: string, entityId?: string): Promise<User> {
    await this.findOne(id, entityId);
    
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    
    return this.prisma.user.update({
      where: { id },
      data: { password: hashedPassword },
      include: {
        entity: true,
      },
    });
  }

  async getAvailableRoles(): Promise<string[]> {
    return ['admin', 'manager', 'employee'];
  }
}
