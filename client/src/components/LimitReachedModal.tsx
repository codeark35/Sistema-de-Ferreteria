import React, { useState } from 'react';
import { Modal, Button, Card, Badge } from 'react-bootstrap';
import { AlertTriangle, Crown, TrendingUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface LimitReachedModalProps {
  show: boolean;
  onHide: () => void;
  limitType: 'products' | 'users';
  current: number;
  limit: number;
  membershipType: string;
}

export const LimitReachedModal: React.FC<LimitReachedModalProps> = ({
  show,
  onHide,
  limitType,
  current,
  limit,
  membershipType
}) => {
  const navigate = useNavigate();
  const [isUpgrading, setIsUpgrading] = useState(false);

  const handleUpgrade = () => {
    setIsUpgrading(true);
    navigate('/membership/upgrade');
  };

  const getLimitMessage = () => {
    const itemName = limitType === 'products' ? 'productos' : 'usuarios';
    return {
      title: `Límite de ${itemName} alcanzado`,
      message: `Has alcanzado el límite de ${limit} ${itemName} de tu plan ${membershipType}.`,
      suggestion: `Para agregar más ${itemName}, actualiza tu membresía a un plan superior.`
    };
  };

  const { title, message, suggestion } = getLimitMessage();

  const getRecommendedPlan = () => {
    if (limitType === 'products') {
      if (limit <= 10) return { name: 'Básico', products: 100, price: '$29' };
      if (limit <= 100) return { name: 'Profesional', products: 1000, price: '$99' };
      return { name: 'Empresarial', products: 'Ilimitado', price: '$199' };
    }
    return { name: 'Profesional', products: '1000', price: '$99' };
  };

  const recommendedPlan = getRecommendedPlan();

  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton className="border-0 pb-0">
        <Modal.Title className="d-flex align-items-center text-warning">
          <AlertTriangle size={24} className="me-2" />
          {title}
        </Modal.Title>
      </Modal.Header>
      
      <Modal.Body>
        <div className="text-center mb-4">
          <div className="bg-warning bg-opacity-10 rounded-circle d-inline-flex p-3 mb-3">
            <TrendingUp size={32} className="text-warning" />
          </div>
          
          <p className="mb-2">{message}</p>
          <p className="text-muted small">{suggestion}</p>
          
          <div className="bg-light p-3 rounded mb-3">
            <div className="fw-semibold mb-1">Uso Actual:</div>
            <Badge bg="warning" className="fs-6">
              {current}/{limit} {limitType === 'products' ? 'productos' : 'usuarios'}
            </Badge>
          </div>
        </div>

        {/* Recomendación de Plan */}
        <Card className="border-primary">
          <Card.Header className="bg-primary text-white text-center">
            <Crown size={20} className="me-2" />
            Plan Recomendado: {recommendedPlan.name}
          </Card.Header>
          <Card.Body className="text-center">
            <div className="h4 text-primary">{recommendedPlan.price}/mes</div>
            <div className="text-muted mb-3">
              {recommendedPlan.products} {limitType === 'products' ? 'productos' : 'usuarios'}
            </div>
            <ul className="list-unstyled text-start small">
              <li>✅ Sin límites restrictivos</li>
              <li>✅ Reportes avanzados</li>
              <li>✅ Soporte prioritario</li>
              <li>✅ Múltiples funcionalidades</li>
            </ul>
          </Card.Body>
        </Card>
      </Modal.Body>
      
      <Modal.Footer className="border-0">
        <Button variant="outline-secondary" onClick={onHide}>
          Continuar con Plan Actual
        </Button>
        <Button 
          variant="primary" 
          onClick={handleUpgrade}
          disabled={isUpgrading}
        >
          {isUpgrading ? 'Redirigiendo...' : 'Actualizar Ahora'}
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default LimitReachedModal;