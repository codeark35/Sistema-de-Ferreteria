import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Tabs, Tab, Badge, Button, Spinner, Alert, Modal, Form, InputGroup } from 'react-bootstrap';
import { Crown, BarChart3, Settings, Users, DollarSign, TrendingUp, Plus, Edit, Edit3, Trash2, Save, X, Star, Check } from 'lucide-react';
import { toast } from 'react-hot-toast';
import MembershipManagement from '../components/MembershipManagement';
import membershipService from '../services/membershipService';
import type { 
  MembershipPlan, 
  AnalyticsData,
  CreatePlanData 
} from '../types/membership';

// Componente para el dashboard de membresías con datos reales
const MembershipDashboard: React.FC = () => {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      const data = await membershipService.getAnalytics();
      setAnalytics(data);
      setError(null);
    } catch (err) {
      console.error('Error loading analytics:', err);
      setError('Error al cargar las estadísticas');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Card className="border-0 shadow-sm mb-4">
        <Card.Body className="text-center py-5">
          <Spinner animation="border" variant="primary" />
          <div className="mt-2">Cargando estadísticas...</div>
        </Card.Body>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="border-0 shadow-sm mb-4">
        <Card.Body>
          <Alert variant="danger">
            <Alert.Heading>Error</Alert.Heading>
            {error}
            <hr />
            <Button variant="outline-danger" onClick={loadAnalytics}>
              <TrendingUp size={16} className="me-1" />
              Intentar nuevamente
            </Button>
          </Alert>
        </Card.Body>
      </Card>
    );
  }

  const totalMemberships = analytics?.overview?.totalMemberships || 0;
  const activeMemberships = analytics?.overview?.activeMemberships || 0;
  const expiredMemberships = analytics?.overview?.expiredMemberships || 0;
  const totalRevenue = analytics?.overview?.totalRevenue || 0;
  const retentionRate = analytics?.overview?.retentionRate || 0;

  return (
    <div className="mb-4">
      {/* Estadísticas principales */}
      <Row className="mb-4">
        <Col xl={2} lg={4} md={6} className="mb-3">
          <Card className="stat-card h-100 border-0 shadow-sm" style={{ background: 'linear-gradient(135deg, #2563eb 0%, #1e40af 100%)' }}>
            <Card.Body className="p-4 text-white">
              <div className="d-flex align-items-center justify-content-between">
                <div>
                  <div className="stat-icon-container mb-2">
                    <Crown size={24} />
                  </div>
                  <h6 className="mb-2 text-white">Total Membresías</h6>
                  <h3 className="mb-0 fw-bold text-white">{totalMemberships}</h3>
                </div>
                <div className="text-end">
                  <Badge bg="light" text="primary" className="px-2 py-1">
                    Total
                  </Badge>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col xl={2} lg={4} md={6} className="mb-3">
          <Card className="stat-card h-100 border-0 shadow-sm" style={{ background: 'linear-gradient(135deg, #059669 0%, #047857 100%)' }}>
            <Card.Body className="p-4 text-white">
              <div className="d-flex align-items-center justify-content-between">
                <div>
                  <div className="stat-icon-container mb-2">
                    <Users size={24} />
                  </div>
                  <h6 className="mb-2 text-white">Activas</h6>
                  <h3 className="mb-0 fw-bold text-white">{activeMemberships}</h3>
                  <small className="text-white">
                    {totalMemberships > 0 ? Math.round((activeMemberships / totalMemberships) * 100) : 0}% del total
                  </small>
                </div>
                <div className="text-end">
                  <Badge bg="light" text="success" className="px-2 py-1">
                    Activo
                  </Badge>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col xl={2} lg={4} md={6} className="mb-3">
          <Card className="stat-card h-100 border-0 shadow-sm" style={{ background: 'linear-gradient(135deg, #0891b2 0%, #0e7490 100%)' }}>
            <Card.Body className="p-4 text-white">
              <div className="d-flex align-items-center justify-content-between">
                <div>
                  <div className="stat-icon-container mb-2">
                    <DollarSign size={24} />
                  </div>
                  <h6 className="mb-2 text-white">Ingresos</h6>
                  <h3 className="mb-0 fw-bold text-white">${totalRevenue.toFixed(2)}</h3>
                  <small className="text-white">Este período</small>
                </div>
                <div className="text-end">
                  <Badge bg="light" text="info" className="px-2 py-1">
                    USD
                  </Badge>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col xl={2} lg={4} md={6} className="mb-3">
          <Card className="stat-card h-100 border-0 shadow-sm" style={{ background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)' }}>
            <Card.Body className="p-4 text-white">
              <div className="d-flex align-items-center justify-content-between">
                <div>
                  <div className="stat-icon-container mb-2">
                    <TrendingUp size={24} />
                  </div>
                  <h6 className="mb-2 text-white">Expiradas</h6>
                  <h3 className="mb-0 fw-bold text-white">{expiredMemberships}</h3>
                  <small className="text-white">Requieren atención</small>
                </div>
                <div className="text-end">
                  <Badge bg="light" text="danger" className="px-2 py-1">
                    Exp.
                  </Badge>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col xl={2} lg={4} md={6} className="mb-3">
          <Card className="stat-card h-100 border-0 shadow-sm" style={{ background: 'linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)' }}>
            <Card.Body className="p-4 text-white">
              <div className="d-flex align-items-center justify-content-between">
                <div>
                  <div className="stat-icon-container mb-2">
                    <BarChart3 size={24} />
                  </div>
                  <h6 className="mb-2 text-white">Retención</h6>
                  <h3 className="mb-0 fw-bold text-white">{retentionRate.toFixed(1)}%</h3>
                  <small className="text-white">Tasa de renovación</small>
                </div>
                <div className="text-end">
                  <Badge bg="light" text="dark" className="px-2 py-1">
                    Rate
                  </Badge>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col xl={2} lg={4} md={6} className="mb-3">
          <Card className="stat-card h-100 border-0 shadow-sm" style={{ background: 'linear-gradient(135deg, #ea580c 0%, #c2410c 100%)' }}>
            <Card.Body className="p-4 text-white">
              <div className="d-flex align-items-center justify-content-between">
                <div>
                  <div className="stat-icon-container mb-2">
                    <Settings size={24} />
                  </div>
                  <h6 className="mb-2 text-white">Promedio Mes</h6>
                  <h3 className="mb-0 fw-bold text-white">
                    ${totalMemberships > 0 ? (totalRevenue / totalMemberships).toFixed(2) : '0.00'}
                  </h3>
                  <small className="text-white">Por membresía</small>
                </div>
                <div className="text-end">
                  <Badge bg="light" text="dark" className="px-2 py-1">
                    Avg
                  </Badge>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Gráfico de tendencias y acciones rápidas */}
      <Row>
        <Col lg={8} className="mb-4">
          <Card className="border-0 shadow-sm h-100">
            <Card.Header className="bg-white border-0 p-4">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="mb-1 fw-bold">Resumen de Membresías</h6>
                  <p className="text-muted mb-0 small">Estado actual del sistema</p>
                </div>
                <Button variant="outline-primary" size="sm" onClick={loadAnalytics}>
                  <TrendingUp size={14} className="me-1" />
                  Actualizar
                </Button>
              </div>
            </Card.Header>
            <Card.Body className="p-4">
              {/* Indicadores de estado */}
              <Row className="text-center">
                <Col md={3} className="mb-3">
                  <div className="p-3 bg-primary bg-opacity-10 rounded">
                    <Crown size={32} className="text-primary mb-2" />
                    <div className="fw-bold text-primary">{totalMemberships}</div>
                    <small className="text-muted">Total</small>
                  </div>
                </Col>
                <Col md={3} className="mb-3">
                  <div className="p-3 bg-success bg-opacity-10 rounded">
                    <Check size={32} className="text-success mb-2" />
                    <div className="fw-bold text-success">{activeMemberships}</div>
                    <small className="text-muted">Activas</small>
                  </div>
                </Col>
                <Col md={3} className="mb-3">
                  <div className="p-3 bg-warning bg-opacity-10 rounded">
                    <Users size={32} className="text-warning mb-2" />
                    <div className="fw-bold text-warning">{totalMemberships - activeMemberships - expiredMemberships}</div>
                    <small className="text-muted">Pausadas</small>
                  </div>
                </Col>
                <Col md={3} className="mb-3">
                  <div className="p-3 bg-danger bg-opacity-10 rounded">
                    <X size={32} className="text-danger mb-2" />
                    <div className="fw-bold text-danger">{expiredMemberships}</div>
                    <small className="text-muted">Expiradas</small>
                  </div>
                </Col>
              </Row>

              {/* Barra de progreso del estado */}
              <div className="mt-4">
                <h6 className="mb-3">Distribución de Estados</h6>
                <div className="progress mb-2" style={{ height: '12px' }}>
                  {totalMemberships > 0 && (
                    <>
                      <div 
                        className="progress-bar bg-success" 
                        style={{ width: `${(activeMemberships / totalMemberships) * 100}%` }}
                        title={`Activas: ${activeMemberships}`}
                      ></div>
                      <div 
                        className="progress-bar bg-warning" 
                        style={{ width: `${((totalMemberships - activeMemberships - expiredMemberships) / totalMemberships) * 100}%` }}
                        title={`Pausadas: ${totalMemberships - activeMemberships - expiredMemberships}`}
                      ></div>
                      <div 
                        className="progress-bar bg-danger" 
                        style={{ width: `${(expiredMemberships / totalMemberships) * 100}%` }}
                        title={`Expiradas: ${expiredMemberships}`}
                      ></div>
                    </>
                  )}
                </div>
                <div className="d-flex justify-content-between small text-muted">
                  <span>0%</span>
                  <span>50%</span>
                  <span>100%</span>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={4} className="mb-4">
          <Card className="border-0 shadow-sm h-100">
            <Card.Header className="bg-white border-0 p-4">
              <h6 className="mb-1 fw-bold">Acciones Rápidas</h6>
              <p className="text-muted mb-0 small">Gestión administrativa</p>
            </Card.Header>
            <Card.Body className="p-4">
              <div className="d-grid gap-3">
                <Button variant="primary" className="membership-quick-action text-start d-flex align-items-center">
                  <Plus size={20} className="me-3" />
                  <div>
                    <div className="fw-bold">Crear Plan</div>
                    <small className="text-light opacity-75">Nuevo plan de membresía</small>
                  </div>
                </Button>

                <Button variant="success" className="membership-quick-action text-start d-flex align-items-center">
                  <Crown size={20} className="me-3" />
                  <div>
                    <div className="fw-bold">Asignar Membresía</div>
                    <small className="text-light opacity-75">A usuario existente</small>
                  </div>
                </Button>

                <Button variant="info" className="membership-quick-action text-start d-flex align-items-center">
                  <BarChart3 size={20} className="me-3" />
                  <div>
                    <div className="fw-bold">Ver Analytics</div>
                    <small className="text-light opacity-75">Reportes detallados</small>
                  </div>
                </Button>

                <Button variant="warning" className="membership-quick-action text-start d-flex align-items-center">
                  <Users size={20} className="me-3" />
                  <div>
                    <div className="fw-bold">Gestionar Usuarios</div>
                    <small className="text-dark opacity-75">Membresías activas</small>
                  </div>
                </Button>
              </div>

              {expiredMemberships > 0 && (
                <div className="mt-4 p-3 bg-danger bg-opacity-10 rounded">
                  <div className="d-flex align-items-center text-danger">
                    <TrendingUp size={20} className="me-2" />
                    <div>
                      <div className="fw-bold">{expiredMemberships} Membresías Expiradas</div>
                      <small>Requieren renovación</small>
                    </div>
                  </div>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

// Componente para gestión de planes con datos reales
const MembershipPlans: React.FC = () => {
  const [plans, setPlans] = useState<MembershipPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [editingPlan, setEditingPlan] = useState<MembershipPlan | null>(null);
  const [planFormData, setPlanFormData] = useState<CreatePlanData>({
    name: '',
    description: '',
    type: 'BASIC',
    price: 0,
    billingPeriod: 'MONTHLY',
    durationDays: 30,
    maxUsers: 1,
    maxProducts: 100,
    hasAdvancedReports: false,
    hasPrioritySupport: false,
    hasApiAccess: false,
    hasMultiStore: false,
    isActive: true,
    isFeatured: false,
  });
  const [savingPlan, setSavingPlan] = useState(false);

  useEffect(() => {
    loadPlans();
  }, []);

  const loadPlans = async () => {
    try {
      setLoading(true);
      const data = await membershipService.getPlans();
      setPlans(data);
      setError(null);
    } catch (err) {
      console.error('Error loading plans:', err);
      setError('Error al cargar los planes');
    } finally {
      setLoading(false);
    }
  };

  const handleTogglePlanStatus = async (planId: number, currentStatus: boolean) => {
    try {
      await membershipService.togglePlanStatus(planId, !currentStatus);
      await loadPlans(); // Recargar datos
      toast.success(`Plan ${!currentStatus ? 'activado' : 'desactivado'} correctamente`);
    } catch (err) {
      console.error('Error toggling plan status:', err);
      toast.error('Error al cambiar estado del plan');
    }
  };

  const handleEditPlan = (plan: MembershipPlan) => {
    setEditingPlan(plan);
    
    // Mapear el billingPeriod para asegurar compatibilidad
    let mappedBillingPeriod = plan.billingPeriod;
    if (typeof mappedBillingPeriod === 'string') {
      const periodMap: { [key: string]: string } = {
        'MENSUAL': 'MONTHLY',
        'TRIMESTRAL': 'QUARTERLY', 
        'ANUAL': 'YEARLY',
        'yearly': 'YEARLY',
        'monthly': 'MONTHLY',
        'quarterly': 'QUARTERLY',
        'lifetime': 'LIFETIME',
        'YEARLY': 'YEARLY',
        'MONTHLY': 'MONTHLY',
        'QUARTERLY': 'QUARTERLY',
        'LIFETIME': 'LIFETIME'
      };
      
      mappedBillingPeriod = (periodMap[mappedBillingPeriod] || 'MONTHLY') as 'MONTHLY' | 'QUARTERLY' | 'YEARLY' | 'LIFETIME';
    } else {
      mappedBillingPeriod = 'MONTHLY';
    }

    console.log('Editing plan - Original billingPeriod:', plan.billingPeriod, 'Mapped:', mappedBillingPeriod);
    
    setPlanFormData({
      name: plan.name,
      description: plan.description || '',
      type: plan.type,
      price: typeof plan.price === 'number' ? plan.price : 0,
      billingPeriod: mappedBillingPeriod,
      durationDays: plan.durationDays,
      maxUsers: plan.maxUsers,
      maxProducts: plan.maxProducts,
      hasAdvancedReports: plan.hasAdvancedReports,
      hasPrioritySupport: plan.hasPrioritySupport,
      hasApiAccess: plan.hasApiAccess,
      hasMultiStore: plan.hasMultiStore,
      isActive: plan.isActive,
      isFeatured: plan.isFeatured,
      color: plan.color,
    });
    setShowPlanModal(true);
  };

  const handleNewPlan = () => {
    setEditingPlan(null);
    setPlanFormData({
      name: '',
      description: '',
      type: 'BASIC',
      price: 0,
      billingPeriod: 'MONTHLY',
      durationDays: 30,
      maxUsers: 1,
      maxProducts: 100,
      hasAdvancedReports: false,
      hasPrioritySupport: false,
      hasApiAccess: false,
      hasMultiStore: false,
      isActive: true,
      isFeatured: false,
    });
    setShowPlanModal(true);
  };

  const handleSavePlan = async () => {
    try {
      setSavingPlan(true);
      
      console.log('Raw planFormData before processing:', planFormData);
      
      // Validar que billingPeriod tenga un valor válido
      const validBillingPeriods = ['MONTHLY', 'QUARTERLY', 'YEARLY', 'LIFETIME'];
      if (!validBillingPeriods.includes(planFormData.billingPeriod)) {
        toast.error(`Período de facturación inválido: ${planFormData.billingPeriod}. Debe ser uno de: ${validBillingPeriods.join(', ')}`);
        return;
      }

      // Validar que el precio sea un número válido
      console.log('Price validation - original value:', planFormData.price, 'type:', typeof planFormData.price);
      const price = typeof planFormData.price === 'number' ? planFormData.price : parseFloat(String(planFormData.price));
      console.log('Price validation - parsed value:', price, 'isNaN:', isNaN(price), 'less than 0:', price < 0);
      
      if (isNaN(price) || price < 0) {
        toast.error(`Precio inválido: ${planFormData.price}. Debe ser un número mayor o igual a 0.`);
        return;
      }

      // Crear el objeto con los valores limpios
      const cleanFormData = {
        ...planFormData,
        price: price
      };

      console.log('Saving plan with clean data:', cleanFormData);
      console.log('Clean data stringified:', JSON.stringify(cleanFormData));

      if (editingPlan) {
        await membershipService.updatePlan(editingPlan.id, cleanFormData);
        toast.success('Plan actualizado correctamente');
      } else {
        await membershipService.createPlan(cleanFormData);
        toast.success('Plan creado correctamente');
      }
      await loadPlans();
      setShowPlanModal(false);
    } catch (err) {
      console.error('Error saving plan:', err);
      const errorMessage = err instanceof Error ? err.message : 'Error desconocido';
      toast.error('Error al guardar el plan: ' + errorMessage);
    } finally {
      setSavingPlan(false);
    }
  };

  const handleDeletePlan = async (planId: number) => {
    if (confirm('¿Estás seguro de que deseas eliminar este plan? Esta acción no se puede deshacer.')) {
      try {
        await membershipService.deletePlan(planId);
        toast.success('Plan eliminado correctamente');
        await loadPlans();
      } catch (err) {
        console.error('Error deleting plan:', err);
        toast.error('Error al eliminar el plan');
      }
    }
  };

  const getPlanTypeColor = (type: string) => {
    switch (type.toLowerCase()) {
      case 'basic': return 'info';
      case 'premium': return 'warning';
      case 'enterprise': return 'primary';
      case 'custom': return 'success';
      case 'demo': return 'secondary';
      default: return 'secondary';
    }
  };

  const getPlanTypeIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'basic': return <Users size={20} />;
      case 'premium': return <Crown size={20} />;
      case 'enterprise': return <Settings size={20} />;
      case 'custom': return <Edit3 size={20} />;
      case 'demo': return <Star size={20} />;
      default: return <Users size={20} />;
    }
  };

  if (loading) {
    return (
      <Card className="border-0 shadow-sm">
        <Card.Body className="text-center py-5">
          <Spinner animation="border" variant="primary" />
          <div className="mt-2">Cargando planes...</div>
        </Card.Body>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="border-0 shadow-sm">
        <Card.Body>
          <Alert variant="danger">
            <Alert.Heading>Error</Alert.Heading>
            {error}
            <hr />
            <Button variant="outline-danger" onClick={loadPlans}>
              Intentar nuevamente
            </Button>
          </Alert>
        </Card.Body>
      </Card>
    );
  }

  return (
    <>
      <Card className="border-0 shadow-sm">
        <Card.Header className="bg-white border-0 p-4 d-flex justify-content-between align-items-center">
          <div>
            <h5 className="mb-1 fw-bold">Gestión de Planes de Membresía</h5>
            <p className="text-muted mb-0 small">Administra los planes disponibles para tus usuarios</p>
          </div>
          <Button variant="primary" size="sm" onClick={handleNewPlan}>
            <Plus size={16} className="me-1" />
            Nuevo Plan
          </Button>
        </Card.Header>
        <Card.Body className="p-4">
          {plans.length === 0 ? (
            <Alert variant="info" className="text-center py-5">
              <Users size={48} className="mb-3 text-muted" />
              <h6>No hay planes configurados</h6>
              <p className="text-muted mb-3">Crea el primer plan de membresía para comenzar</p>
              <Button variant="primary" onClick={handleNewPlan}>
                <Plus size={16} className="me-1" />
                Crear Primer Plan
              </Button>
            </Alert>
          ) : (
            <Row>
              {plans.map((plan) => (
                <Col xl={3} lg={4} md={6} key={plan.id} className="mb-4">
                  <Card 
                    className={`membership-plan-card h-100 border-2 position-relative ${
                      plan.isActive ? 'border-primary' : 'border-secondary'
                    } ${plan.isFeatured ? 'shadow-lg' : 'shadow-sm'}`}
                  >
                    {plan.isFeatured && (
                      <div className="membership-featured-badge position-absolute top-0 end-0 m-2">
                        <Badge bg="warning" className="d-flex align-items-center">
                          <Star size={12} className="me-1" />
                          Destacado
                        </Badge>
                      </div>
                    )}
                    
                    <Card.Body className="text-center p-4">
                      <div className="mb-3">
                        <Badge 
                          bg={getPlanTypeColor(plan.type)} 
                          className="mb-3 px-3 py-2 d-flex align-items-center justify-content-center mx-auto"
                          style={{ width: 'fit-content' }}
                        >
                          {getPlanTypeIcon(plan.type)}
                          <span className="ms-2">{plan.type?.toUpperCase()}</span>
                        </Badge>
                      </div>
                      
                      <h5 className="fw-bold mb-2">{plan.name}</h5>
                      <p className="text-muted small mb-3" style={{ minHeight: '40px' }}>
                        {plan.description}
                      </p>
                      
                      <div className="mb-4">
                        <div className="display-6 fw-bold text-primary mb-1">
                          ${plan.price}
                        </div>
                        <div className="text-muted small">
                          por {plan.billingPeriod === 'MONTHLY' ? 'mes' : 
                               plan.billingPeriod === 'QUARTERLY' ? 'trimestre' :
                               plan.billingPeriod === 'YEARLY' ? 'año' :
                               plan.billingPeriod === 'LIFETIME' ? 'vida' : 'período'}
                        </div>
                      </div>
                      
                      <div className="mb-4 text-start">
                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <span className="small text-muted">Duración</span>
                          <Badge bg="light" text="dark">{plan.durationDays} días</Badge>
                        </div>
                        
                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <span className="small text-muted">Usuarios máx.</span>
                          <Badge bg="light" text="dark">
                            {plan.maxUsers || '∞'}
                          </Badge>
                        </div>
                        
                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <span className="small text-muted">Productos máx.</span>
                          <Badge bg="light" text="dark">
                            {plan.maxProducts || '∞'}
                          </Badge>
                        </div>
                        
                        <div className="d-flex justify-content-between align-items-center mb-3">
                          <span className="small text-muted">Estado</span>
                          <Badge bg={plan.isActive ? 'success' : 'danger'}>
                            {plan.isActive ? 'Activo' : 'Inactivo'}
                          </Badge>
                        </div>

                        {/* Características del plan */}
                        <div className="border-top pt-3">
                          <h6 className="small fw-bold mb-2 text-muted">Características:</h6>
                          {plan.hasAdvancedReports && (
                            <div className="d-flex align-items-center mb-1">
                              <Check size={14} className="text-success me-2" />
                              <span className="small">Reportes avanzados</span>
                            </div>
                          )}
                          {plan.hasPrioritySupport && (
                            <div className="d-flex align-items-center mb-1">
                              <Check size={14} className="text-success me-2" />
                              <span className="small">Soporte prioritario</span>
                            </div>
                          )}
                          {plan.hasApiAccess && (
                            <div className="d-flex align-items-center mb-1">
                              <Check size={14} className="text-success me-2" />
                              <span className="small">Acceso API</span>
                            </div>
                          )}
                          {plan.hasMultiStore && (
                            <div className="d-flex align-items-center mb-1">
                              <Check size={14} className="text-success me-2" />
                              <span className="small">Multi-tienda</span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="d-grid gap-2">
                        <Button 
                          variant={plan.isActive ? "outline-warning" : "outline-success"}
                          size="sm"
                          className="membership-action-button"
                          onClick={() => handleTogglePlanStatus(plan.id, plan.isActive)}
                        >
                          {plan.isActive ? 'Desactivar' : 'Activar'}
                        </Button>
                        
                        <div className="d-flex gap-1">
                          <Button 
                            variant="outline-primary" 
                            size="sm" 
                            className="flex-grow-1 membership-action-button"
                            onClick={() => handleEditPlan(plan)}
                          >
                            <Edit size={14} className="me-1" />
                            Editar
                          </Button>
                          <Button 
                            variant="outline-danger" 
                            size="sm" 
                            className="flex-grow-1 membership-action-button"
                            onClick={() => handleDeletePlan(plan.id)}
                          >
                            <Trash2 size={14} className="me-1" />
                            Eliminar
                          </Button>
                        </div>
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>
          )}
        </Card.Body>
      </Card>

      {/* Modal para crear/editar planes */}
      <Modal show={showPlanModal} onHide={() => setShowPlanModal(false)} size="lg" centered>
        <Modal.Header closeButton className="membership-modal-header">
          <Modal.Title>
            {editingPlan ? 'Editar Plan' : 'Crear Nuevo Plan'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Nombre del Plan <span className="text-danger">*</span></Form.Label>
                  <Form.Control
                    type="text"
                    className="membership-form-control"
                    value={planFormData.name}
                    onChange={(e) => setPlanFormData({...planFormData, name: e.target.value})}
                    placeholder="Ej: Plan Básico"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Tipo de Plan</Form.Label>
                  <Form.Select
                    className="membership-form-control"
                    value={planFormData.type}
                    onChange={(e) => setPlanFormData({...planFormData, type: e.target.value})}
                  >
                    <option value="BASIC">Básico</option>
                    <option value="PREMIUM">Premium</option>
                    <option value="ENTERPRISE">Empresarial</option>
                    <option value="CUSTOM">Personalizado</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Descripción</Form.Label>
              <Form.Control
                as="textarea"
                rows={2}
                value={planFormData.description}
                onChange={(e) => setPlanFormData({...planFormData, description: e.target.value})}
                placeholder="Describe brevemente las características del plan"
              />
            </Form.Group>

            <Row>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Precio <span className="text-danger">*</span></Form.Label>
                  <InputGroup>
                    <InputGroup.Text>$</InputGroup.Text>
                    <Form.Control
                      type="number"
                      min="0"
                      step="0.01"
                      value={planFormData.price}
                      onChange={(e) => {
                        const value = e.target.value;
                        const numValue = value === '' ? 0 : parseFloat(value);
                        const validValue = isNaN(numValue) ? 0 : Math.max(0, numValue);
                        setPlanFormData({...planFormData, price: validValue});
                      }}
                    />
                  </InputGroup>
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Período de Facturación</Form.Label>
                  <Form.Select
                    value={planFormData.billingPeriod}
                    onChange={(e) => setPlanFormData({...planFormData, billingPeriod: e.target.value})}
                  >
                    <option value="MONTHLY">Mensual</option>
                    <option value="QUARTERLY">Trimestral</option>
                    <option value="YEARLY">Anual</option>
                    <option value="LIFETIME">De por vida</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Duración (días)</Form.Label>
                  <Form.Control
                    type="number"
                    min="1"
                    value={planFormData.durationDays}
                    onChange={(e) => setPlanFormData({...planFormData, durationDays: parseInt(e.target.value) || 30})}
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Usuarios Máximos</Form.Label>
                  <Form.Control
                    type="number"
                    min="1"
                    value={planFormData.maxUsers || ''}
                    onChange={(e) => setPlanFormData({...planFormData, maxUsers: parseInt(e.target.value) || undefined})}
                    placeholder="Deja vacío para ilimitado"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Productos Máximos</Form.Label>
                  <Form.Control
                    type="number"
                    min="1"
                    value={planFormData.maxProducts || ''}
                    onChange={(e) => setPlanFormData({...planFormData, maxProducts: parseInt(e.target.value) || undefined})}
                    placeholder="Deja vacío para ilimitado"
                  />
                </Form.Group>
              </Col>
            </Row>

            <div className="mb-3">
              <Form.Label className="fw-bold">Características del Plan</Form.Label>
              <div className="mt-2">
                <Form.Check
                  type="checkbox"
                  label="Reportes Avanzados"
                  checked={planFormData.hasAdvancedReports}
                  onChange={(e) => setPlanFormData({...planFormData, hasAdvancedReports: e.target.checked})}
                  className="mb-2"
                />
                <Form.Check
                  type="checkbox"
                  label="Soporte Prioritario"
                  checked={planFormData.hasPrioritySupport}
                  onChange={(e) => setPlanFormData({...planFormData, hasPrioritySupport: e.target.checked})}
                  className="mb-2"
                />
                <Form.Check
                  type="checkbox"
                  label="Acceso a API"
                  checked={planFormData.hasApiAccess}
                  onChange={(e) => setPlanFormData({...planFormData, hasApiAccess: e.target.checked})}
                  className="mb-2"
                />
                <Form.Check
                  type="checkbox"
                  label="Multi-tienda"
                  checked={planFormData.hasMultiStore}
                  onChange={(e) => setPlanFormData({...planFormData, hasMultiStore: e.target.checked})}
                  className="mb-2"
                />
              </div>
            </div>

            <div className="mb-3">
              <Form.Label className="fw-bold">Configuración</Form.Label>
              <div className="mt-2">
                <Form.Check
                  type="checkbox"
                  label="Plan Activo"
                  checked={planFormData.isActive}
                  onChange={(e) => setPlanFormData({...planFormData, isActive: e.target.checked})}
                  className="mb-2"
                />
                <Form.Check
                  type="checkbox"
                  label="Plan Destacado"
                  checked={planFormData.isFeatured}
                  onChange={(e) => setPlanFormData({...planFormData, isFeatured: e.target.checked})}
                />
              </div>
            </div>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowPlanModal(false)} disabled={savingPlan}>
            <X size={16} className="me-1" />
            Cancelar
          </Button>
          <Button variant="primary" onClick={handleSavePlan} disabled={savingPlan || !planFormData.name}>
            {savingPlan ? (
              <>
                <Spinner animation="border" size="sm" className="me-1" />
                Guardando...
              </>
            ) : (
              <>
                <Save size={16} className="me-1" />
                {editingPlan ? 'Actualizar Plan' : 'Crear Plan'}
              </>
            )}
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

// Componente para analytics mejorado
const MembershipAnalytics: React.FC = () => {
  const [plans, setPlans] = useState<MembershipPlan[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [plansData, analyticsData] = await Promise.all([
        membershipService.getPlans(),
        membershipService.getAnalytics()
      ]);
      setPlans(plansData);
      setAnalytics(analyticsData);
    } catch (err) {
      console.error('Error loading analytics data:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Card className="border-0 shadow-sm">
        <Card.Body className="text-center py-5">
          <Spinner animation="border" variant="primary" />
          <div className="mt-2">Cargando análisis...</div>
        </Card.Body>
      </Card>
    );
  }

  const activePlans = plans.filter(plan => plan.isActive);
  const totalMemberships = analytics?.overview?.totalMemberships || 0;

  return (
    <Card className="border-0 shadow-sm">
      <Card.Header className="bg-white border-0 p-4">
        <div className="d-flex justify-content-between align-items-center">
          <div>
            <h5 className="mb-1 fw-bold">Análisis de Membresías</h5>
            <p className="text-muted mb-0 small">Distribución y métricas detalladas</p>
          </div>
          <Button variant="outline-primary" size="sm" onClick={loadData}>
            <BarChart3 size={14} className="me-1" />
            Actualizar
          </Button>
        </div>
      </Card.Header>
      <Card.Body className="p-4">
        <Row>
          <Col lg={6} className="mb-4">
            <Card className="border-0 h-100" style={{ background: 'linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%)' }}>
              <Card.Body className="p-4 text-white">
                <div className="d-flex align-items-center mb-3">
                  <Crown size={24} className="me-2 text-white" />
                  <h6 className="mb-0 fw-bold text-white">Distribución de Planes</h6>
                </div>
                
                {activePlans.length === 0 ? (
                  <div className="text-center py-4">
                    <Users size={48} className="mb-3 text-white opacity-75" />
                    <p className="mb-0 text-white opacity-75">No hay planes activos</p>
                  </div>
                ) : (
                  <div>
                    {activePlans.map((plan) => {
                      const percentage = totalMemberships > 0 ? (1 / activePlans.length) * 100 : 0; // Distribución uniforme para demo
                      return (
                        <div key={plan.id} className="mb-3">
                          <div className="d-flex justify-content-between align-items-center mb-2">
                            <div className="d-flex align-items-center">
                              <Badge 
                                bg="light" 
                                text="primary" 
                                className="me-2"
                              >
                                {plan.type?.charAt(0).toUpperCase()}
                              </Badge>
                              <span className="text-white">{plan.name}</span>
                            </div>
                            <span className="fw-bold text-white">
                              {Math.floor(percentage * totalMemberships / 100)} usuarios
                            </span>
                          </div>
                          <div className="progress mb-1" style={{ height: '8px', backgroundColor: 'rgba(255,255,255,0.2)' }}>
                            <div 
                              className="progress-bar" 
                              style={{ width: `${percentage}%`, backgroundColor: 'rgba(255,255,255,0.8)' }}
                            ></div>
                          </div>
                          <div className="d-flex justify-content-between small text-white opacity-75">
                            <span>{percentage.toFixed(1)}%</span>
                            <span>${plan.price}/mes</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </Card.Body>
            </Card>
          </Col>

          <Col lg={6} className="mb-4">
            <Card className="border-0 h-100" style={{ background: 'linear-gradient(135deg, #1f2937 0%, #374151 100%)' }}>
              <Card.Body className="p-4 text-white">
                <div className="d-flex align-items-center mb-3">
                  <TrendingUp size={24} className="me-2 text-white" />
                  <h6 className="mb-0 fw-bold text-white">Estado de Membresías</h6>
                </div>
                
                <Row className="text-center">
                  <Col xs={4} className="mb-3">
                    <div className="p-3 rounded" style={{ backgroundColor: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.3)' }}>
                      <Check size={32} className="mb-2" style={{ color: '#10b981' }} />
                      <div className="display-6 fw-bold mb-1 text-white">
                        {analytics?.overview?.activeMemberships || 0}
                      </div>
                      <div className="small" style={{ color: '#10b981' }}>Activas</div>
                    </div>
                  </Col>
                  <Col xs={4} className="mb-3">
                    <div className="p-3 rounded" style={{ backgroundColor: 'rgba(251, 191, 36, 0.15)', border: '1px solid rgba(251, 191, 36, 0.3)' }}>
                      <Users size={32} className="mb-2" style={{ color: '#fbbf24' }} />
                      <div className="display-6 fw-bold mb-1 text-white">
                        {(totalMemberships - (analytics?.overview?.activeMemberships || 0) - (analytics?.overview?.expiredMemberships || 0)) || 0}
                      </div>
                      <div className="small" style={{ color: '#fbbf24' }}>Pausadas</div>
                    </div>
                  </Col>
                  <Col xs={4} className="mb-3">
                    <div className="p-3 rounded" style={{ backgroundColor: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
                      <X size={32} className="mb-2" style={{ color: '#ef4444' }} />
                      <div className="display-6 fw-bold mb-1 text-white">
                        {analytics?.overview?.expiredMemberships || 0}
                      </div>
                      <div className="small" style={{ color: '#ef4444' }}>Expiradas</div>
                    </div>
                  </Col>
                </Row>

                <div className="mt-3">
                  <div className="d-flex justify-content-between mb-2">
                    <span className="small text-white">Tasa de retención</span>
                    <span className="fw-bold text-white">{analytics?.overview?.retentionRate?.toFixed(1) || '0.0'}%</span>
                  </div>
                  <div className="progress" style={{ height: '8px', backgroundColor: 'rgba(255,255,255,0.1)' }}>
                    <div 
                      className="progress-bar" 
                      style={{ 
                        width: `${analytics?.overview?.retentionRate || 0}%`, 
                        backgroundColor: '#10b981',
                        borderRadius: '4px'
                      }}
                    ></div>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Métricas adicionales */}
        <Row>
          <Col lg={4} className="mb-3">
            <Card className="border-0 shadow-sm" style={{ backgroundColor: '#ffffff', border: '1px solid #e9ecef' }}>
              <Card.Body className="text-center p-4">
                <DollarSign size={32} className="text-success mb-3" />
                <h5 className="fw-bold text-success mb-1">
                  ${analytics?.overview?.totalRevenue?.toFixed(2) || '0.00'}
                </h5>
                <p className="text-dark mb-0 fw-semibold">Ingresos Totales</p>
                <small className="text-muted">
                  Promedio: ${totalMemberships > 0 ? ((analytics?.overview?.totalRevenue || 0) / totalMemberships).toFixed(2) : '0.00'} por membresía
                </small>
              </Card.Body>
            </Card>
          </Col>

          <Col lg={4} className="mb-3">
            <Card className="border-0 shadow-sm" style={{ backgroundColor: '#ffffff', border: '1px solid #e9ecef' }}>
              <Card.Body className="text-center p-4">
                <Settings size={32} className="text-primary mb-3" />
                <h5 className="fw-bold text-primary mb-1">{activePlans.length}</h5>
                <p className="text-dark mb-0 fw-semibold">Planes Activos</p>
                <small className="text-muted">
                  {plans.length - activePlans.length} planes inactivos
                </small>
              </Card.Body>
            </Card>
          </Col>

          <Col lg={4} className="mb-3">
            <Card className="border-0 shadow-sm" style={{ backgroundColor: '#ffffff', border: '1px solid #e9ecef' }}>
              <Card.Body className="text-center p-4">
                <Crown size={32} className="text-warning mb-3" />
                <h5 className="fw-bold text-warning mb-1">
                  {plans.filter(p => p.isFeatured).length}
                </h5>
                <p className="text-dark mb-0 fw-semibold">Planes Destacados</p>
                <small className="text-muted">
                  Precio promedio: ${activePlans.length > 0 ? (activePlans.reduce((sum, p) => sum + p.price, 0) / activePlans.length).toFixed(2) : '0.00'}
                </small>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Card.Body>
    </Card>
  );
};

const MembershipsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('resumen');

  return (
    <Container fluid className="py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold mb-1">Panel de Administración de Membresías</h2>
          <p className="text-muted mb-0">Gestiona planes, usuarios y métricas del sistema</p>
        </div>
        <Badge bg="primary" className="px-3 py-2">
          Administrador
        </Badge>
      </div>

      <Tabs
        activeKey={activeTab}
        onSelect={(k) => setActiveTab(k || 'resumen')}
        className="nav-tabs-custom mb-4"
      >
        <Tab 
          eventKey="resumen" 
          title={
            <span className="d-flex align-items-center gap-2">
              <BarChart3 size={16} />
              Resumen
            </span>
          }
        >
          <MembershipDashboard />
          <MembershipAnalytics />
        </Tab>

        <Tab 
          eventKey="planes" 
          title={
            <span className="d-flex align-items-center gap-2">
              <Settings size={16} />
              Planes
            </span>
          }
        >
          <MembershipPlans />
        </Tab>

        <Tab 
          eventKey="membresías" 
          title={
            <span className="d-flex align-items-center gap-2">
              <Crown size={16} />
              Membresías
            </span>
          }
        >
          <MembershipManagement />
        </Tab>

        <Tab 
          eventKey="analytics" 
          title={
            <span className="d-flex align-items-center gap-2">
              <BarChart3 size={16} />
              Analytics
            </span>
          }
        >
          <Row>
            <Col lg={12}>
              <Card className="border-0 shadow-sm">
                <Card.Body className="text-center p-5">
                  <BarChart3 size={64} className="text-muted mb-3" />
                  <h5 className="text-muted mb-2">Análisis Avanzados</h5>
                  <p className="text-muted mb-0">
                    Próximamente: Reportes detallados de conversión, retención y ingresos
                  </p>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Tab>
      </Tabs>
    </Container>
  );
};

export default MembershipsPage;