import React, { useState } from 'react';
import { Card, Button, Badge, Row, Col, Modal } from 'react-bootstrap';
import { Crown, Zap, Star, ArrowRight, Check, Clock } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import type { MembershipPlan, UserMembership } from '../types/membership';

interface MembershipPromotionProps {
  currentMembership?: UserMembership;
  onUpgrade?: (planId: string) => void;
  showAsModal?: boolean;
  onClose?: () => void;
}

const SAMPLE_PLANS: MembershipPlan[] = [
  {
    id: 1,
    name: 'Básico',
    description: 'Plan básico para pequeñas ferreterías',
    type: 'BASIC',
    price: 29,
    billingPeriod: 'MONTHLY',
    durationDays: 30,
    maxProducts: 100,
    productLimit: 100,
    hasAdvancedReports: false,
    hasPrioritySupport: false,
    hasApiAccess: false,
    hasMultiStore: false,
    isActive: true,
    isFeatured: false,
    isPopular: false,
    features: [
      'Hasta 100 productos',
      'Reportes básicos',
      'Soporte por email',
      'Gestión de inventario',
      '1 usuario adicional'
    ]
  },
  {
    id: 2,
    name: 'Profesional',
    description: 'Plan profesional para ferreterías medianas',
    type: 'PROFESSIONAL',
    price: 99,
    billingPeriod: 'MONTHLY',
    durationDays: 30,
    maxProducts: 1000,
    productLimit: 1000,
    hasAdvancedReports: true,
    hasPrioritySupport: true,
    hasApiAccess: true,
    hasMultiStore: true,
    isActive: true,
    isFeatured: true,
    isPopular: true,
    features: [
      'Hasta 1,000 productos',
      'Reportes avanzados',
      'Soporte prioritario',
      'Múltiples ubicaciones',
      '5 usuarios adicionales',
      'Integración con APIs',
      'Backup automático'
    ]
  },
  {
    id: 3,
    name: 'Empresarial',
    description: 'Plan empresarial sin límites para grandes ferreterías',
    type: 'ENTERPRISE',
    price: 199,
    billingPeriod: 'MONTHLY',
    durationDays: 30,
    maxProducts: undefined,
    productLimit: undefined,
    hasAdvancedReports: true,
    hasPrioritySupport: true,
    hasApiAccess: true,
    hasMultiStore: true,
    isActive: true,
    isFeatured: false,
    isPopular: false,
    features: [
      'Productos ilimitados',
      'Reportes personalizados',
      'Soporte 24/7',
      'Múltiples sucursales',
      'Usuarios ilimitados',
      'API completa',
      'Backup en tiempo real',
      'Consultoría personalizada'
    ]
  }
];

export const MembershipPromotion: React.FC<MembershipPromotionProps> = ({
  currentMembership,
  onUpgrade,
  showAsModal = false,
}) => {
  const navigate = useNavigate();
  const [plans] = useState<MembershipPlan[]>(SAMPLE_PLANS);
  const [showModal, setShowModal] = useState(showAsModal);

  const isDemoUser = currentMembership?.name === 'Demo';
  const isExpiringSoon = currentMembership?.expiresAt ? 
    new Date(currentMembership.expiresAt).getTime() - Date.now() < 3 * 24 * 60 * 60 * 1000 : false;

  const handleUpgrade = (planId: string) => {
    if (onUpgrade) {
      onUpgrade(planId);
    } else {
      toast.success(`¡Próximamente! Upgrade al plan ${planId}`);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0
    }).format(price);
  };

  const getPromotionHeader = () => {
    if (isDemoUser) {
      return {
        title: '🎉 ¡Mejora tu experiencia!',
        subtitle: 'Desbloquea todo el potencial de tu ferretería con un plan premium',
        badgeText: 'Usuario Demo',
        badgeColor: 'warning'
      };
    }
    
    if (isExpiringSoon) {
      return {
        title: '⏰ ¡Tu suscripción vence pronto!',
        subtitle: 'Renueva ahora y mantén acceso completo a todas las funcionalidades',
        badgeText: 'Por vencer',
        badgeColor: 'danger'
      };
    }

    return {
      title: '🚀 Potencia tu negocio',
      subtitle: 'Descubre planes que se adaptan a tu crecimiento',
      badgeText: 'Disponible',
      badgeColor: 'info'
    };
  };

  const promotionHeader = getPromotionHeader();

  const PlanCard = ({ plan }: { plan: MembershipPlan }) => (
    <Col lg={4} md={6} className="mb-4">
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
        </Card.Header>

        <Card.Body className="d-flex flex-column">
          <div className="text-center mb-3">
            <Badge bg="outline-secondary" className="px-2 py-1">
              {plan.productLimit ? `${plan.productLimit} productos` : 'Productos ilimitados'}
            </Badge>
          </div>

          <ul className="list-unstyled flex-grow-1">
            {plan.features?.map((feature, index) => (
              <li key={index} className="d-flex align-items-center mb-2">
                <Check size={16} className="text-success me-2 flex-shrink-0" />
                <span className="small">{feature}</span>
              </li>
            ))}
          </ul>

          <Button
            variant={plan.isPopular ? 'primary' : 'outline-primary'}
            className="mt-3"
            onClick={() => handleUpgrade(plan.id.toString())}
          >
            {isDemoUser ? 'Comenzar Ahora' : 'Cambiar Plan'}
            <ArrowRight size={16} className="ms-1" />
          </Button>
        </Card.Body>
      </Card>
    </Col>
  );

  const PromotionBanner = () => (
    <Card className="border-0 shadow-sm mb-4 bg-gradient" style={{
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
    }}>
      <Card.Body className="text-white">
        <Row className="align-items-center">
          <Col md={8}>
            <div className="d-flex align-items-center mb-2">
              <Crown size={24} className="me-2" />
              <Badge bg={promotionHeader.badgeColor} className="me-2">
                {promotionHeader.badgeText}
              </Badge>
              {isExpiringSoon && currentMembership?.expiresAt && (
                <small className="opacity-75">
                  <Clock size={14} className="me-1" />
                  Vence: {new Date(currentMembership.expiresAt).toLocaleDateString()}
                </small>
              )}
            </div>
            <h3 className="mb-1">{promotionHeader.title}</h3>
            <p className="mb-0 opacity-90">{promotionHeader.subtitle}</p>
          </Col>
          <Col md={4} className="text-md-end">
            <Button
              variant="light"
              size="lg"
              onClick={() => navigate('/membership/upgrade')}
              className="fw-semibold"
            >
              <Zap size={18} className="me-1" />
              Ver Planes
            </Button>
          </Col>
        </Row>
      </Card.Body>
    </Card>
  );

  const PromotionModal = () => (
    <Modal show={showModal} onHide={() => setShowModal(false)} size="xl" centered>
      <Modal.Header closeButton className="border-0 pb-0">
        <Modal.Title className="d-flex align-items-center">
          <Crown size={24} className="text-primary me-2" />
          Planes de Membresía
        </Modal.Title>
      </Modal.Header>
      <Modal.Body className="pt-0">
        <div className="text-center mb-4">
          <h4 className="text-primary">{promotionHeader.title}</h4>
          <p className="text-muted">{promotionHeader.subtitle}</p>
        </div>
        
        <Row>
          {plans.map((plan) => (
            <PlanCard key={plan.id} plan={plan} />
          ))}
        </Row>

        <div className="text-center mt-4 pt-3 border-top">
          <small className="text-muted">
            💳 Aceptamos todas las tarjetas principales • 🔒 Pago 100% seguro • ⚡ Activación instantánea
          </small>
        </div>
      </Modal.Body>
    </Modal>
  );

  if (showAsModal) {
    return <PromotionModal />;
  }

  return (
    <>
      <PromotionBanner />
      <PromotionModal />
    </>
  );
};

export default MembershipPromotion;