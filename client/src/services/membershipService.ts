import axios from 'axios';
import type { 
  MembershipPlan, 
  Membership, 
  CreatePlanData,
  AssignMembershipData,
  AnalyticsData
} from '../types/membership';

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

// Interfaces adicionales específicas del servicio
export interface PaginatedMemberships {
  data: Membership[];
  total: number;
  page: number;
  limit: number;
}

export interface CreatePlanDto extends CreatePlanData {
  // Mantener compatibilidad con la API
}

export interface AssignMembershipDto extends AssignMembershipData {
  // Mantener compatibilidad con la API
}

// Clase de servicio para membresías
class MembershipService {
  // Obtener todos los planes de membresía
  async getPlans(): Promise<MembershipPlan[]> {
    try {
      const response = await api.get('/admin/memberships/plans');
      return response.data;
    } catch (error) {
      // Si falla el endpoint admin, intentar con un endpoint público si existe
      console.log('Admin endpoint failed, trying public endpoint...');
      try {
        const response = await api.get('/public/plans');
        return response.data;
      } catch (publicError) {
        console.log('Public endpoint also failed, returning mock data');
        // Retornar datos mock si ambos endpoints fallan
        return this.getMockPlans();
      }
    }
  }

  // Método para obtener planes mock cuando no hay conexión con la API
  private getMockPlans(): MembershipPlan[] {
    return [
      {
        id: 1,
        name: 'Demo',
        description: 'Plan de prueba con todas las funcionalidades por 30 días',
        type: 'DEMO',
        price: 0,
        billingPeriod: 'MONTHLY',
        durationDays: 30,
        maxProducts: -1, // Productos ilimitados
        hasAdvancedReports: true,
        hasPrioritySupport: true,
        hasApiAccess: true,
        hasMultiStore: false,
        isActive: true,
        isFeatured: false,
        features: [
          'Reportes avanzados',
          'Soporte prioritario', 
          'Acceso API'
        ]
      },
      {
        id: 2,
        name: 'Básico',
        description: 'Plan básico para pequeñas ferreterías',
        type: 'BASIC',
        price: 9.99,
        billingPeriod: 'MONTHLY',
        durationDays: 30,
        maxProducts: 500,
        hasAdvancedReports: true,
        hasPrioritySupport: false,
        hasApiAccess: true,
        hasMultiStore: false,
        isActive: true,
        isFeatured: false,
        features: [
          'Reportes avanzados',
          'Acceso API'
        ]
      },
      {
        id: 3,
        name: 'Profesional',
        description: 'Plan profesional para ferreterías medianas',
        type: 'PROFESSIONAL',
        price: 19.99,
        billingPeriod: 'MONTHLY',
        durationDays: 30,
        maxProducts: 1500,
        hasAdvancedReports: true,
        hasPrioritySupport: true,
        hasApiAccess: true,
        hasMultiStore: false,
        isActive: true,
        isFeatured: true, // Este será el plan "Popular"
        features: [
          'Reportes avanzados',
          'Soporte prioritario',
          'Acceso API'
        ]
      },
      {
        id: 4,
        name: 'Empresarial',
        description: 'Plan empresarial sin límites para grandes ferreterías',
        type: 'ENTERPRISE',
        price: 189.99,
        billingPeriod: 'YEARLY',
        durationDays: 365,
        maxProducts: -1, // Productos ilimitados
        hasAdvancedReports: true,
        hasPrioritySupport: true,
        hasApiAccess: true,
        hasMultiStore: true,
        isActive: true,
        isFeatured: false,
        features: [
          'Reportes avanzados',
          'Soporte prioritario',
          'Acceso API',
          'Multi-tienda'
        ]
      }
    ];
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
    const response = await api.get('/admin/memberships', { params });
    return response.data;
  }

  // Asignar membresía a un usuario
  async assignMembership(membershipData: AssignMembershipDto): Promise<Membership> {
    const response = await api.post('/admin/memberships/assign', membershipData);
    return response.data;
  }

  // Obtener analytics de membresías
  async getAnalytics(): Promise<AnalyticsData> {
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
    const response = await api.post(`/admin/memberships/${membershipId}/renew`, data);
    return response.data;
  }

  // Cancelar membresía
  async cancelMembership(membershipId: number, data?: {
    reason?: string;
    refundAmount?: number;
    adminNotes?: string;
  }): Promise<Membership> {
    const response = await api.post(`/admin/memberships/${membershipId}/cancel`, data);
    return response.data;
  }

  // Suspender membresía
  async suspendMembership(membershipId: number, data?: {
    reason?: string;
    suspendUntil?: string;
    adminNotes?: string;
  }): Promise<Membership> {
    const response = await api.post(`/admin/memberships/${membershipId}/suspend`, data);
    return response.data;
  }

  // Reactivar membresía
  async reactivateMembership(membershipId: number, data?: {
    adminNotes?: string;
  }): Promise<Membership> {
    const response = await api.post(`/admin/memberships/${membershipId}/reactivate`, data);
    return response.data;
  }

  // Obtener detalles de una membresía específica
  async getMembershipById(membershipId: number): Promise<Membership> {
    const response = await api.get(`/admin/memberships/${membershipId}`);
    return response.data;
  }

  // Obtener historial de una membresía
  async getMembershipHistory(membershipId: number): Promise<any[]> {
    const response = await api.get(`/admin/memberships/${membershipId}/history`);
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

  // Limpiar membresías duplicadas
  async cleanupDuplicateMemberships(): Promise<{
    usersAffected: number;
    totalCleaned: number;
  }> {
    const response = await api.post('/admin/memberships/cleanup-duplicates');
    return response.data;
  }

  // Limpiar membresías duplicadas de un usuario específico
  async cleanupUserMemberships(userId: string): Promise<{
    cleaned: number;
    activeMembershipId?: number;
  }> {
    const response = await api.post(`/admin/memberships/users/${userId}/cleanup`);
    return response.data;
  }
}

// Instancia del servicio
export const membershipService = new MembershipService();
export default membershipService;