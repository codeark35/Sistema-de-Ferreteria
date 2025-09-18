import React, { useState } from 'react';
import { Container, Row, Col, Card, Button, Badge, Alert } from 'react-bootstrap';
import { Crown, Check, ArrowLeft, CreditCard, Shield, Star } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import useMembershipStatus from '../hooks/useMembershipStatus';
import CheckoutModal from '../components/CheckoutModal';

interface MembershipPlan {
  id: string;
  name: string;
  duration: number;
  durationType: 'DAYS' | 'MONTHS' | 'YEARS';
  productLimit: number | null;
  price: number;
  features: string[];
  isPopular?: boolean;
  savings?: string;
}

interface PaymentResult {
  transactionId: string;
  method: string;
  amount: number;
  currency: string;
  status: string;
  timestamp: string;
  plan: {
    id: string;
    name: string;
  };
}

const UPGRADE_PLANS: MembershipPlan[] = [
  {
    id: 'basic',
    name: 'Básico',
    duration: 1,
    durationType: 'MONTHS',
    productLimit: 100,
    price: 29,
    features: [
      'Hasta 100 productos',
      'Reportes básicos',
      'Soporte por email',
      'Gestión de inventario',
      '1 usuario adicional',
      'Backup semanal'
    ]
  },
  {
    id: 'professional',
    name: 'Profesional',
    duration: 1,
    durationType: 'MONTHS',
    productLimit: 1000,
    price: 99,
    features: [
      'Hasta 1,000 productos',
      'Reportes avanzados',
      'Soporte prioritario',
      'Múltiples ubicaciones',
      '5 usuarios adicionales',
      'Integración con APIs',
      'Backup automático',
      'Dashboard personalizado'
    ],
    isPopular: true,
    savings: 'Ahorra $50/año'
  },
  {
    id: 'enterprise',
    name: 'Empresarial',
    duration: 1,
    durationType: 'MONTHS',
    productLimit: null,
    price: 199,
    features: [
      'Productos ilimitados',
      'Reportes personalizados',
      'Soporte 24/7',
      'Múltiples sucursales',
      'Usuarios ilimitados',
      'API completa',
      'Backup en tiempo real',
      'Consultoría personalizada',
      'Integración personalizada',
      'Manager dedicado'
    ],
    savings: 'Ahorra $200/año'
  }
];

export const MembershipUpgrade: React.FC = () => {
  const navigate = useNavigate();
  const membershipStatus = useMembershipStatus();
  const [selectedPlan, setSelectedPlan] = useState<MembershipPlan | null>(null);
  const [showCheckout, setShowCheckout] = useState(false);


  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0
    }).format(price);
  };

  const handleSelectPlan = (plan: MembershipPlan) => {
    setSelectedPlan(plan);
    setShowCheckout(true);
  };

  const handleCloseCheckout = () => {
    setShowCheckout(false);
    setSelectedPlan(null);
  };

  const handlePaymentSuccess = (paymentResult: PaymentResult) => {
    setShowCheckout(false);
    toast.success(`¡Upgrade exitoso! Bienvenido al plan ${paymentResult.plan.name}`);
    
    // En una implementación real, aquí se redirigiría al dashboard
    // navigate('/dashboard');
  };

  const PlanCard = ({ plan }: { plan: MembershipPlan }) => {

    
    return (
      <Col lg={4} className="mb-4">
        <Card className={`h-100 border-0 shadow-sm position-relative ${plan.isPopular ? 'border-primary' : ''}`}>
          {plan.isPopular && (
            <div className="position-absolute top-0 start-50 translate-middle">
              <Badge bg="primary" className="px-3 py-1">
                <Star size={12} className="me-1" />
                Más Popular
              </Badge>
            </div>
          )}
          
          <Card.Header className={`text-center border-0 ${plan.isPopular ? 'bg-primary text-white' : 'bg-light'}`}>
            <h4 className="mb-0">{plan.name}</h4>
            <div className="mt-2">
              <span className="h2 fw-bold">{formatPrice(plan.price)}</span>
              <span className="text-muted">/mes</span>
            </div>
            {plan.savings && (
              <Badge bg="success" className="mt-1">
                {plan.savings}
              </Badge>
            )}
          </Card.Header>

          <Card.Body className="d-flex flex-column">
            <div className="text-center mb-3">
              <Badge bg="outline-secondary" className="px-2 py-1">
                {plan.productLimit ? `${plan.productLimit} productos` : 'Productos ilimitados'}
              </Badge>
            </div>

            <ul className="list-unstyled flex-grow-1">
              {plan.features.map((feature, index) => (
                <li key={index} className="d-flex align-items-center mb-2">
                  <Check size={16} className="text-success me-2 flex-shrink-0" />
                  <span className="small">{feature}</span>
                </li>
              ))}
            </ul>

            <Button
              variant={plan.isPopular ? 'primary' : 'outline-primary'}
              className="mt-3"
              onClick={() => handleSelectPlan(plan)}
            >
              <CreditCard size={16} className="me-1" />
              Seleccionar Plan
            </Button>
          </Card.Body>
        </Card>
      </Col>
    );
  };

  return (
    <Container fluid className="py-4">
      {/* Header */}
      <div className="mb-4">
        <Row className="align-items-center">
          <Col>
            <Button 
              variant="outline-secondary" 
              size="sm" 
              onClick={() => navigate(-1)}
              className="mb-2"
            >
              <ArrowLeft size={16} className="me-1" />
              Volver
            </Button>
            <h2 className="d-flex align-items-center gap-2 mb-1">
              <Crown size={32} className="text-primary" />
              Actualizar Membresía
            </h2>
            <p className="text-muted mb-0">
              Elige el plan perfecto para potenciar tu ferretería
            </p>
          </Col>
        </Row>
      </div>

      {/* Current Membership Alert */}
      {membershipStatus.currentMembership && (
        <Alert variant={membershipStatus.isDemo ? 'warning' : 'info'} className="mb-4">
          <div className="d-flex align-items-center">
            <Shield size={20} className="me-2" />
            <div>
              <strong>Membresía Actual: {membershipStatus.currentMembership.name}</strong>
              {membershipStatus.daysRemaining !== null && (
                <span className="ms-2">
                  ({membershipStatus.daysRemaining} días restantes)
                </span>
              )}
              <br />
              <small className="text-muted">
                Límite actual: {membershipStatus.currentMembership.productLimit || 'Ilimitado'} productos
              </small>
            </div>
          </div>
        </Alert>
      )}

      {/* Benefits Banner */}
      <Card className="border-0 shadow-sm mb-5" style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
      }}>
        <Card.Body className="text-white text-center py-5">
          <Crown size={48} className="mb-3" />
          <h3 className="mb-2">¿Por qué actualizar tu membresía?</h3>
          <Row className="mt-4">
            <Col md={4} className="mb-3">
              <h5>🚀 Más Funcionalidades</h5>
              <p className="mb-0">Acceso a herramientas avanzadas de gestión</p>
            </Col>
            <Col md={4} className="mb-3">
              <h5>📈 Mejor Rendimiento</h5>
              <p className="mb-0">Reportes detallados para tomar mejores decisiones</p>
            </Col>
            <Col md={4} className="mb-3">
              <h5>🛡️ Soporte Premium</h5>
              <p className="mb-0">Asistencia prioritaria cuando la necesites</p>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Plans */}
      <Row className="justify-content-center">
        <Col lg={10}>
          <div className="text-center mb-4">
            <h3>Planes Disponibles</h3>
            <p className="text-muted">Elige el plan que mejor se adapte a tu negocio</p>
          </div>
          
          <Row>
            {UPGRADE_PLANS.map((plan) => (
              <PlanCard key={plan.id} plan={plan} />
            ))}
          </Row>
        </Col>
      </Row>

      {/* Trust Indicators */}
      <div className="text-center mt-5 pt-4 border-top">
        <Row className="justify-content-center">
          <Col md={8}>
            <small className="text-muted d-block mb-2">
              <Shield size={16} className="me-1" />
              Pago 100% seguro con encriptación SSL
            </small>
            <small className="text-muted d-block mb-2">
              💳 Aceptamos Visa, Mastercard, American Express y PayPal
            </small>
            <small className="text-muted d-block">
              ⚡ Activación instantánea • 🔄 Cancela cuando quieras • 📞 Soporte 24/7
            </small>
          </Col>
        </Row>
      </div>

      {/* Checkout Modal */}
      {selectedPlan && (
        <CheckoutModal
          show={showCheckout}
          plan={selectedPlan}
          onHide={handleCloseCheckout}
          onPaymentSuccess={handlePaymentSuccess}
        />
      )}
    </Container>
  );
};

export default MembershipUpgrade;