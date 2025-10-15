import { Controller, Post, HttpCode, HttpStatus, Param, Body } from '@nestjs/common';
import { MembershipAdminService } from './membership-admin.service';

interface TestAssignDto {
  userId: string;
  planId: number;
  notifyUser?: boolean;
}

@Controller('maintenance')
export class MaintenanceController {
  constructor(private readonly membershipAdminService: MembershipAdminService) {}

  @Post('cleanup-memberships')
  @HttpCode(HttpStatus.OK)
  async cleanupDuplicateMemberships() {
    console.log('🧹 Iniciando limpieza de membresías duplicadas...');
    
    try {
      const result = await this.membershipAdminService.cleanupAllDuplicateMemberships();
      
      console.log('✅ Limpieza completada:', result);
      
      return {
        success: true,
        message: 'Limpieza de membresías duplicadas completada',
        ...result
      };
    } catch (error) {
      console.error('❌ Error en limpieza:', error);
      return {
        success: false,
        message: 'Error durante la limpieza',
        error: error.message
      };
    }
  }

  @Post('cleanup-user/:userId')
  @HttpCode(HttpStatus.OK)
  async cleanupUserMemberships(@Param('userId') userId: string) {
    console.log(`🧹 Iniciando limpieza de membresías para usuario: ${userId}`);
    
    try {
      const result = await this.membershipAdminService.cleanupUserMemberships(userId);
      
      console.log('✅ Limpieza de usuario completada:', result);
      
      return {
        success: true,
        message: `Limpieza de membresías completada para usuario ${userId}`,
        ...result
      };
    } catch (error) {
      console.error('❌ Error en limpieza de usuario:', error);
      return {
        success: false,
        message: 'Error durante la limpieza',
        error: error.message
      };
    }
  }

  @Post('test-assign')
  @HttpCode(HttpStatus.OK)
  async testAssignMembership(@Body() assignDto: TestAssignDto) {
    console.log('🧪 TEST: Asignando membresía sin autenticación:', assignDto);
    
    try {
      const result = await this.membershipAdminService.assignMembership({
        userId: assignDto.userId,
        planId: assignDto.planId,
        notifyUser: assignDto.notifyUser || false
      });
      
      return {
        success: true,
        message: 'Membresía asignada correctamente',
        membership: result
      };
    } catch (error) {
      console.error('❌ Error en test assign:', error);
      return {
        success: false,
        message: 'Error durante la asignación',
        error: error.message
      };
    }
  }

  @Post('list-user-memberships/:userId')
  @HttpCode(HttpStatus.OK)
  async listUserMemberships(@Param('userId') userId: string) {
    try {
      const memberships = await this.membershipAdminService['prisma'].membership.findMany({
        where: { userId },
        include: {
          plan: {
            select: { id: true, name: true }
          }
        },
        orderBy: { createdAt: 'desc' }
      });
      
      return {
        success: true,
        memberships,
        count: memberships.length
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }
}