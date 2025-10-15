import React, { useState, useEffect, useCallback } from 'react';
import { Row, Col, Card, Table, Badge, Spinner, Alert, Button } from 'react-bootstrap';
import { 
  Package, 
  DollarSign, 
  Users, 
  TrendingUp, 
  AlertTriangle,
  BarChart3,
  Truck,
  ShoppingCart,
  TrendingDown,
  Activity,
  Monitor,
  Database,
  Shield,
  Building2
} from 'lucide-react';
import apiService from '../services/api';
import { format } from 'date-fns';
import { formatPrice } from '../utils/currency';
import { useAuth } from '../contexts/AuthContext';
import MembershipPromotion from '../components/MembershipPromotion';
import useMembershipStatus from '../hooks/useMembershipStatus';
import LimitsWidget from '../components/LimitsWidget';

interface DashboardStats {
  totalProducts: number;
  lowStockProducts: number;
  totalCustomers: number;
  totalSuppliers: number;
  dailySales: number;
  monthlySales: number;
  inventoryValue: number;
  totalEntities?: number;
  totalUsers?: number;
  activeSubscriptions?: number;
  systemHealth?: 'good' | 'warning' | 'critical';
}

interface LowStockProduct {
  id: string;
  name: string;
  currentStock: number;
  minStock: number;
  sku: string;
}

interface RecentSale {
  id: string;
  total: number;
  customer?: {
    firstName?: string;
    lastName?: string;
    businessName?: string;
  };
  createdAt: string;
}

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [lowStockProducts, setLowStockProducts] = useState<LowStockProduct[]>([]);
  const [recentSales, setRecentSales] = useState<RecentSale[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const { user } = useAuth();
  const membershipStatus = useMembershipStatus();
  
  // Determinar si el usuario es manager (solo puede ver su entidad)
  const isManager = user?.role === 'manager';
  const isAdmin = user?.role === 'admin';
  const hasAccessToDashboard = isAdmin || isManager;

  const loadDashboardData = useCallback(async () => {
    try {
      setIsLoading(true);
      
      // Debug logging for managers
      if (isManager) {
        console.log('🔍 Loading dashboard for manager:', {
          userId: user?.id,
          role: user?.role,
          isManager,
          isAdmin,
          hasAccess: hasAccessToDashboard,
          membershipInfo: {
            currentMembership: membershipStatus.currentMembership,
            shouldShowPromotion: membershipStatus.shouldShowPromotion,
            isDemo: membershipStatus.isDemo,
            isExpiringSoon: membershipStatus.isExpiringSoon,
            daysRemaining: membershipStatus.daysRemaining
          }
        });
      }
      
      if (isAdmin) {
        // Cargar métricas específicas para administrador
        const [
          productsResponse,
          lowStockResponse,
          customersResponse,
          suppliersResponse,
          salesResponse,
          inventoryValueResponse,
          entitiesResponse,
          usersResponse
        ] = await Promise.all([
          apiService.getProducts({ limit: 1 }),
          apiService.getLowStockProducts(),
          apiService.getCustomers({ limit: 1 }),
          apiService.getSuppliers({ limit: 1 }),
          apiService.getSales({ limit: 10 }),
          apiService.getInventoryValue(),
          // TODO: Implementar endpoints para entidades y usuarios globales
          Promise.resolve({ meta: { total: 0 } }), // Placeholder para entidades
          Promise.resolve({ meta: { total: 0 } })  // Placeholder para usuarios
        ]);

        // Calcular ventas del día y mes
        const today = new Date();
        const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

        const todaySalesResponse = await apiService.getSalesReport(
          startOfDay.toISOString(),
          today.toISOString()
        );

        const monthlySalesResponse = await apiService.getSalesReport(
          startOfMonth.toISOString(),
          today.toISOString()
        );

        setStats({
          totalProducts: productsResponse.meta.total,
          lowStockProducts: lowStockResponse.length,
          totalCustomers: customersResponse.meta.totalItems,
          totalSuppliers: suppliersResponse.meta?.totalItems || 0,
          dailySales: todaySalesResponse.totalSales || 0,
          monthlySales: monthlySalesResponse.totalSales || 0,
          inventoryValue: inventoryValueResponse.totalValue || 0,
          totalEntities: entitiesResponse.meta.total || 1,
          totalUsers: usersResponse.meta.total || 1,
          activeSubscriptions: 0, // TODO: Implementar
          systemHealth: lowStockResponse.length > 10 ? 'warning' : 'good'
        });

        setLowStockProducts(lowStockResponse.slice(0, 5));
        setRecentSales((salesResponse.items || []) as RecentSale[]);
      } else {
        // Cargar estadísticas básicas para managers
        console.log('📊 Loading manager dashboard data...');
        
        const [
          productsResponse,
          lowStockResponse,
          customersResponse,
          suppliersResponse,
          salesResponse,
          inventoryValueResponse
        ] = await Promise.all([
          apiService.getProducts({ limit: 1 }).catch(err => {
            console.error('❌ Products API failed for manager:', err);
            return { meta: { total: 0 }, items: [] };
          }),
          apiService.getLowStockProducts().catch(err => {
            console.error('❌ Low Stock API failed for manager:', err);
            return [];
          }),
          apiService.getCustomers({ limit: 1 }).catch(err => {
            console.error('❌ Customers API failed for manager:', err);
            return { meta: { totalItems: 0 }, items: [] };
          }),
          apiService.getSuppliers({ limit: 1 }).catch(err => {
            console.error('❌ Suppliers API failed for manager:', err);
            return { meta: { totalItems: 0 }, items: [] };
          }),
          apiService.getSales({ limit: 10 }).catch(err => {
            console.error('❌ Sales API failed for manager:', err);
            return { items: [] };
          }),
          apiService.getInventoryValue().catch(err => {
            console.error('❌ Inventory Value API failed for manager:', err);
            return { totalValue: 0 };
          })
        ]);
        
        console.log('✅ Manager API responses received:', {
          products: productsResponse.meta?.total || 0,
          lowStock: lowStockResponse.length || 0,
          customers: customersResponse.meta?.totalItems || 0,
          suppliers: suppliersResponse.meta?.totalItems || 0,
          sales: salesResponse.items?.length || 0,
          inventoryValue: inventoryValueResponse.totalValue || 0
        });

        // Calcular ventas del día y mes
        const today = new Date();
        const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

        const todaySalesResponse = await apiService.getSalesReport(
          startOfDay.toISOString(),
          today.toISOString()
        ).catch(err => {
          console.error('❌ Today Sales Report failed for manager:', err);
          return { totalSales: 0 };
        });

        const monthlySalesResponse = await apiService.getSalesReport(
          startOfMonth.toISOString(),
          today.toISOString()
        ).catch(err => {
          console.error('❌ Monthly Sales Report failed for manager:', err);
          return { totalSales: 0 };
        });

        setStats({
          totalProducts: productsResponse.meta.total,
          lowStockProducts: lowStockResponse.length,
          totalCustomers: customersResponse.meta.totalItems,
          totalSuppliers: suppliersResponse.meta?.totalItems || 0,
          dailySales: todaySalesResponse.totalSales || 0,
          monthlySales: monthlySalesResponse.totalSales || 0,
          inventoryValue: inventoryValueResponse.totalValue || 0
        });

        setLowStockProducts(lowStockResponse.slice(0, 5));
        setRecentSales((salesResponse.items || []) as RecentSale[]);
      }
    } catch (err) {
      console.error('Error loading dashboard data:', err);
      
      // En lugar de mostrar error general, cargar datos básicos por defecto
      setStats({
        totalProducts: 0,
        lowStockProducts: 0,  
        totalCustomers: 0,
        totalSuppliers: 0,
        dailySales: 0,
        monthlySales: 0,
        inventoryValue: 0,
        systemHealth: 'good'
      });
      
      setLowStockProducts([]);
      setRecentSales([]);
      
      // Solo mostrar error si es un manager o admin que debería tener acceso
      if (isManager || isAdmin) {
        console.warn('Datos del dashboard no disponibles, mostrando valores por defecto');
      } else {
        setError('Error al cargar los datos del dashboard');
      }
    } finally {
      setIsLoading(false);
    }
  }, [
    isAdmin, 
    isManager, 
    hasAccessToDashboard, 
    user?.id, 
    user?.role,
    membershipStatus.currentMembership,
    membershipStatus.shouldShowPromotion,
    membershipStatus.isDemo,
    membershipStatus.isExpiringSoon,
    membershipStatus.daysRemaining
  ]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const formatCurrency = (value: number) => {
    return formatPrice(value);
  };

  const getCustomerName = (customer?: { firstName?: string; lastName?: string; businessName?: string }) => {
    if (!customer) return 'Cliente general';
    return customer.businessName || `${customer.firstName || ''} ${customer.lastName || ''}`.trim();
  };

  // Verificar acceso al dashboard
  if (!hasAccessToDashboard && user) {
    return (
      <div className="container-fluid py-4">
        <div className="row justify-content-center">
          <div className="col-md-6">
            <Alert variant="warning" className="text-center">
              <AlertTriangle size={48} className="mb-3 text-warning" />
              <h5>Acceso Restringido</h5>
              <p>Solo los administradores y gerentes pueden acceder al dashboard.</p>
              <p>Si cree que esto es un error, contacte a su administrador.</p>
            </Alert>
          </div>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '400px' }}>
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Cargando...</span>
        </Spinner>
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="danger">
        {error}
      </Alert>
    );
  }

  if (!stats) {
    return (
      <Alert variant="warning">
        No se pudieron cargar los datos del dashboard
      </Alert>
    );
  }

  return (
    <div className="dashboard-modern">
      {/* Header del Dashboard */}
      <div className="dashboard-header">
        <Row className="align-items-center">
          <Col>
            <h2>Dashboard</h2>
            <p>
              {isManager 
                ? `Panel de control - ${user?.entity?.name || 'Mi Entidad'}` 
                : 'Resumen general del sistema de ferretería'
              }
            </p>
          </Col>
          <Col xs="auto">
            <Activity size={48} />
          </Col>
        </Row>
      </div>

      {/* Promoción de Membresías - Solo para administradores */}
      {isAdmin && membershipStatus.shouldShowPromotion && (
        <MembershipPromotion
          currentMembership={membershipStatus.currentMembership || undefined}
          onUpgrade={(planId) => {
            console.log('Upgrading to plan:', planId);
            // Aquí se implementaría la lógica de upgrade
          }}
        />
      )}

      {/* Información para managers - Solo datos de su entidad */}
      {isManager && (
        <Row className="mb-4">
          {/* <Col lg={12}>
            <Alert variant="info" className="border-0 shadow-sm">
              <div className="d-flex align-items-center">
                <div className="me-3">
                  <i className="fas fa-info-circle fa-lg text-info"></i>
                </div>
                <div>
                  <h6 className="alert-heading mb-1 fw-bold">Vista de Entidad</h6>
                  <p className="mb-0">
                    Estás viendo únicamente los datos y estadísticas de <strong>{user?.entity?.name || 'tu entidad'}</strong>. 
                    Los reportes y métricas mostradas corresponden exclusivamente a tu área de responsabilidad.
                  </p>
                </div>
              </div>
            </Alert>
          </Col> */}
        </Row>
      )}

      {/* Tarjetas de estadísticas principales */}
      <Row className="mb-5">
        <Col xl={3} md={6} className="mb-4">
          <Card className="stat-card stat-card-primary h-100 border-0 shadow-lg">
            <Card.Body className="p-4">
              <div className="d-flex align-items-center justify-content-between">
                <div className="stat-info">
                  <div className="stat-icon-container mb-3">
                    <Package className="stat-icon" size={28} />
                  </div>
                  <h6 className="stat-label text-muted mb-2">
                    {isManager ? 'Productos de mi Entidad' : 'Total Productos'}
                  </h6>
                  <h3 className="stat-value mb-0 fw-bold">
                    {(stats.totalProducts || 0).toLocaleString()}
                  </h3>
                </div>
                <div className="stat-trend">
                  <TrendingUp size={20} className="text-success" />
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col xl={3} md={6} className="mb-4">
          <Card className="stat-card stat-card-success h-100 border-0 shadow-lg">
            <Card.Body className="p-4">
              <div className="d-flex align-items-center justify-content-between">
                <div className="stat-info">
                  <div className="stat-icon-container mb-3">
                    <DollarSign className="stat-icon" size={28} />
                  </div>
                  <h6 className="stat-label text-muted mb-2">
                    {isManager ? 'Ventas Hoy (Mi Entidad)' : 'Ventas Hoy'}
                  </h6>
                  <h3 className="stat-value mb-0 fw-bold">
                    {(stats.dailySales || 0).toLocaleString()}
                  </h3>
                </div>
                <div className="stat-trend">
                  <TrendingUp size={20} className="text-success" />
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col xl={3} md={6} className="mb-4">
          <Card className="stat-card stat-card-info h-100 border-0 shadow-lg">
            <Card.Body className="p-4">
              <div className="d-flex align-items-center justify-content-between">
                <div className="stat-info">
                  <div className="stat-icon-container mb-3">
                    <Users className="stat-icon" size={28} />
                  </div>
                  <h6 className="stat-label text-muted mb-2">
                    {isManager ? 'Clientes de mi Entidad' : 'Total Clientes'}
                  </h6>
                  <h3 className="stat-value mb-0 fw-bold">
                    {(stats.totalCustomers || 0).toLocaleString()}
                  </h3>
                </div>
                <div className="stat-trend">
                  <TrendingUp size={20} className="text-success" />
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col xl={3} md={6} className="mb-4">
          <Card className="stat-card stat-card-warning h-100 border-0 shadow-lg">
            <Card.Body className="p-4">
              <div className="d-flex align-items-center justify-content-between">
                <div className="stat-info">
                  <div className="stat-icon-container mb-3">
                    <BarChart3 className="stat-icon" size={28} />
                  </div>
                  <h6 className="stat-label text-muted mb-2">
                    {isManager ? 'Valor Inventario (Mi Entidad)' : 'Valor Inventario'}
                  </h6>
                  <h3 className="stat-value mb-0 fw-bold">
                    {formatCurrency(stats.inventoryValue || 0)}
                  </h3>
                </div>
                <div className="stat-trend">
                  <TrendingUp size={20} className="text-success" />
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Métricas administrativas específicas para admin */}
      {isAdmin && (
        <Row className="mb-5">
          <Col xl={3} md={6} className="mb-4">
            <Card className="stat-card stat-card-info h-100 border-0 shadow-lg">
              <Card.Body className="p-4">
                <div className="d-flex align-items-center justify-content-between">
                  <div className="stat-info">
                    <div className="stat-icon-container mb-3">
                      <Building2 className="stat-icon" size={28} />
                    </div>
                    <h6 className="stat-label text-muted mb-2">Total Entidades</h6>
                    <h3 className="stat-value mb-0 fw-bold">
                      {(stats.totalEntities || 0).toLocaleString()}
                    </h3>
                  </div>
                  <div className="stat-trend">
                    <TrendingUp size={20} className="text-info" />
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>

          <Col xl={3} md={6} className="mb-4">
            <Card className="stat-card stat-card-success h-100 border-0 shadow-lg">
              <Card.Body className="p-4">
                <div className="d-flex align-items-center justify-content-between">
                  <div className="stat-info">
                    <div className="stat-icon-container mb-3">
                      <Shield className="stat-icon" size={28} />
                    </div>
                    <h6 className="stat-label text-muted mb-2">Usuarios Totales</h6>
                    <h3 className="stat-value mb-0 fw-bold">
                      {(stats.totalUsers || 0).toLocaleString()}
                    </h3>
                  </div>
                  <div className="stat-trend">
                    <TrendingUp size={20} className="text-success" />
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>

          <Col xl={3} md={6} className="mb-4">
            <Card className="stat-card stat-card-warning h-100 border-0 shadow-lg">
              <Card.Body className="p-4">
                <div className="d-flex align-items-center justify-content-between">
                  <div className="stat-info">
                    <div className="stat-icon-container mb-3">
                      <Database className="stat-icon" size={28} />
                    </div>
                    <h6 className="stat-label text-muted mb-2">Suscripciones Activas</h6>
                    <h3 className="stat-value mb-0 fw-bold">
                      {(stats.activeSubscriptions || 0).toLocaleString()}
                    </h3>
                  </div>
                  <div className="stat-trend">
                    <TrendingUp size={20} className="text-warning" />
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>

          <Col xl={3} md={6} className="mb-4">
            <Card className="stat-card stat-card-primary h-100 border-0 shadow-lg">
              <Card.Body className="p-4">
                <div className="d-flex align-items-center justify-content-between">
                  <div className="stat-info">
                    <div className="stat-icon-container mb-3">
                      <Monitor className="stat-icon" size={28} />
                    </div>
                    <h6 className="stat-label text-muted mb-2">Estado del Sistema</h6>
                    <h3 className="stat-value mb-0 fw-bold">
                      <Badge bg={stats.systemHealth === 'good' ? 'success' : 'warning'}>
                        {stats.systemHealth === 'good' ? 'Óptimo' : 'Atención'}
                      </Badge>
                    </h3>
                  </div>
                  <div className="stat-trend">
                    <Activity size={20} className={stats.systemHealth === 'good' ? 'text-success' : 'text-warning'} />
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      {/* Métricas secundarias */}
      <Row className="mb-5">
        {!isAdmin ? (
          /* Métricas para managers/usuarios normales */
          <>
            <Col lg={4} className="mb-4">
              <Card className="metric-card border-0 shadow-sm h-100">
                <Card.Body className="p-4">
                  <div className="d-flex align-items-center mb-3">
                    <div className="metric-icon bg-success bg-opacity-10 p-3 rounded-3 me-3">
                      <TrendingUp className="text-success" size={24} />
                    </div>
                    <div>
                      <h6 className="text-muted mb-1">
                        {isManager ? 'Ventas del Mes (Mi Entidad)' : 'Ventas del Mes'}
                      </h6>
                      <h4 className="text-success mb-0 fw-bold">
                        {(stats.monthlySales || 0).toLocaleString()}
                      </h4>
                    </div>
                  </div>
                  <div className="progress-container">
                    <div className="progress" style={{ height: '8px' }}>
                      <div 
                        className="progress-bar bg-success" 
                        style={{ 
                          width: `${Math.min((stats.dailySales / stats.monthlySales) * 100, 100)}%` 
                        }}
                      ></div>
                    </div>
                    <small className="text-muted mt-2 d-block">
                      {((stats.dailySales / stats.monthlySales) * 100).toFixed(1)}% del mes
                    </small>
                  </div>
                </Card.Body>
              </Card>
            </Col>

            <Col lg={4} className="mb-4">
              <Card className="metric-card border-0 shadow-sm h-100">
                <Card.Body className="p-4">
                  <div className="d-flex align-items-center mb-3">
                    <div className="metric-icon bg-info bg-opacity-10 p-3 rounded-3 me-3">
                      <Truck className="text-info" size={24} />
                    </div>
                    <div>
                      <h6 className="text-muted mb-1">
                        {isManager ? 'Proveedores de mi Entidad' : 'Total Proveedores'}
                      </h6>
                      <h4 className="text-info mb-0 fw-bold">
                        {(stats.totalSuppliers || 0).toLocaleString()}
                      </h4>
                    </div>
                  </div>
                  <div className="d-flex align-items-center">
                    <ShoppingCart className="text-muted me-2" size={16} />
                    <small className="text-muted">
                      {isManager ? 'Disponibles para tu entidad' : 'Activos y disponibles'}
                    </small>
                  </div>
                </Card.Body>
              </Card>
            </Col>

            <Col lg={4} className="mb-4">
              <Card className="metric-card border-0 shadow-sm h-100">
                <Card.Body className="p-4">
                  <div className="d-flex align-items-center mb-3">
                    <div className="metric-icon bg-danger bg-opacity-10 p-3 rounded-3 me-3">
                      <AlertTriangle className="text-danger" size={24} />
                    </div>
                    <div>
                      <h6 className="text-muted mb-1">Stock Bajo</h6>
                      <h4 className="text-danger mb-0 fw-bold">
                        {stats.lowStockProducts || 0}
                      </h4>
                    </div>
                  </div>
                  <div className="d-flex align-items-center">
                    {stats.lowStockProducts > 0 ? (
                      <>
                        <TrendingDown className="text-danger me-2" size={16} />
                        <small className="text-danger">Requiere atención</small>
                      </>
                    ) : (
                      <>
                        <TrendingUp className="text-success me-2" size={16} />
                        <small className="text-success">Stock saludable</small>
                      </>
                    )}
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </>
        ) : (
          /* Métricas administrativas específicas */
          <>
            <Col lg={6} className="mb-4">
              <Card className="metric-card border-0 shadow-sm h-100">
                <Card.Body className="p-4">
                  <div className="d-flex align-items-center mb-3">
                    <div className="metric-icon bg-primary bg-opacity-10 p-3 rounded-3 me-3">
                      <Activity className="text-primary" size={24} />
                    </div>
                    <div>
                      <h6 className="text-muted mb-1">Resumen General del Sistema</h6>
                      <h4 className="text-primary mb-0 fw-bold">Panel Administrativo</h4>
                    </div>
                  </div>
                  <div className="admin-summary">
                    <div className="row">
                      <div className="col-6">
                        <small className="text-muted d-block">Entidades: <strong>{stats.totalEntities}</strong></small>
                        <small className="text-muted d-block">Usuarios: <strong>{stats.totalUsers}</strong></small>
                      </div>
                      <div className="col-6">
                        <small className="text-muted d-block">Sistema: <strong className={stats.systemHealth === 'good' ? 'text-success' : 'text-warning'}>{stats.systemHealth === 'good' ? 'Óptimo' : 'Atención'}</strong></small>
                        <small className="text-muted d-block">Alertas: <strong className={stats.lowStockProducts > 0 ? 'text-warning' : 'text-success'}>{stats.lowStockProducts || 0}</strong></small>
                      </div>
                    </div>
                  </div>
                </Card.Body>
              </Card>
            </Col>

            <Col lg={6} className="mb-4">
              <Card className="metric-card border-0 shadow-sm h-100">
                <Card.Body className="p-4">
                  <div className="d-flex align-items-center mb-3">
                    <div className="metric-icon bg-warning bg-opacity-10 p-3 rounded-3 me-3">
                      <Shield className="text-warning" size={24} />
                    </div>
                    <div>
                      <h6 className="text-muted mb-1">Gestión de Accesos</h6>
                      <h4 className="text-warning mb-0 fw-bold">Privilegios Completos</h4>
                    </div>
                  </div>
                  <div className="admin-privileges">
                    <div className="d-flex align-items-center justify-content-between mb-2">
                      <small className="text-muted">Sin límites de tasa</small>
                      <Badge bg="success" className="rounded-pill">✓ Activo</Badge>
                    </div>
                    <div className="d-flex align-items-center justify-content-between mb-2">
                      <small className="text-muted">Acceso global</small>
                      <Badge bg="success" className="rounded-pill">✓ Activo</Badge>
                    </div>
                    <div className="d-flex align-items-center justify-content-between">
                      <small className="text-muted">Control total</small>
                      <Badge bg="success" className="rounded-pill">✓ Activo</Badge>
                    </div>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </>
        )}
      </Row>

      {/* Widget de Límites de Membresía - Solo para managers y empleados */}
      {!isAdmin && (
        <Row className="mb-4">
          <Col lg={8}>
            <LimitsWidget />
          </Col>
          <Col lg={4}>
            <Card className="border-0 shadow-sm h-100">
              <Card.Body className="d-flex flex-column justify-content-center text-center">
                <div className="text-muted mb-2">
                  <i className="fas fa-crown fa-2x"></i>
                </div>
                <h6 className="fw-bold">¿Necesitas más capacidad?</h6>
                <p className="small text-muted mb-3">
                  Desbloquea todo el potencial con un plan superior
                </p>
                <Button 
                  variant="outline-primary" 
                  size="sm"
                  onClick={() => window.location.href = '/membership/upgrade'}
                >
                  Ver Planes
                </Button>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      {/* Información de Entidad para Managers */}
      {isManager && user?.entity && (
        <Row className="mb-4">
          <Col lg={12}>
            <Card className="border-0 shadow-sm">
              <Card.Header className="bg-primary bg-opacity-10 border-0 p-4">
                <div className="d-flex align-items-center">
                  <div className="me-3">
                    <i className="fas fa-building fa-lg text-primary"></i>
                  </div>
                  <div>
                    <h5 className="mb-1 fw-bold text-primary">Información de tu Entidad</h5>
                    <small className="text-muted">Datos específicos de tu área de trabajo</small>
                  </div>
                </div>
              </Card.Header>
              <Card.Body className="p-4">
                <Row>
                  <Col md={6}>
                    <div className="entity-info">
                      <h6 className="fw-bold mb-2">{user.entity.name}</h6>
                      {user.entity.businessName && (
                        <p className="text-muted mb-1">
                          <strong>Razón Social:</strong> {user.entity.businessName}
                        </p>
                      )}
                      {user.entity.taxId && (
                        <p className="text-muted mb-1">
                          <strong>CUIT:</strong> {user.entity.taxId}
                        </p>
                      )}
                    </div>
                  </Col>
                  <Col md={6}>
                    <div className="entity-contact">
                      {user.entity.email && (
                        <p className="text-muted mb-1">
                          <i className="fas fa-envelope me-2"></i>
                          {user.entity.email}
                        </p>
                      )}
                      {user.entity.phone && (
                        <p className="text-muted mb-1">
                          <i className="fas fa-phone me-2"></i>
                          {user.entity.phone}
                        </p>
                      )}
                      {user.entity.address && (
                        <p className="text-muted mb-1">
                          <i className="fas fa-map-marker-alt me-2"></i>
                          {user.entity.address}
                          {user.entity.city && `, ${user.entity.city}`}
                        </p>
                      )}
                    </div>
                  </Col>
                </Row>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      {/* Análisis específico para administradores */}
      {isAdmin && (
        <Row className="mb-4">
          {/* Resumen de actividad del sistema */}
          <Col lg={6} className="mb-4">
            <Card className="content-card border-0 shadow-sm h-100">
              <Card.Header className="bg-white border-0 p-4">
                <div className="d-flex align-items-center">
                  <div className="content-header-icon bg-primary bg-opacity-10 p-2 rounded-3 me-3">
                    <Activity className="text-primary" size={20} />
                  </div>
                  <div>
                    <h5 className="mb-1 fw-bold">Actividad del Sistema</h5>
                    <small className="text-muted">Resumen de operaciones en tiempo real</small>
                  </div>
                </div>
              </Card.Header>
              <Card.Body className="p-4">
                <div className="system-activity">
                  <div className="activity-metric d-flex justify-content-between align-items-center mb-3 p-3 bg-light rounded">
                    <div>
                      <span className="text-muted small">Transacciones Hoy</span>
                      <div className="fw-bold">{recentSales?.length || 0}</div>
                    </div>
                    <TrendingUp className="text-success" size={20} />
                  </div>
                  <div className="activity-metric d-flex justify-content-between align-items-center mb-3 p-3 bg-light rounded">
                    <div>
                      <span className="text-muted small">Alertas Activas</span>
                      <div className="fw-bold text-warning">{stats.lowStockProducts || 0}</div>
                    </div>
                    <AlertTriangle className="text-warning" size={20} />
                  </div>
                  <div className="activity-metric d-flex justify-content-between align-items-center p-3 bg-light rounded">
                    <div>
                      <span className="text-muted small">Estado General</span>
                      <div className="fw-bold">
                        <Badge bg={stats.systemHealth === 'good' ? 'success' : 'warning'}>
                          {stats.systemHealth === 'good' ? 'Operativo' : 'Requiere Atención'}
                        </Badge>
                      </div>
                    </div>
                    <Monitor className={stats.systemHealth === 'good' ? 'text-success' : 'text-warning'} size={20} />
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>

          {/* Panel de control administrativo */}
          <Col lg={6} className="mb-4">
            <Card className="content-card border-0 shadow-sm h-100">
              <Card.Header className="bg-white border-0 p-4">
                <div className="d-flex align-items-center">
                  <div className="content-header-icon bg-warning bg-opacity-10 p-2 rounded-3 me-3">
                    <Shield className="text-warning" size={20} />
                  </div>
                  <div>
                    <h5 className="mb-1 fw-bold">Panel de Control</h5>
                    <small className="text-muted">Acciones administrativas rápidas</small>
                  </div>
                </div>
              </Card.Header>
              <Card.Body className="p-4">
                <div className="admin-controls">
                  <div className="control-item d-flex justify-content-between align-items-center mb-3">
                    <div>
                      <span className="fw-medium">Gestión de Usuarios</span>
                      <div className="text-muted small">{stats.totalUsers || 0} usuarios activos</div>
                    </div>
                    <Button variant="outline-primary" size="sm">
                      Ver Todos
                    </Button>
                  </div>
                  <div className="control-item d-flex justify-content-between align-items-center mb-3">
                    <div>
                      <span className="fw-medium">Gestión de Entidades</span>
                      <div className="text-muted small">{stats.totalEntities || 0} entidades registradas</div>
                    </div>
                    <Button variant="outline-info" size="sm">
                      Administrar
                    </Button>
                  </div>
                  <div className="control-item d-flex justify-content-between align-items-center">
                    <div>
                      <span className="fw-medium">Reportes del Sistema</span>
                      <div className="text-muted small">Exportar datos completos</div>
                    </div>
                    <Button variant="outline-success" size="sm">
                      Exportar
                    </Button>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      {/* Contenido principal */}
      <Row>
        {/* Productos con stock bajo */}
        <Col lg={6} className="mb-4">
          <Card className="content-card border-0 shadow-sm h-100">
            <Card.Header className="bg-white border-0 p-4">
              <div className="d-flex align-items-center justify-content-between">
                <div className="d-flex align-items-center">
                  <div className="content-header-icon bg-warning bg-opacity-10 p-2 rounded-3 me-3">
                    <AlertTriangle className="text-warning" size={20} />
                  </div>
                  <div>
                    <h5 className="mb-1 fw-bold">
                      {isAdmin ? 'Alertas de Stock (Sistema Global)' : 
                       isManager ? 'Productos con Stock Bajo (Mi Entidad)' : 'Productos con Stock Bajo'}
                    </h5>
                    <small className="text-muted">
                      {isAdmin 
                        ? 'Supervisión centralizada de alertas de inventario'
                        : isManager 
                        ? 'Productos de tu entidad que requieren reposición' 
                        : 'Requieren reposición urgente'
                      }
                    </small>
                  </div>
                </div>
                {(stats.lowStockProducts > 0) && (
                  <Badge bg="warning" className="px-3 py-2 rounded-pill">
                    {stats.lowStockProducts} productos
                  </Badge>
                )}
              </div>
            </Card.Header>
            <Card.Body className="p-0">
              {lowStockProducts.length > 0 ? (
                <div className="table-responsive">
                  <Table className="table-modern mb-0">
                    <thead>
                      <tr>
                        <th className="border-0 ps-4">Producto</th>
                        <th className="border-0">SKU</th>
                        <th className="border-0">Stock</th>
                        <th className="border-0 pe-4">Mínimo</th>
                      </tr>
                    </thead>
                    <tbody>
                      {lowStockProducts.map((product, index) => (
                        <tr key={product.id} className={index % 2 === 0 ? 'table-row-even' : ''}>
                          <td className="ps-4 py-3">
                            <div className="product-info">
                              <div className="fw-medium text-dark">{product.name}</div>
                              <small className="text-muted">Producto #{product.id.slice(-6)}</small>
                            </div>
                          </td>
                          <td className="py-3">
                            <code className="bg-light px-2 py-1 rounded text-muted">
                              {product.sku}
                            </code>
                          </td>
                          <td className="py-3">
                            <Badge 
                              bg="danger" 
                              className="px-3 py-2 rounded-pill fw-normal"
                            >
                              {product.currentStock}
                            </Badge>
                          </td>
                          <td className="pe-4 py-3">
                            <span className="text-muted fw-medium">{product.minStock}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              ) : (
                <div className="empty-state text-center py-5">
                  <TrendingUp className="text-success mb-3" size={48} />
                  <h6 className="text-muted mb-2">¡Excelente!</h6>
                  <p className="text-muted mb-0">
                    Todos los productos tienen stock saludable
                  </p>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>

        {/* Ventas recientes */}
        <Col lg={6} className="mb-4">
          <Card className="content-card border-0 shadow-sm h-100">
            <Card.Header className="bg-white border-0 p-4">
              <div className="d-flex align-items-center justify-content-between">
                <div className="d-flex align-items-center">
                  <div className="content-header-icon bg-success bg-opacity-10 p-2 rounded-3 me-3">
                    <TrendingUp className="text-success" size={20} />
                  </div>
                  <div>
                    <h5 className="mb-1 fw-bold">
                      {isAdmin ? 'Monitor de Transacciones (Sistema Global)' : 
                       isManager ? 'Ventas Recientes (Mi Entidad)' : 'Ventas Recientes'}
                    </h5>
                    <small className="text-muted">
                      {isAdmin 
                        ? 'Monitoreo en tiempo real de todas las transacciones del sistema'
                        : isManager 
                        ? 'Últimas transacciones de tu entidad'
                        : 'Últimas transacciones realizadas'
                      }
                    </small>
                  </div>
                </div>
                <Badge bg="success" className="px-3 py-2 rounded-pill">
                  {recentSales?.length || 0} ventas
                </Badge>
              </div>
            </Card.Header>
            <Card.Body className="p-0">
              {recentSales && recentSales.length > 0 ? (
                <div className="table-responsive">
                  <Table className="table-modern mb-0">
                    <thead>
                      <tr>
                        <th className="border-0 ps-4">Venta</th>
                        <th className="border-0">Cliente</th>
                        <th className="border-0">Total</th>
                        <th className="border-0 pe-4">Fecha</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentSales.slice(0, 5).map((sale, index) => (
                        <tr key={sale.id} className={index % 2 === 0 ? 'table-row-even' : ''}>
                          <td className="ps-4 py-3">
                            <div className="sale-info">
                              <div className="fw-medium text-dark">Venta #{sale.id.slice(-6)}</div>
                              <small className="text-muted">ID: {sale.id.slice(-8)}</small>
                            </div>
                          </td>
                          <td className="py-3">
                            <div className="customer-info">
                              <span className="fw-medium">
                                {getCustomerName(sale.customer)}
                              </span>
                            </div>
                          </td>
                          <td className="py-3">
                            <span className="fw-bold text-success fs-6">
                              {formatCurrency(sale.total)}
                            </span>
                          </td>
                          <td className="pe-4 py-3">
                            <div className="date-info">
                              <div className="fw-medium text-dark">
                                {format(new Date(sale.createdAt), 'dd/MM')}
                              </div>
                              <small className="text-muted">
                                {format(new Date(sale.createdAt), 'HH:mm')}
                              </small>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              ) : (
                <div className="empty-state text-center py-5">
                  <ShoppingCart className="text-muted mb-3" size={48} />
                  <h6 className="text-muted mb-2">Sin ventas recientes</h6>
                  <p className="text-muted mb-0">
                    Las nuevas ventas aparecerán aquí
                  </p>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;
