import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Badge, ProgressBar, Button } from 'react-bootstrap';
import { BarChart3, TrendingUp, Users, Package, Crown, Target, Download } from 'lucide-react';
import { motion } from 'framer-motion';
import InfoTooltip from './InfoTooltip';

interface MembershipMetrics {
  totalUsers: number;
  activeUsers: number;
  upgradeRate: number;
  retentionRate: number;
  revenueGrowth: number;
  limitUsageStats: {
    products: { used: number; limit: number | null; percentage: number };
    users: { used: number; limit: number | null; percentage: number };
  };
  conversionFunnel: {
    visitors: number;
    signups: number;
    trialUsers: number;
    paidUsers: number;
  };
  popularPlans: Array<{
    name: string;
    users: number;
    revenue: number;
    percentage: number;
  }>;
}

interface MembershipAnalyticsProps {
  showTitle?: boolean;
}

export const MembershipAnalytics: React.FC<MembershipAnalyticsProps> = ({
  showTitle = true
}) => {
  const [metrics, setMetrics] = useState<MembershipMetrics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [dateRange, setDateRange] = useState('30d');

  useEffect(() => {
    // Simular carga de datos de analíticas
    const loadAnalytics = async () => {
      setIsLoading(true);
      
      // Simular delay de API
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Datos simulados
      const mockMetrics: MembershipMetrics = {
        totalUsers: 1247,
        activeUsers: 892,
        upgradeRate: 12.5,
        retentionRate: 87.3,
        revenueGrowth: 23.8,
        limitUsageStats: {
          products: { used: 45, limit: 100, percentage: 45 },
          users: { used: 8, limit: 15, percentage: 53.3 }
        },
        conversionFunnel: {
          visitors: 5420,
          signups: 1247,
          trialUsers: 892,
          paidUsers: 234
        },
        popularPlans: [
          { name: 'Básico', users: 650, revenue: 6500, percentage: 52.1 },
          { name: 'Profesional', users: 420, revenue: 16800, percentage: 33.7 },
          { name: 'Enterprise', users: 177, revenue: 26550, percentage: 14.2 }
        ]
      };
      
      setMetrics(mockMetrics);
      setIsLoading(false);
    };

    loadAnalytics();
  }, [dateRange]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  const getProgressVariant = (percentage: number) => {
    if (percentage >= 80) return 'success';
    if (percentage >= 60) return 'warning';
    return 'danger';
  };

  if (isLoading) {
    return (
      <Card className="border-0 shadow-sm">
        <Card.Body className="text-center py-5">
          <div className="loading-overlay">
            <BarChart3 size={48} className="text-muted mb-3" />
            <p className="text-muted">Cargando analíticas...</p>
          </div>
        </Card.Body>
      </Card>
    );
  }

  if (!metrics) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Card className="border-0 shadow-sm card-animated">
        {showTitle && (
          <Card.Header className="bg-gradient-primary text-white border-0">
            <div className="d-flex align-items-center justify-content-between">
              <h5 className="mb-0 d-flex align-items-center">
                <BarChart3 size={20} className="me-2" />
                Analíticas de Membresía
                <InfoTooltip 
                  content="Métricas clave sobre el rendimiento del sistema de membresías"
                  placement="right"
                  className="ms-2"
                  iconSize={14}
                />
              </h5>
              <div className="d-flex gap-2">
                <select 
                  className="form-select form-select-sm"
                  value={dateRange}
                  onChange={(e) => setDateRange(e.target.value)}
                >
                  <option value="7d">7 días</option>
                  <option value="30d">30 días</option>
                  <option value="90d">90 días</option>
                  <option value="1y">1 año</option>
                </select>
                <Button variant="light" size="sm" className="btn-animated">
                  <Download size={14} className="me-1" />
                  Exportar
                </Button>
              </div>
            </div>
          </Card.Header>
        )}
        
        <Card.Body>
          {/* KPIs principales */}
          <Row className="mb-4">
            <Col md={3} className="mb-3">
              <div className="text-center p-3 bg-light rounded">
                <Users size={24} className="text-primary mb-2" />
                <h4 className="mb-1">{metrics.totalUsers.toLocaleString()}</h4>
                <small className="text-muted">Usuarios Totales</small>
                <div className="mt-2">
                  <Badge bg="success" className="badge-pulse">
                    +{formatPercentage(8.2)} este mes
                  </Badge>
                </div>
              </div>
            </Col>
            
            <Col md={3} className="mb-3">
              <div className="text-center p-3 bg-light rounded">
                <Target size={24} className="text-success mb-2" />
                <h4 className="mb-1">{formatPercentage(metrics.upgradeRate)}</h4>
                <small className="text-muted">Tasa de Conversión</small>
                <div className="mt-2">
                  <Badge bg="success" className="badge-pulse">
                    +{formatPercentage(2.1)}
                  </Badge>
                </div>
              </div>
            </Col>
            
            <Col md={3} className="mb-3">
              <div className="text-center p-3 bg-light rounded">
                <Crown size={24} className="text-warning mb-2" />
                <h4 className="mb-1">{formatPercentage(metrics.retentionRate)}</h4>
                <small className="text-muted">Retención</small>
                <div className="mt-2">
                  <Badge bg="warning">
                    Meta: 90%
                  </Badge>
                </div>
              </div>
            </Col>
            
            <Col md={3} className="mb-3">
              <div className="text-center p-3 bg-light rounded">
                <TrendingUp size={24} className="text-info mb-2" />
                <h4 className="mb-1">{formatPercentage(metrics.revenueGrowth)}</h4>
                <small className="text-muted">Crecimiento</small>
                <div className="mt-2">
                  <Badge bg="info">
                    Mensual
                  </Badge>
                </div>
              </div>
            </Col>
          </Row>

          {/* Embudo de conversión */}
          <Row className="mb-4">
            <Col md={6}>
              <h6 className="fw-bold mb-3 d-flex align-items-center">
                <Target size={16} className="me-2 text-primary" />
                Embudo de Conversión
              </h6>
              <div className="conversion-funnel">
                {Object.entries(metrics.conversionFunnel).map(([stage, value], index) => {
                  const labels = {
                    visitors: 'Visitantes',
                    signups: 'Registros',
                    trialUsers: 'Usuarios Trial',
                    paidUsers: 'Usuarios de Pago'
                  };
                  
                  const percentage = index === 0 ? 100 : (value / metrics.conversionFunnel.visitors) * 100;
                  
                  return (
                    <div key={stage} className="mb-3">
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span className="fw-semibold">{labels[stage as keyof typeof labels]}</span>
                        <span className="text-primary fw-bold">{value.toLocaleString()}</span>
                      </div>
                      <ProgressBar
                        now={percentage}
                        variant={getProgressVariant(percentage)}
                        className="animated-progress"
                        style={{ height: '8px' }}
                      />
                      <small className="text-muted">{formatPercentage(percentage)} del total</small>
                    </div>
                  );
                })}
              </div>
            </Col>
            
            <Col md={6}>
              <h6 className="fw-bold mb-3 d-flex align-items-center">
                <Package size={16} className="me-2 text-primary" />
                Planes Populares
              </h6>
              <div className="plans-breakdown">
                {metrics.popularPlans.map((plan, index) => (
                  <div key={plan.name} className="mb-3 p-3 bg-light rounded">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <h6 className="mb-0">{plan.name}</h6>
                      <Badge bg={index === 0 ? 'primary' : index === 1 ? 'success' : 'info'}>
                        {formatPercentage(plan.percentage)}
                      </Badge>
                    </div>
                    <div className="row">
                      <div className="col-6">
                        <small className="text-muted">Usuarios</small>
                        <div className="fw-bold">{plan.users.toLocaleString()}</div>
                      </div>
                      <div className="col-6">
                        <small className="text-muted">Revenue</small>
                        <div className="fw-bold text-success">{formatCurrency(plan.revenue)}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Col>
          </Row>

          {/* Uso de límites actuales */}
          <div className="border-top pt-3">
            <h6 className="fw-bold mb-3 d-flex align-items-center">
              <BarChart3 size={16} className="me-2 text-primary" />
              Uso de Límites Actual
              <InfoTooltip 
                content="Análisis del uso de límites en el plan actual para identificar necesidades de upgrade"
                placement="top"
                className="ms-2"
              />
            </h6>
            <Row>
              <Col md={6}>
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span>Productos</span>
                  <span className="fw-bold">
                    {metrics.limitUsageStats.products.used}/
                    {metrics.limitUsageStats.products.limit || '∞'}
                  </span>
                </div>
                <ProgressBar
                  now={metrics.limitUsageStats.products.percentage}
                  variant={getProgressVariant(100 - metrics.limitUsageStats.products.percentage)}
                  className="animated-progress mb-3"
                  style={{ height: '8px' }}
                />
              </Col>
              <Col md={6}>
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span>Usuarios</span>
                  <span className="fw-bold">
                    {metrics.limitUsageStats.users.used}/
                    {metrics.limitUsageStats.users.limit || '∞'}
                  </span>
                </div>
                <ProgressBar
                  now={metrics.limitUsageStats.users.percentage}
                  variant={getProgressVariant(100 - metrics.limitUsageStats.users.percentage)}
                  className="animated-progress mb-3"
                  style={{ height: '8px' }}
                />
              </Col>
            </Row>
          </div>
        </Card.Body>
      </Card>
    </motion.div>
  );
};

export default MembershipAnalytics;