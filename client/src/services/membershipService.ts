import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:3080';

// Crear instancia de axios con configuración base
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para agregar token de autorización
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interfaces para las respuestas de la API de membresías
export interface MembershipPlan {
  id: number;
  name: string;
  description: string;
  type: string;
  price: number;
  billingPeriod: string;
  durationDays: number;
  maxUsers?: number;
  maxProducts?: number;
  maxMonthlySales?: number;
  hasAdvancedReports: boolean;
  hasPrioritySupport: boolean;
  hasApiAccess: boolean;
  hasMultiStore: boolean;
  isActive: boolean;
  isFeatured: boolean;
  color?: string;
  icon?: string;
  annualDiscount?: number;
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
  status: string;
  startDate: string;
  expirationDate?: string;
  price: number;
  discount?: number;
  autoRenew: boolean;
  adminNotes?: string;
}

export interface AnalyticsOverview {
  totalMemberships: number;
  activeMemberships: number;
  expiredMemberships: number;
  totalRevenue: number;
  retentionRate: number;
}

export interface MembershipAnalytics {
  overview: AnalyticsOverview;
}

export interface PaginatedMemberships {
  data: Membership[];
  total: number;
  page: number;
  limit: number;
}

export interface CreatePlanDto {
  name: string;
  description?: string;
  type: string;
  price: number;
  billingPeriod: string;
  durationDays: number;
  maxUsers?: number;
  maxProducts?: number;
  annualDiscount?: number;
  hasAdvancedReports?: boolean;
  hasPrioritySupport?: boolean;
  hasApiAccess?: boolean;
  hasMultiStore?: boolean;
  isActive?: boolean;
  isFeatured?: boolean;
  color?: string;
}

export interface AssignMembershipDto {
  userId: string;
  planId: number;
  customStartDate?: string;
  customExpirationDate?: string;
  discount?: number;
  adminNotes?: string;
  autoRenew?: boolean;
  notifyUser?: boolean;
}

// Clase de servicio para membresías
class MembershipService {
  // Obtener todos los planes de membresía
  async getPlans(): Promise<MembershipPlan[]> {
    const response = await api.get('/admin/memberships/plans');
    return response.data;
  }

  // Crear un nuevo plan
  async createPlan(planData: CreatePlanDto): Promise<MembershipPlan> {
    const response = await api.post('/admin/memberships/plans', planData);
    return response.data;
  }

  // Actualizar un plan existente
  async updatePlan(planId: number, planData: CreatePlanDto): Promise<MembershipPlan> {
    const response = await api.put(`/admin/memberships/plans/${planId}`, planData);
    return response.data;
  }

  // Eliminar un plan
  async deletePlan(planId: number): Promise<void> {
    await api.delete(`/admin/memberships/plans/${planId}`);
  }

  // Activar/desactivar un plan
  async togglePlanStatus(planId: number, activate: boolean): Promise<void> {
    const endpoint = activate ? 'activate' : 'deactivate';
    await api.post(`/admin/memberships/plans/${planId}/${endpoint}`);
  }

  // Obtener membresías paginadas
  async getMemberships(params?: {
    page?: number;
    limit?: number;
    status?: string;
    planId?: number;
    userId?: string;
  }): Promise<PaginatedMemberships> {
    const response = await api.get('/admin/memberships/memberships', { params });
    return response.data;
  }

  // Asignar membresía a un usuario
  async assignMembership(membershipData: AssignMembershipDto): Promise<Membership> {
    const response = await api.post('/admin/memberships/assign', membershipData);
    return response.data;
  }

  // Obtener analytics de membresías
  async getAnalytics(): Promise<MembershipAnalytics> {
    const response = await api.get('/admin/memberships/analytics/overview');
    return response.data;
  }

  // Renovar membresía
  async renewMembership(membershipId: number, data?: {
    planId?: number;
    customDuration?: number;
    discount?: number;
    adminNotes?: string;
  }): Promise<Membership> {
    const response = await api.post(`/admin/memberships/memberships/${membershipId}/renew`, data);
    return response.data;
  }

  // Cancelar membresía
  async cancelMembership(membershipId: number, data?: {
    reason?: string;
    refundAmount?: number;
    adminNotes?: string;
  }): Promise<Membership> {
    const response = await api.post(`/admin/memberships/memberships/${membershipId}/cancel`, data);
    return response.data;
  }

  // Suspender membresía
  async suspendMembership(membershipId: number, data?: {
    reason?: string;
    suspendUntil?: string;
    adminNotes?: string;
  }): Promise<Membership> {
    const response = await api.post(`/admin/memberships/memberships/${membershipId}/suspend`, data);
    return response.data;
  }

  // Reactivar membresía
  async reactivateMembership(membershipId: number, data?: {
    adminNotes?: string;
  }): Promise<Membership> {
    const response = await api.post(`/admin/memberships/memberships/${membershipId}/reactivate`, data);
    return response.data;
  }

  // Obtener detalles de una membresía específica
  async getMembershipById(membershipId: number): Promise<Membership> {
    const response = await api.get(`/admin/memberships/memberships/${membershipId}`);
    return response.data;
  }

  // Obtener historial de una membresía
  async getMembershipHistory(membershipId: number): Promise<any[]> {
    const response = await api.get(`/admin/memberships/memberships/${membershipId}/history`);
    return response.data;
  }

  // Asignación en lote de membresías
  async bulkAssignMemberships(data: {
    userIds: string[];
    planId: number;
    discount?: number;
    autoRenew?: boolean;
    adminNotes?: string;
    notifyUsers?: boolean;
  }): Promise<{
    successful: Membership[];
    failed: Array<{ userId: string; error: string }>;
  }> {
    const response = await api.post('/admin/memberships/bulk-assign', data);
    return response.data;
  }

  // Exportar datos de membresías
  async exportMemberships(format: 'csv' | 'excel' = 'csv', filters?: {
    status?: string;
    planId?: number;
    startDate?: string;
    endDate?: string;
  }): Promise<Blob> {
    const response = await api.get('/admin/memberships/export', {
      params: { format, ...filters },
      responseType: 'blob',
    });
    return response.data;
  }

  // Obtener analytics avanzados
  async getAdvancedAnalytics(params: {
    startDate?: string;
    endDate?: string;
    groupBy?: 'day' | 'week' | 'month';
  }): Promise<any> {
    const response = await api.get('/admin/memberships/analytics/advanced', { params });
    return response.data;
  }

  // Obtener usuarios con sus membresías
  async getUsersWithMemberships(params?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
  }): Promise<PaginatedMemberships> {
    const response = await api.get('/admin/memberships/users', { params });
    return response.data;
  }

  // Obtener métricas de retención
  async getRetentionMetrics(): Promise<any> {
    const response = await api.get('/admin/memberships/analytics/retention');
    return response.data;
  }

  // Obtener métricas de ingresos
  async getRevenueMetrics(params?: {
    startDate?: string;
    endDate?: string;
  }): Promise<any> {
    const response = await api.get('/admin/memberships/analytics/revenue', { params });
    return response.data;
  }
}

// Instancia del servicio
export const membershipService = new MembershipService();
export default membershipService;