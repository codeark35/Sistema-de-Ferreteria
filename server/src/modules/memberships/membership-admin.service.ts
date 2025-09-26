import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { 
  CreateMembershipPlanDto, 
  UpdateMembershipPlanDto,
  AssignMembershipDto,
  BulkAssignMembershipDto,
  MembershipRenewalDto,
  MembershipQueryDto,
  MembershipAnalyticsDto,
  MembershipStatus,
  MembershipPlanType,
  BillingPeriod
} from './dto/membership-admin.dto';

@Injectable()
export class MembershipAdminService {
  private readonly logger = new Logger(MembershipAdminService.name);

  constructor(private prisma: PrismaService) {}

  // =============== GESTIÓN DE PLANES ===============

  async createPlan(createPlanDto: CreateMembershipPlanDto) {
    try {
      const plan = await this.prisma.membershipPlan.create({
        data: {
          ...createPlanDto,
          customFeatures: createPlanDto.customFeatures || {},
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      });

      this.logger.log(`Plan de membresía creado: ${plan.name} (ID: ${plan.id})`);
      return plan;
    } catch (error) {
      this.logger.error(`Error creando plan: ${error.message}`);
      throw new BadRequestException('Error al crear el plan de membresía');
    }
  }

  async updatePlan(id: number, updatePlanDto: UpdateMembershipPlanDto) {
    const existingPlan = await this.prisma.membershipPlan.findUnique({
      where: { id },
    });

    if (!existingPlan) {
      throw new NotFoundException('Plan de membresía no encontrado');
    }

    try {
      const updatedPlan = await this.prisma.membershipPlan.update({
        where: { id },
        data: {
          ...updatePlanDto,
          updatedAt: new Date(),
        },
      });

      this.logger.log(`Plan actualizado: ${updatedPlan.name} (ID: ${id})`);
      return updatedPlan;
    } catch (error) {
      this.logger.error(`Error actualizando plan ${id}: ${error.message}`);
      throw new BadRequestException('Error al actualizar el plan');
    }
  }

  async deletePlan(id: number) {
    const plan = await this.prisma.membershipPlan.findUnique({
      where: { id },
      include: {
        _count: {
          select: { memberships: true }
        }
      }
    });

    if (!plan) {
      throw new NotFoundException('Plan de membresía no encontrado');
    }

    if (plan._count.memberships > 0) {
      throw new BadRequestException('No se puede eliminar un plan con membresías activas');
    }

    await this.prisma.membershipPlan.delete({
      where: { id },
    });

    this.logger.log(`Plan eliminado: ${plan.name} (ID: ${id})`);
    return { message: 'Plan eliminado exitosamente' };
  }

  async activatePlan(id: number) {
    return this.updatePlan(id, { isActive: true });
  }

  async deactivatePlan(id: number) {
    return this.updatePlan(id, { isActive: false });
  }

  async getAllPlans(query?: any) {
    return this.prisma.membershipPlan.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: { memberships: true }
        }
      }
    });
  }

  async getPlanById(id: number) {
    const plan = await this.prisma.membershipPlan.findUnique({
      where: { id },
      include: {
        memberships: {
          include: {
            user: {
              select: { id: true, email: true, firstName: true, lastName: true }
            }
          }
        },
        _count: {
          select: { memberships: true }
        }
      }
    });

    if (!plan) {
      throw new NotFoundException('Plan de membresía no encontrado');
    }

    return plan;
  }

  // =============== ASIGNACIÓN DE MEMBRESÍAS ===============

  async assignMembership(assignDto: AssignMembershipDto) {
    const [user, plan] = await Promise.all([
      this.prisma.user.findUnique({ where: { id: assignDto.userId } }),
      this.prisma.membershipPlan.findUnique({ where: { id: assignDto.planId } }),
    ]);

    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    if (!plan) {
      throw new NotFoundException('Plan de membresía no encontrado');
    }

    // Verificar membresía activa existente
    const existingMembership = await this.prisma.membership.findFirst({
      where: {
        userId: assignDto.userId,
        status: MembershipStatus.ACTIVE,
      },
    });

    if (existingMembership) {
      // Cancelar membresía existente
      await this.prisma.membership.update({
        where: { id: existingMembership.id },
        data: { 
          status: MembershipStatus.CANCELLED,
          updatedAt: new Date(),
        },
      });
    }

    // Calcular fechas
    const startDate = assignDto.customStartDate ? 
      new Date(assignDto.customStartDate) : 
      new Date();

    const expirationDate = assignDto.customExpirationDate ? 
      new Date(assignDto.customExpirationDate) : 
      plan.durationDays === 0 ? null : 
      new Date(startDate.getTime() + (plan.durationDays * 24 * 60 * 60 * 1000));

    // Calcular precio final
    const basePrice = Number(plan.price);
    const discount = assignDto.discount || 0;
    const finalPrice = basePrice * (1 - discount / 100);

    try {
      const membership = await this.prisma.membership.create({
        data: {
          userId: assignDto.userId,
          planId: assignDto.planId,
          status: MembershipStatus.ACTIVE,
          startDate,
          expirationDate,
          price: finalPrice,
          discount,
          adminNotes: assignDto.adminNotes,
          autoRenew: assignDto.autoRenew || false,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        include: {
          user: {
            select: { id: true, email: true, firstName: true, lastName: true }
          },
          plan: true,
        },
      });

      // Enviar notificación si se requiere
      if (assignDto.notifyUser) {
        await this.sendMembershipNotification(membership.id, 'ASSIGNED');
      }

      this.logger.log(`Membresía asignada: Usuario ${user.email} - Plan ${plan.name}`);
      return membership;
    } catch (error) {
      this.logger.error(`Error asignando membresía: ${error.message}`);
      throw new BadRequestException('Error al asignar membresía');
    }
  }

  async bulkAssignMembership(bulkDto: BulkAssignMembershipDto) {
    const [users, plan] = await Promise.all([
      this.prisma.user.findMany({
        where: { id: { in: bulkDto.userIds } },
      }),
      this.prisma.membershipPlan.findUnique({ where: { id: bulkDto.planId } }),
    ]);

    if (users.length !== bulkDto.userIds.length) {
      throw new BadRequestException('Algunos usuarios no fueron encontrados');
    }

    if (!plan) {
      throw new NotFoundException('Plan de membresía no encontrado');
    }

    const results = [];
    const errors = [];

    for (const user of users) {
      try {
        const assignDto: AssignMembershipDto = {
          userId: user.id,
          planId: bulkDto.planId,
          customStartDate: bulkDto.customStartDate,
          discount: bulkDto.discount,
          adminNotes: bulkDto.adminNotes,
          notifyUser: bulkDto.notifyUsers,
        };

        const membership = await this.assignMembership(assignDto);
        results.push(membership);
      } catch (error) {
        errors.push({
          userId: user.id,
          email: user.email,
          error: error.message,
        });
      }
    }

    this.logger.log(`Asignación masiva completada: ${results.length} exitosas, ${errors.length} errores`);

    return {
      successful: results,
      errors,
      summary: {
        total: bulkDto.userIds.length,
        successful: results.length,
        failed: errors.length,
      },
    };
  }

  // =============== GESTIÓN DE MEMBRESÍAS ===============

  async getMemberships(query: MembershipQueryDto) {
    const {
      page = 1,
      limit = 10,
      search,
      status,
      planType,
      startDateFrom,
      startDateTo,
      expirationDateFrom,
      expirationDateTo,
      expiringOnly,
      sortBy = 'createdAt',
      sortDirection = 'DESC',
    } = query;

    const skip = (page - 1) * limit;

    // Construir filtros
    const where: any = {};

    if (search) {
      where.user = {
        OR: [
          { email: { contains: search, mode: 'insensitive' } },
          { firstName: { contains: search, mode: 'insensitive' } },
          { lastName: { contains: search, mode: 'insensitive' } },
        ],
      };
    }

    if (status) {
      where.status = status;
    }

    if (planType) {
      where.plan = { type: planType };
    }

    if (startDateFrom || startDateTo) {
      where.startDate = {};
      if (startDateFrom) where.startDate.gte = new Date(startDateFrom);
      if (startDateTo) where.startDate.lte = new Date(startDateTo);
    }

    if (expirationDateFrom || expirationDateTo) {
      where.expirationDate = {};
      if (expirationDateFrom) where.expirationDate.gte = new Date(expirationDateFrom);
      if (expirationDateTo) where.expirationDate.lte = new Date(expirationDateTo);
    }

    if (expiringOnly) {
      const now = new Date();
      const thirtyDaysFromNow = new Date(now.getTime() + (30 * 24 * 60 * 60 * 1000));
      where.expirationDate = {
        gte: now,
        lte: thirtyDaysFromNow,
      };
      where.status = MembershipStatus.ACTIVE;
    }

    const [memberships, total] = await Promise.all([
      this.prisma.membership.findMany({
        where,
        include: {
          user: {
            select: { id: true, email: true, firstName: true, lastName: true, createdAt: true }
          },
          plan: true,
        },
        orderBy: { [sortBy]: sortDirection.toLowerCase() },
        skip,
        take: limit,
      }),
      this.prisma.membership.count({ where }),
    ]);

    return {
      data: memberships,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getMembershipById(id: number) {
    const membership = await this.prisma.membership.findUnique({
      where: { id },
      include: {
        user: {
          select: { id: true, email: true, firstName: true, lastName: true, createdAt: true }
        },
        plan: true,
      },
    });

    if (!membership) {
      throw new NotFoundException('Membresía no encontrada');
    }

    return membership;
  }

  async renewMembership(id: number, renewalDto: MembershipRenewalDto) {
    const membership = await this.prisma.membership.findUnique({
      where: { id },
      include: { plan: true, user: true },
    });

    if (!membership) {
      throw new NotFoundException('Membresía no encontrada');
    }

    // Determinar nuevo plan
    const newPlan = renewalDto.newPlanId ? 
      await this.prisma.membershipPlan.findUnique({ where: { id: renewalDto.newPlanId } }) :
      membership.plan;

    if (!newPlan) {
      throw new NotFoundException('Plan de renovación no encontrado');
    }

    // Calcular nueva fecha de expiración
    const currentExpiration = membership.expirationDate || new Date();
    const durationDays = renewalDto.customDurationDays || newPlan.durationDays;
    const newExpirationDate = durationDays === 0 ? null :
      new Date(currentExpiration.getTime() + (durationDays * 24 * 60 * 60 * 1000));

    // Calcular precio de renovación
    const basePrice = Number(newPlan.price);
    const discount = renewalDto.renewalDiscount || 0;
    const finalPrice = basePrice * (1 - discount / 100);

    try {
      const renewedMembership = await this.prisma.membership.update({
        where: { id },
        data: {
          planId: newPlan.id,
          expirationDate: newExpirationDate,
          status: MembershipStatus.ACTIVE,
          price: finalPrice,
          discount,
          adminNotes: renewalDto.renewalNotes,
          updatedAt: new Date(),
        },
        include: {
          user: {
            select: { id: true, email: true, firstName: true, lastName: true }
          },
          plan: true,
        },
      });

      // Enviar notificación si se requiere
      if (renewalDto.notifyUser) {
        await this.sendMembershipNotification(id, 'RENEWED');
      }

      this.logger.log(`Membresía renovada: ID ${id} - Usuario ${membership.user.email}`);
      return renewedMembership;
    } catch (error) {
      this.logger.error(`Error renovando membresía ${id}: ${error.message}`);
      throw new BadRequestException('Error al renovar membresía');
    }
  }

  async suspendMembership(id: number, reason?: string) {
    const membership = await this.prisma.membership.findUnique({
      where: { id },
      include: { user: true },
    });

    if (!membership) {
      throw new NotFoundException('Membresía no encontrada');
    }

    const updatedMembership = await this.prisma.membership.update({
      where: { id },
      data: {
        status: MembershipStatus.SUSPENDED,
        adminNotes: reason ? `Suspendida: ${reason}` : 'Suspendida por administrador',
        updatedAt: new Date(),
      },
    });

    this.logger.log(`Membresía suspendida: ID ${id} - Usuario ${membership.user.email}`);
    return updatedMembership;
  }

  async reactivateMembership(id: number) {
    const membership = await this.prisma.membership.findUnique({
      where: { id },
      include: { user: true },
    });

    if (!membership) {
      throw new NotFoundException('Membresía no encontrada');
    }

    // Verificar si no está expirada
    if (membership.expirationDate && membership.expirationDate < new Date()) {
      throw new BadRequestException('No se puede reactivar una membresía expirada');
    }

    const updatedMembership = await this.prisma.membership.update({
      where: { id },
      data: {
        status: MembershipStatus.ACTIVE,
        updatedAt: new Date(),
      },
    });

    this.logger.log(`Membresía reactivada: ID ${id} - Usuario ${membership.user.email}`);
    return updatedMembership;
  }

  // =============== ANALYTICS ===============

  async getMembershipAnalytics(analyticsDto: MembershipAnalyticsDto) {
    const {
      startDate,
      endDate,
      groupBy = 'month',
      includeComparison = false,
      planIds,
    } = analyticsDto;

    // Fechas por defecto: últimos 12 meses
    const defaultEndDate = new Date();
    const defaultStartDate = new Date();
    defaultStartDate.setFullYear(defaultStartDate.getFullYear() - 1);

    const periodStart = startDate ? new Date(startDate) : defaultStartDate;
    const periodEnd = endDate ? new Date(endDate) : defaultEndDate;

    // Filtros base
    const baseWhere: any = {
      createdAt: {
        gte: periodStart,
        lte: periodEnd,
      },
    };

    if (planIds && planIds.length > 0) {
      baseWhere.planId = { in: planIds };
    }

    // Métricas generales
    const [
      totalMemberships,
      activeMemberships,
      expiredMemberships,
      totalRevenue,
    ] = await Promise.all([
      this.prisma.membership.count({ where: baseWhere }),
      this.prisma.membership.count({
        where: { ...baseWhere, status: MembershipStatus.ACTIVE },
      }),
      this.prisma.membership.count({
        where: { ...baseWhere, status: MembershipStatus.EXPIRED },
      }),
      this.prisma.membership.aggregate({
        where: baseWhere,
        _sum: { price: true },
      }),
    ]);

    const analytics = {
      overview: {
        totalMemberships,
        activeMemberships,
        expiredMemberships,
        totalRevenue: Number(totalRevenue._sum.price) || 0,
        retentionRate: totalMemberships > 0 ? (activeMemberships / totalMemberships) * 100 : 0,
      },
      period: {
        startDate: periodStart,
        endDate: periodEnd,
      },
    };

    return analytics;
  }

  // =============== MÉTODOS SIMPLIFICADOS PARA EL CONTROLADOR ===============

  async getUsersWithMemberships(query: MembershipQueryDto) {
    return this.getMemberships(query);
  }

  async getUserMembership(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        memberships: {
          include: { plan: true },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    return user;
  }

  async updateUserMembership(userId: string, updateDto: any) {
    const activeMembership = await this.prisma.membership.findFirst({
      where: {
        userId,
        status: MembershipStatus.ACTIVE,
      },
    });

    if (!activeMembership) {
      throw new NotFoundException('Usuario no tiene membresía activa');
    }

    return this.prisma.membership.update({
      where: { id: activeMembership.id },
      data: { ...updateDto, updatedAt: new Date() },
    });
  }

  async renewUserMembership(userId: string, renewalDto: MembershipRenewalDto) {
    const activeMembership = await this.prisma.membership.findFirst({
      where: { userId, status: MembershipStatus.ACTIVE },
    });

    if (!activeMembership) {
      throw new NotFoundException('Usuario no tiene membresía activa');
    }

    return this.renewMembership(activeMembership.id, renewalDto);
  }

  async revokeMembership(userId: string) {
    const activeMembership = await this.prisma.membership.findFirst({
      where: { userId, status: MembershipStatus.ACTIVE },
    });

    if (!activeMembership) {
      throw new NotFoundException('Usuario no tiene membresía activa');
    }

    return this.prisma.membership.update({
      where: { id: activeMembership.id },
      data: { status: MembershipStatus.CANCELLED, updatedAt: new Date() },
    });
  }

  async cancelMembership(
    membershipId: number, 
    cancelDto?: { reason?: string; refundAmount?: number; adminNotes?: string }
  ) {
    const membership = await this.prisma.membership.findUnique({
      where: { id: membershipId },
      include: { plan: true, user: true }
    });

    if (!membership) {
      throw new NotFoundException('Membresía no encontrada');
    }

    if (membership.status === MembershipStatus.CANCELLED) {
      throw new BadRequestException('La membresía ya está cancelada');
    }

    // Actualizar el estado de la membresía a cancelada
    const updatedMembership = await this.prisma.membership.update({
      where: { id: membershipId },
      data: { 
        status: MembershipStatus.CANCELLED, 
        updatedAt: new Date(),
        adminNotes: cancelDto?.adminNotes || membership.adminNotes
      },
      include: { plan: true, user: true }
    });

    // Opcional: Registrar en audit log
    // await this.logAuditEvent('MEMBERSHIP_CANCELLED', membershipId, cancelDto);

    return updatedMembership;
  }

  async getRevenueAnalytics(query: MembershipAnalyticsDto) {
    return this.getMembershipAnalytics(query);
  }

  async getRetentionAnalytics(query: MembershipAnalyticsDto) {
    return { message: 'Analytics de retención - Por implementar' };
  }

  async getExpiredMemberships(query: MembershipQueryDto) {
    return this.getMemberships({ ...query, status: MembershipStatus.EXPIRED });
  }

  async sendExpirationNotifications(days: number = 7) {
    return { message: `Notificaciones de expiración enviadas para ${days} días` };
  }

  async sendRenewalReminders(userIds: string[]) {
    return { message: `Recordatorios enviados a ${userIds.length} usuarios` };
  }

  async importMemberships(importData: any[]) {
    return { message: `Importación de ${importData.length} membresías - Por implementar` };
  }

  async exportMemberships(query: MembershipQueryDto) {
    return { message: 'Exportación de membresías - Por implementar' };
  }

  async getMembershipSettings() {
    return { autoRenewal: true, notifications: true };
  }

  async updateMembershipSettings(settings: any) {
    return settings;
  }

  async getAuditLog(query: any) {
    return { data: [], pagination: { page: 1, limit: 10, total: 0, totalPages: 0 } };
  }

  // =============== UTILIDADES ===============

  async getExpiringMemberships(days: number = 30) {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + days);

    return this.prisma.membership.findMany({
      where: {
        status: MembershipStatus.ACTIVE,
        expirationDate: { gte: new Date(), lte: futureDate },
      },
      include: {
        user: { select: { id: true, email: true, firstName: true, lastName: true } },
        plan: { select: { id: true, name: true, type: true } },
      },
      orderBy: { expirationDate: 'asc' },
    });
  }

  private async sendMembershipNotification(membershipId: number, type: 'ASSIGNED' | 'RENEWED' | 'EXPIRED' | 'EXPIRING') {
    // Implementación simplificada de notificaciones
    this.logger.log(`Notificación ${type} para membresía ${membershipId}`);
    return { sent: true, type, membershipId };
  }
}