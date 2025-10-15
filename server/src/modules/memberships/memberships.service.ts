import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class MembershipsService {
  constructor(private prisma: PrismaService) {}

  async getAvailablePlans() {
    const membershipPlans = await this.prisma.membershipPlan.findMany({
      where: { isActive: true },
      orderBy: { price: 'asc' },
    });

    // Convertir a formato que espera el frontend
    return membershipPlans.map(plan => ({
      id: plan.id,
      name: plan.name,
      description: plan.description,
      duration: plan.durationDays,
      durationType: plan.durationDays <= 31 ? 'DAYS' : 
                   plan.durationDays <= 366 ? 'MONTHS' : 'YEARS',
      productLimit: plan.maxProducts,
      price: Number(plan.price),
      features: this.getMembershipFeatures(plan.name, plan.maxProducts || 0),
      isPopular: plan.isFeatured,
      type: plan.type
    }));
  }

  async getCurrentUserMembership(userId: string) {
    const userMembership = await this.prisma.membership.findFirst({
      where: { 
        userId,
        status: 'ACTIVE'
      },
      include: {
        plan: true
      },
      orderBy: { createdAt: 'desc' }
    });

    if (!userMembership) {
      return null;
    }

    const daysRemaining = userMembership.expirationDate ? 
      Math.ceil((userMembership.expirationDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24)) : 
      null;

    return {
      name: userMembership.plan.name,
      expiresAt: userMembership.expirationDate?.toISOString() || null,
      productLimit: userMembership.plan.maxProducts,
      userLimit: userMembership.plan.maxUsers,
      status: userMembership.status,
      daysRemaining: daysRemaining
    };
  }

  private getMembershipFeatures(membershipName: string, productLimit: number): string[] {
    const baseFeatures = [
      'Gestión de inventario',
      'Reportes básicos',
      'Soporte por email'
    ];

    switch (membershipName) {
      case 'Demo':
        return [
          'Productos ilimitados',
          'Acceso por 30 días',
          'Todas las funcionalidades',
          'Soporte 24/7',
          'Reportes personalizados',
          'Múltiples sucursales',
          'API completa',
          'Backup en tiempo real'
        ];
      
      case 'Básico':
        return [
          `Hasta ${productLimit} productos`,
          ...baseFeatures,
          '1 usuario adicional',
          'Backup semanal'
        ];
      
      case 'Profesional':
        return [
          `Hasta ${productLimit} productos`,
          'Reportes avanzados',
          'Soporte prioritario',
          'Múltiples ubicaciones',
          '5 usuarios adicionales',
          'Integración con APIs',
          'Backup automático'
        ];
      
      case 'Empresarial':
        return [
          'Productos ilimitados',
          'Reportes personalizados',
          'Soporte 24/7',
          'Múltiples sucursales',
          'Usuarios ilimitados',
          'API completa',
          'Backup en tiempo real',
          'Consultoría personalizada'
        ];
      
      default:
        return baseFeatures;
    }
  }
}