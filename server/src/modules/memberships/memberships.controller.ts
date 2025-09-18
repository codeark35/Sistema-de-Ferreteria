import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RateLimitGuard } from '../../common/guards/rate-limit.guard';
import { MembershipsService } from './memberships.service';

@ApiTags('memberships')
@Controller('memberships')
@UseGuards(JwtAuthGuard, RateLimitGuard)
@ApiBearerAuth()
export class MembershipsController {
  constructor(private readonly membershipsService: MembershipsService) {}

  @Get('plans')
  @ApiOperation({ summary: 'Obtener todos los planes de membresía disponibles' })
  @ApiResponse({ 
    status: 200, 
    description: 'Lista de planes de membresía obtenida exitosamente.' 
  })
  async getAvailablePlans() {
    return this.membershipsService.getAvailablePlans();
  }

  @Get('current')
  @ApiOperation({ summary: 'Obtener membresía actual del usuario' })
  @ApiResponse({ 
    status: 200, 
    description: 'Información de membresía actual obtenida exitosamente.' 
  })
  async getCurrentMembership(@Request() req) {
    const userId = req.user.sub;
    return this.membershipsService.getCurrentUserMembership(userId);
  }
}