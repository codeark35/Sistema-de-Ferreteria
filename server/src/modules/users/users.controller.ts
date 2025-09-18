import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  HttpCode,
  HttpStatus,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RateLimitGuard } from '../../common/guards/rate-limit.guard';
import { AdminGuard } from '../auth/guards/admin.guard';

@ApiTags('users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RateLimitGuard, AdminGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @ApiOperation({ summary: 'Crear un nuevo usuario' })
  @ApiResponse({ status: 201, description: 'Usuario creado exitosamente.' })
  @ApiResponse({ status: 409, description: 'El email ya está registrado.' })
  async create(@Body() createUserDto: CreateUserDto, @Request() req) {
    const entityId = createUserDto.entityId || req.user.entityId;
    return this.usersService.create(createUserDto, entityId);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener lista de usuarios' })
  @ApiResponse({ status: 200, description: 'Lista de usuarios obtenida exitosamente.' })
  async findAll(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
    @Query('search') search: string,
    @Request() req,
  ) {
    // Los administradores pueden ver usuarios de todas las entidades
    const entityId = req.user.role === 'admin' ? undefined : req.user.entityId;
    return this.usersService.findAll(entityId, {
      page: parseInt(page),
      limit: parseInt(limit),
      search,
    });
  }

  @Get('roles')
  @ApiOperation({ summary: 'Obtener roles disponibles' })
  @ApiResponse({ status: 200, description: 'Roles disponibles obtenidos exitosamente.' })
  async getAvailableRoles() {
    return this.usersService.getAvailableRoles();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener usuario por ID' })
  @ApiResponse({ status: 200, description: 'Usuario obtenido exitosamente.' })
  @ApiResponse({ status: 404, description: 'Usuario no encontrado.' })
  async findOne(@Param('id') id: string, @Request() req) {
    // Los administradores pueden ver usuarios de todas las entidades
    const entityId = req.user.role === 'admin' ? undefined : req.user.entityId;
    return this.usersService.findOne(id, entityId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar usuario' })
  @ApiResponse({ status: 200, description: 'Usuario actualizado exitosamente.' })
  @ApiResponse({ status: 404, description: 'Usuario no encontrado.' })
  @ApiResponse({ status: 409, description: 'El email ya está registrado.' })
  async update(
    @Param('id') id: string,
    @Body() updateUserDto: UpdateUserDto,
    @Request() req,
  ) {
    // Los administradores pueden actualizar usuarios de todas las entidades
    const entityId = req.user.role === 'admin' ? undefined : req.user.entityId;
    return this.usersService.update(id, updateUserDto, entityId);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Eliminar usuario' })
  @ApiResponse({ status: 204, description: 'Usuario eliminado exitosamente.' })
  @ApiResponse({ status: 404, description: 'Usuario no encontrado.' })
  async remove(@Param('id') id: string, @Request() req) {
    // Los administradores pueden eliminar usuarios de todas las entidades
    const entityId = req.user.role === 'admin' ? undefined : req.user.entityId;
    await this.usersService.remove(id, entityId);
  }

  @Post(':id/reset-password')
  @ApiOperation({ summary: 'Resetear contraseña de usuario' })
  @ApiResponse({ status: 200, description: 'Contraseña reseteada exitosamente.' })
  @ApiResponse({ status: 404, description: 'Usuario no encontrado.' })
  async resetPassword(
    @Param('id') id: string,
    @Body('newPassword') newPassword: string,
    @Request() req,
  ) {
    // Los administradores pueden resetear contraseñas de usuarios de todas las entidades
    const entityId = req.user.role === 'admin' ? undefined : req.user.entityId;
    return this.usersService.resetPassword(id, newPassword, entityId);
  }
}
