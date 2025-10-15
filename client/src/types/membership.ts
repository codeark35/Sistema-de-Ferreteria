// Tipos unificados para membresías
export interface MembershipPlan {
  id: number;
  name: string;
  description: string;
  type: 'DEMO' | 'BASIC' | 'PREMIUM' | 'PROFESSIONAL' | 'ENTERPRISE' | 'CUSTOM';
  price: number;
  billingPeriod: 'MONTHLY' | 'QUARTERLY' | 'YEARLY' | 'LIFETIME';
  durationDays: number;
  maxUsers?: number;
  maxProducts?: number;
  productLimit?: number; // Alias para maxProducts - compatibilidad
  maxMonthlySales?: number;
  hasAdvancedReports: boolean;
  hasPrioritySupport: boolean;
  hasApiAccess: boolean;
  hasMultiStore: boolean;
  isActive: boolean;
  isFeatured: boolean;
  isPopular?: boolean; // Compatibilidad para componente de promoción
  color?: string;
  icon?: string;
  annualDiscount?: number;
  features?: string[];
}

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  entity?: {
    id: string;
    name: string;
  };
  memberships?: Membership[];
  currentMembership?: Membership;
}

export interface Membership {
  id: number;
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
  };
  plan: MembershipPlan;
  status: 'ACTIVE' | 'EXPIRED' | 'SUSPENDED' | 'PENDING' | 'CANCELLED';
  startDate: string;
  expirationDate?: string;
  price: number;
  discount?: number;
  autoRenew: boolean;
  adminNotes?: string;
}

export interface UserMembership {
  name: string;
  expiresAt: string | null;
  productLimit: number | null;
  userLimit?: number | null;
  status: string;
  daysRemaining: number;
}

export interface CreatePlanData {
  name: string;
  description?: string;
  type: string;
  price: number;
  billingPeriod: string;
  durationDays: number;
  maxUsers?: number;
  maxProducts?: number;
  maxMonthlySales?: number;
  hasAdvancedReports?: boolean;
  hasPrioritySupport?: boolean;
  hasApiAccess?: boolean;
  hasMultiStore?: boolean;
  isActive?: boolean;
  isFeatured?: boolean;
  color?: string;
  icon?: string;
  annualDiscount?: number;
}

export interface AssignMembershipData {
  userId: string;
  planId: number;
  customStartDate?: string;
  customExpirationDate?: string;
  customDuration?: number;
  discount?: number;
  adminNotes?: string;
  autoRenew?: boolean;
  notifyUser?: boolean;
}

export interface AnalyticsData {
  overview: {
    totalMemberships: number;
    activeMemberships: number;
    expiredMemberships: number;
    totalRevenue: number;
    retentionRate: number;
  };
}

// Utilidades de tipo
export type PlanType = MembershipPlan['type'];
export type BillingPeriod = MembershipPlan['billingPeriod'];
export type MembershipStatus = Membership['status'];

// Constantes
export const PLAN_TYPES: Record<PlanType, string> = {
  DEMO: 'Demo',
  BASIC: 'Básico',
  PREMIUM: 'Premium',
  PROFESSIONAL: 'Profesional',
  ENTERPRISE: 'Empresarial',
  CUSTOM: 'Personalizado'
};

export const BILLING_PERIODS: Record<BillingPeriod, string> = {
  MONTHLY: 'Mensual',
  QUARTERLY: 'Trimestral',
  YEARLY: 'Anual',
  LIFETIME: 'De por vida'
};

export const MEMBERSHIP_STATUS: Record<MembershipStatus, string> = {
  ACTIVE: 'Activa',
  EXPIRED: 'Expirada',
  SUSPENDED: 'Suspendida',
  PENDING: 'Pendiente',
  CANCELLED: 'Cancelada'
};

export const PLAN_COLORS: Record<PlanType, string> = {
  DEMO: '#6c757d',
  BASIC: '#17a2b8',
  PREMIUM: '#ffc107',
  PROFESSIONAL: '#28a745',
  ENTERPRISE: '#6f42c1',
  CUSTOM: '#fd7e14'
};