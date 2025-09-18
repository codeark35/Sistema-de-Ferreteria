import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards } from '@nestjs/common';
import { EntitiesService } from './entities.service';
import { CreateEntityDto } from './dto/create-entity.dto';
import { UpdateEntityDto } from './dto/update-entity.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RateLimitGuard } from '../../common/guards/rate-limit.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '@prisma/client';

@Controller('entities')
@UseGuards(JwtAuthGuard, RateLimitGuard)
export class EntitiesController {
  constructor(private readonly entitiesService: EntitiesService) {}

  @Post()
  create(@Body() createEntityDto: CreateEntityDto, @CurrentUser() user) {
    return this.entitiesService.create(createEntityDto, user);
  }

  @Get()
  findAll(
    @CurrentUser() user,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string
  ) {
    const pageNum = page ? parseInt(page, 10) : 1;
    const limitNum = limit ? parseInt(limit, 10) : 10;
    
    return this.entitiesService.findAll(
      {
        page: pageNum,
        limit: limitNum,
        search
      },
      user
    );
  }

  @Get('current')
  getCurrentEntity(@CurrentUser() user) {
    return this.entitiesService.getCurrentEntity(user);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @CurrentUser() user) {
    return this.entitiesService.findOne(id, user);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateEntityDto: UpdateEntityDto, @CurrentUser() user) {
    return this.entitiesService.update(id, updateEntityDto, user);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @CurrentUser() user) {
    return this.entitiesService.remove(id, user);
  }
}
