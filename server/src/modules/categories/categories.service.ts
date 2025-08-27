import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { Status } from '@prisma/client';

@Injectable()
export class CategoriesService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.category.findMany({
      where: { status: Status.ACTIVE },
      include: {
        parent: true,
      },
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: string) {
    const category = await this.prisma.category.findUnique({
      where: { id },
      include: {
        parent: true,
        children: true,
      },
    });
    
    if (!category) {
      throw new NotFoundException(`Category with ID ${id} not found`);
    }
    
    return category;
  }

  async create(createCategoryDto: CreateCategoryDto) {
    return this.prisma.category.create({
      data: createCategoryDto as any,
    });
  }

  async update(id: string, updateCategoryDto: UpdateCategoryDto) {
    // Verify if the category exists
    await this.findOne(id);
    
    return this.prisma.category.update({
      where: { id },
      data: updateCategoryDto as any,
    });
  }

  async remove(id: string) {
    // Verify if the category exists
    await this.findOne(id);
    
    return this.prisma.category.update({
      where: { id },
      data: { status: Status.INACTIVE },
    });
  }
}
