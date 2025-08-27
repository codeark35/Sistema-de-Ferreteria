import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateBrandDto } from './dto/create-brand.dto';
import { UpdateBrandDto } from './dto/update-brand.dto';
import { Status } from '@prisma/client';

@Injectable()
export class BrandsService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.brand.findMany({
      where: { status: Status.ACTIVE },
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: string) {
    const brand = await this.prisma.brand.findUnique({
      where: { id },
    });
    
    if (!brand) {
      throw new NotFoundException(`Brand with ID ${id} not found`);
    }
    
    return brand;
  }

  async create(createBrandDto: CreateBrandDto) {
    return this.prisma.brand.create({
      data: createBrandDto as any,
    });
  }

  async update(id: string, updateBrandDto: UpdateBrandDto) {
    // Verify if the brand exists
    await this.findOne(id);
    
    return this.prisma.brand.update({
      where: { id },
      data: updateBrandDto as any,
    });
  }

  async remove(id: string) {
    // Verify if the brand exists
    await this.findOne(id);
    
    return this.prisma.brand.update({
      where: { id },
      data: { status: Status.INACTIVE },
    });
  }
}
