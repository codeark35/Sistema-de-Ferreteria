import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateLocationDto } from './dto/create-location.dto';
import { UpdateLocationDto } from './dto/update-location.dto';
import { Status } from '@prisma/client';

@Injectable()
export class LocationsService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.location.findMany({
      where: { status: Status.ACTIVE },
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: string) {
    const location = await this.prisma.location.findUnique({
      where: { id },
    });
    
    if (!location) {
      throw new NotFoundException(`Location with ID ${id} not found`);
    }
    
    return location;
  }

  async create(createLocationDto: CreateLocationDto) {
    return this.prisma.location.create({
      data: createLocationDto as any,
    });
  }

  async update(id: string, updateLocationDto: UpdateLocationDto) {
    // Verify if the location exists
    await this.findOne(id);
    
    return this.prisma.location.update({
      where: { id },
      data: updateLocationDto as any,
    });
  }

  async remove(id: string) {
    // Verify if the location exists
    await this.findOne(id);
    
    return this.prisma.location.update({
      where: { id },
      data: { status: Status.INACTIVE },
    });
  }
}
