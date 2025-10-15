import { 
  Controller, 
  Get, 
  Post, 
  Put, 
  Delete, 
  Body, 
  Param, 
  Query, 
  UseGuards,
  ParseIntPipe,
  HttpStatus,
  HttpException
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RateLimitGuard } from '../../common/guards/rate-limit.guard';
import { MembershipAdminService } from './membership-admin.service';
import { 
  CreateMembershipPlanDto, 
  UpdateMembershipPlanDto,
  AssignMembershipDto,
  MembershipQueryDto,
  MembershipAnalyticsDto,
  BulkAssignMembershipDto,
  MembershipRenewalDto
} from './dto/membership-admin.dto';

@ApiTags('Membership Administration')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RateLimitGuard)
@Controller('admin/memberships')
export class MembershipAdminController {
  constructor(
    private readonly membershipAdminService: MembershipAdminService
  ) {}

  // ============= GESTIÓN DE PLANES =============

  @Post('plans')
  @ApiOperation({ summary: 'Crear nuevo plan de membresía' })
  @ApiResponse({ status: 201, description: 'Plan creado exitosamente' })
  async createPlan(@Body() createPlanDto: CreateMembershipPlanDto) {
    return this.membershipAdminService.createPlan(createPlanDto);
  }

  @Get('plans')
  @ApiOperation({ summary: 'Obtener todos los planes de membresía' })
  @ApiResponse({ status: 200, description: 'Lista de planes obtenida' })
  async getAllPlans(@Query() query: MembershipQueryDto) {
    return this.membershipAdminService.getAllPlans(query);
  }

  @Get('plans/:id')
  @ApiOperation({ summary: 'Obtener plan específico por ID' })
  @ApiResponse({ status: 200, description: 'Plan encontrado' })
  async getPlanById(@Param('id', ParseIntPipe) id: number) {
    return this.membershipAdminService.getPlanById(id);
  }

  @Put('plans/:id')
  @ApiOperation({ summary: 'Actualizar plan de membresía' })
  @ApiResponse({ status: 200, description: 'Plan actualizado exitosamente' })
  async updatePlan(
    @Param('id', ParseIntPipe) id: number,
    @Body() updatePlanDto: UpdateMembershipPlanDto
  ) {
    return this.membershipAdminService.updatePlan(id, updatePlanDto);
  }

  @Delete('plans/:id')
  @ApiOperation({ summary: 'Eliminar plan de membresía' })
  @ApiResponse({ status: 200, description: 'Plan eliminado exitosamente' })
  async deletePlan(@Param('id', ParseIntPipe) id: number) {
    return this.membershipAdminService.deletePlan(id);
  }

  @Post('plans/:id/activate')
  @ApiOperation({ summary: 'Activar plan de membresía' })
  @ApiResponse({ status: 200, description: 'Plan activado exitosamente' })
  async activatePlan(@Param('id', ParseIntPipe) id: number) {
    return this.membershipAdminService.activatePlan(id);
  }

  @Post('plans/:id/deactivate')
  @ApiOperation({ summary: 'Desactivar plan de membresía' })
  @ApiResponse({ status: 200, description: 'Plan desactivado exitosamente' })
  async deactivatePlan(@Param('id', ParseIntPipe) id: number) {
    return this.membershipAdminService.deactivatePlan(id);
  }

  // ============= GESTIÓN DE MEMBRESÍAS DE USUARIOS =============

  @Post('assign')
  @ApiOperation({ summary: 'Asignar membresía a usuario' })
  @ApiResponse({ status: 201, description: 'Membresía asignada exitosamente' })
  async assignMembership(@Body() assignDto: AssignMembershipDto) {
    return this.membershipAdminService.assignMembership(assignDto);
  }

  @Post('bulk-assign')
  @ApiOperation({ summary: 'Asignar membresías masivamente' })
  @ApiResponse({ status: 201, description: 'Membresías asignadas exitosamente' })
  async bulkAssignMembership(@Body() bulkAssignDto: BulkAssignMembershipDto) {
    return this.membershipAdminService.bulkAssignMembership(bulkAssignDto);
  }

  @Get('users')
  @ApiOperation({ summary: 'Obtener usuarios con sus membresías' })
  @ApiResponse({ status: 200, description: 'Lista de usuarios con membresías' })
  async getUsersWithMemberships(@Query() query: MembershipQueryDto) {
    return this.membershipAdminService.getUsersWithMemberships(query);
  }

  @Get('users/:userId')
  @ApiOperation({ summary: 'Obtener membresía específica de usuario' })
  @ApiResponse({ status: 200, description: 'Membresía de usuario obtenida' })
  async getUserMembership(@Param('userId') userId: string) {
    return this.membershipAdminService.getUserMembership(userId);
  }

  @Put('users/:userId/membership')
  @ApiOperation({ summary: 'Actualizar membresía de usuario' })
  @ApiResponse({ status: 200, description: 'Membresía actualizada exitosamente' })
  async updateUserMembership(
    @Param('userId') userId: string,
    @Body() updateDto: AssignMembershipDto
  ) {
    return this.membershipAdminService.updateUserMembership(userId, updateDto);
  }

  @Post('users/:userId/renew')
  @ApiOperation({ summary: 'Renovar membresía de usuario' })
  @ApiResponse({ status: 200, description: 'Membresía renovada exitosamente' })
  async renewUserMembership(
    @Param('userId') userId: string,
    @Body() renewalDto: MembershipRenewalDto
  ) {
    return this.membershipAdminService.renewUserMembership(userId, renewalDto);
  }

  @Delete('users/:userId/membership')
  @ApiOperation({ summary: 'Revocar membresía de usuario' })
  @ApiResponse({ status: 200, description: 'Membresía revocada exitosamente' })
  async revokeMembership(@Param('userId') userId: string) {
    return this.membershipAdminService.revokeMembership(userId);
  }

  @Post(':membershipId/cancel')
  @ApiOperation({ summary: 'Cancelar membresía específica' })
  @ApiResponse({ status: 200, description: 'Membresía cancelada exitosamente' })
  async cancelMembership(
    @Param('membershipId', ParseIntPipe) membershipId: number,
    @Body() cancelDto?: { reason?: string; refundAmount?: number; adminNotes?: string }
  ) {
    return this.membershipAdminService.cancelMembership(membershipId, cancelDto);
  }

  // ============= ANALYTICS Y REPORTES =============

  @Get('analytics/overview')
  @ApiOperation({ summary: 'Obtener resumen analítico de membresías' })
  @ApiResponse({ status: 200, description: 'Analytics obtenido exitosamente' })
  async getMembershipAnalytics(@Query() query: MembershipAnalyticsDto) {
    return this.membershipAdminService.getMembershipAnalytics(query);
  }

  @Get('analytics/revenue')
  @ApiOperation({ summary: 'Obtener análisis de ingresos por membresías' })
  @ApiResponse({ status: 200, description: 'Análisis de ingresos obtenido' })
  async getRevenueAnalytics(@Query() query: MembershipAnalyticsDto) {
    return this.membershipAdminService.getRevenueAnalytics(query);
  }

  @Get('analytics/retention')
  @ApiOperation({ summary: 'Obtener análisis de retención de usuarios' })
  @ApiResponse({ status: 200, description: 'Análisis de retención obtenido' })
  async getRetentionAnalytics(@Query() query: MembershipAnalyticsDto) {
    return this.membershipAdminService.getRetentionAnalytics(query);
  }

  @Get('expiring')
  @ApiOperation({ summary: 'Obtener membresías próximas a expirar' })
  @ApiResponse({ status: 200, description: 'Membresías por expirar obtenidas' })
  async getExpiringMemberships(@Query('days') days: number = 30) {
    return this.membershipAdminService.getExpiringMemberships(days);
  }

  @Get('expired')
  @ApiOperation({ summary: 'Obtener membresías expiradas' })
  @ApiResponse({ status: 200, description: 'Membresías expiradas obtenidas' })
  async getExpiredMemberships(@Query() query: MembershipQueryDto) {
    return this.membershipAdminService.getExpiredMemberships(query);
  }

  // ============= NOTIFICACIONES Y COMUNICACIÓN =============

  @Post('notifications/expiring')
  @ApiOperation({ summary: 'Enviar notificaciones de expiración' })
  @ApiResponse({ status: 200, description: 'Notificaciones enviadas' })
  async sendExpirationNotifications(@Query('days') days: number = 7) {
    return this.membershipAdminService.sendExpirationNotifications(days);
  }

  @Post('notifications/renewal')
  @ApiOperation({ summary: 'Enviar recordatorios de renovación' })
  @ApiResponse({ status: 200, description: 'Recordatorios enviados' })
  async sendRenewalReminders(@Body() userIds: string[]) {
    return this.membershipAdminService.sendRenewalReminders(userIds);
  }

  // ============= IMPORTACIÓN Y EXPORTACIÓN =============

  @Post('import')
  @ApiOperation({ summary: 'Importar membresías desde archivo' })
  @ApiResponse({ status: 201, description: 'Membresías importadas exitosamente' })
  async importMemberships(@Body() importData: any) {
    return this.membershipAdminService.importMemberships(importData);
  }

  @Get('export')
  @ApiOperation({ summary: 'Exportar datos de membresías' })
  @ApiResponse({ status: 200, description: 'Datos exportados exitosamente' })
  async exportMemberships(@Query() query: MembershipQueryDto) {
    return this.membershipAdminService.exportMemberships(query);
  }

  // ============= CONFIGURACIÓN AVANZADA =============

  @Get('settings')
  @ApiOperation({ summary: 'Obtener configuración de membresías' })
  @ApiResponse({ status: 200, description: 'Configuración obtenida' })
  async getMembershipSettings() {
    return this.membershipAdminService.getMembershipSettings();
  }

  @Put('settings')
  @ApiOperation({ summary: 'Actualizar configuración de membresías' })
  @ApiResponse({ status: 200, description: 'Configuración actualizada' })
  async updateMembershipSettings(@Body() settings: any) {
    return this.membershipAdminService.updateMembershipSettings(settings);
  }

  @Get('audit-log')
  @ApiOperation({ summary: 'Obtener log de auditoría de membresías' })
  @ApiResponse({ status: 200, description: 'Log de auditoría obtenido' })
  async getAuditLog(@Query() query: MembershipQueryDto) {
    return this.membershipAdminService.getAuditLog(query);
  }

  // ============= UTILIDADES DE LIMPIEZA =============

  @Post('cleanup-duplicates')
  @ApiOperation({ summary: 'Limpiar membresías duplicadas del sistema' })
  @ApiResponse({ status: 200, description: 'Limpieza completada' })
  async cleanupDuplicateMemberships() {
    return this.membershipAdminService.cleanupAllDuplicateMemberships();
  }

  @Post('users/:userId/cleanup')
  @ApiOperation({ summary: 'Limpiar membresías duplicadas de un usuario específico' })
  @ApiResponse({ status: 200, description: 'Limpieza completada para el usuario' })
  async cleanupUserMemberships(@Param('userId') userId: string) {
    return this.membershipAdminService.cleanupUserMemberships(userId);
  }
}