import React, { useState, useEffect } from 'react';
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
  Activity
} from 'lucide-react';
import apiService from '../services/api';
import { format } from 'date-fns';
import { formatPrice } from '../utils/currency';
import MembershipPromotion from '../components/MembershipPromotion';
import useMembershipStatus from '../hooks/useMembershipStatus';
import LimitsWidget from '../components/LimitsWidget';
import MembershipAnalytics from '../components/MembershipAnalytics';
import ConversionReports from '../components/ConversionReports';

interface DashboardStats {
  totalProducts: number;
  lowStockProducts: number;
  totalCustomers: number;
  totalSuppliers: number;
  dailySales: number;
  monthlySales: number;
  inventoryValue: number;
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
  const membershipStatus = useMembershipStatus();

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setIsLoading(true);
      
      // Cargar estadísticas básicas
      const [
        productsResponse,
        lowStockResponse,
        customersResponse,
        suppliersResponse,
        salesResponse,
        inventoryValueResponse
      ] = await Promise.all([
        apiService.getProducts({ limit: 1 }),
        apiService.getLowStockProducts(),
        apiService.getCustomers({ limit: 1 }),
        apiService.getSuppliers({ limit: 1 }),
        apiService.getSales({ limit: 10 }),
        apiService.getInventoryValue()
      ]);

      console.log('📊 Datos del dashboard:');
      console.log('Productos:', productsResponse);
      console.log('Clientes:', customersResponse);
      console.log('Proveedores:', suppliersResponse);
      console.log('Ventas:', salesResponse);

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
        inventoryValue: inventoryValueResponse.totalValue || 0
      });

      setLowStockProducts(lowStockResponse.slice(0, 5));
      setRecentSales((salesResponse.items || []) as RecentSale[]);
    } catch (err) {
      console.error('Error loading dashboard data:', err);
      setError('Error al cargar los datos del dashboard');
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (value: number) => {
    return formatPrice(value);
  };

  const getCustomerName = (customer?: { firstName?: string; lastName?: string; businessName?: string }) => {
    if (!customer) return 'Cliente general';
    return customer.businessName || `${customer.firstName || ''} ${customer.lastName || ''}`.trim();
  };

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
            <p>Resumen general del sistema de ferretería</p>
          </Col>
          <Col xs="auto">
            <Activity size={48} />
          </Col>
        </Row>
      </div>

      {/* Promoción de Membresías */}
      {membershipStatus.shouldShowPromotion && (
        <MembershipPromotion
          currentMembership={membershipStatus.currentMembership || undefined}
          onUpgrade={(planId) => {
            console.log('Upgrading to plan:', planId);
            // Aquí se implementaría la lógica de upgrade
          }}
        />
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
                  <h6 className="stat-label text-muted mb-2">Total Productos</h6>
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
                  <h6 className="stat-label text-muted mb-2">Ventas Hoy</h6>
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
                  <h6 className="stat-label text-muted mb-2">Total Clientes</h6>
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
                  <h6 className="stat-label text-muted mb-2">Valor Inventario</h6>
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

      {/* Métricas secundarias */}
      <Row className="mb-5">
        <Col lg={4} className="mb-4">
          <Card className="metric-card border-0 shadow-sm h-100">
            <Card.Body className="p-4">
              <div className="d-flex align-items-center mb-3">
                <div className="metric-icon bg-success bg-opacity-10 p-3 rounded-3 me-3">
                  <TrendingUp className="text-success" size={24} />
                </div>
                <div>
                  <h6 className="text-muted mb-1">Ventas del Mes</h6>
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
                  <h6 className="text-muted mb-1">Total Proveedores</h6>
                  <h4 className="text-info mb-0 fw-bold">
                    {(stats.totalSuppliers || 0).toLocaleString()}
                  </h4>
                </div>
              </div>
              <div className="d-flex align-items-center">
                <ShoppingCart className="text-muted me-2" size={16} />
                <small className="text-muted">Activos y disponibles</small>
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
      </Row>

      {/* Widget de Límites de Membresía */}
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

      {/* Analíticas de Membresía */}
      <Row className="mb-4">
        <Col lg={12}>
          <MembershipAnalytics />
        </Col>
      </Row>

      {/* Reportes de Conversión */}
      <Row className="mb-4">
        <Col lg={12}>
          <ConversionReports />
        </Col>
      </Row>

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
                    <h5 className="mb-1 fw-bold">Productos con Stock Bajo</h5>
                    <small className="text-muted">Requieren reposición urgente</small>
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
                    <h5 className="mb-1 fw-bold">Ventas Recientes</h5>
                    <small className="text-muted">Últimas transacciones realizadas</small>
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
