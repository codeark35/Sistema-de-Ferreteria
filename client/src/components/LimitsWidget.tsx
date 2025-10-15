import React from 'react';
import { Card, ProgressBar, Badge, Button, Row, Col } from 'react-bootstrap';
import { Package, Users, AlertTriangle, Crown, TrendingUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import useMembershipLimits from '../hooks/useMembershipLimits';
import InfoTooltip from './InfoTooltip';

interface LimitsWidgetProps {
  showTitle?: boolean;
  compact?: boolean;
}

export const LimitsWidget: React.FC<LimitsWidgetProps> = ({ 
  showTitle = true, 
  compact = false 
}) => {
  const { limits, isLoading, getMembershipType } = useMembershipLimits();
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <Card className="border-0 shadow-sm">
        <Card.Body className="text-center">
          <div className="spinner-border spinner-border-sm me-2" />
          Cargando límites...
        </Card.Body>
      </Card>
    );
  }

  const membershipType = getMembershipType();
  
  const getLimitVariant = (atLimit: boolean, nearLimit: boolean) => {
    if (atLimit) return 'danger';
    if (nearLimit) return 'warning';
    return 'success';
  };

  const formatLimit = (current: number, limit: number | null) => {
    return limit === null ? `${current} (Ilimitado)` : `${current}/${limit}`;
  };

  if (compact) {
    return (
      <div className="d-flex gap-3 align-items-center">
        <div className="text-center">
          <Package size={16} className="text-muted mb-1" />
          <div className="small">
            <span className={limits.products.atLimit ? 'text-danger fw-bold' : ''}>
              {formatLimit(limits.products.current, limits.products.limit)}
            </span>
          </div>
          <small className="text-muted">Productos</small>
        </div>
        
        <div className="text-center">
          <Users size={16} className="text-muted mb-1" />
          <div className="small">
            <span className={limits.users.atLimit ? 'text-danger fw-bold' : ''}>
              {formatLimit(limits.users.current, limits.users.limit)}
            </span>
          </div>
          <small className="text-muted">Usuarios</small>
        </div>

        {(limits.products.nearLimit || limits.users.nearLimit || limits.products.atLimit || limits.users.atLimit) && (
          <Button 
            size="sm" 
            variant="outline-primary"
            onClick={() => navigate('/membership/upgrade')}
          >
            <Crown size={14} className="me-1" />
            Upgrade
          </Button>
        )}
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Card className="border-0 shadow-sm limits-widget card-animated">
      {showTitle && (
        <Card.Header className="bg-light border-0">
          <div className="d-flex align-items-center justify-content-between">
            <h6 className="mb-0 d-flex align-items-center">
              <TrendingUp size={16} className="me-2 text-primary" />
              Uso de Membresía
            </h6>
            <Badge bg={membershipType === 'Empresarial' ? 'success' : 'warning'}>
              {membershipType === 'Empresarial' ? 'Ilimitado' : membershipType}
            </Badge>
          </div>
        </Card.Header>
      )}
      
      <Card.Body>
        <Row>
          <Col md={6} className="mb-3">
            <div className="d-flex align-items-center mb-2">
              <Package size={18} className="text-primary me-2" />
              <span className="fw-semibold">Productos</span>
              <InfoTooltip 
                content="Cantidad de productos que puedes registrar en el sistema según tu plan de membresía"
                placement="top"
                className="ms-1"
              />
              {limits.products.atLimit && (
                <AlertTriangle size={16} className="text-danger ms-2" />
              )}
            </div>
            
            {limits.products.limit !== null ? (
              <>
                <ProgressBar
                  now={limits.products.percentage}
                  variant={getLimitVariant(
                    limits.products.atLimit, 
                    limits.products.nearLimit
                  )}
                  className="mb-2 animated-progress"
                  style={{ height: '10px', borderRadius: '5px' }}
                />
                <div className="d-flex justify-content-between align-items-center">
                  <small className="text-muted">
                    {formatLimit(limits.products.current, limits.products.limit)}
                  </small>
                  <small className={`fw-bold ${
                    limits.products.atLimit ? 'text-danger' : 
                    limits.products.nearLimit ? 'text-warning' : 'text-success'
                  }`}>
                    {limits.products.percentage.toFixed(0)}%
                  </small>
                </div>
              </>
            ) : (
              <div className="text-success">
                <strong>{limits.products.current}</strong>
                <span className="text-muted ms-2">Ilimitado ∞</span>
              </div>
            )}
          </Col>

          <Col md={6} className="mb-3">
            <div className="d-flex align-items-center mb-2">
              <Users size={18} className="text-primary me-2" />
              <span className="fw-semibold">Usuarios</span>
              <InfoTooltip 
                content="Número de usuarios que pueden acceder al sistema con tu plan actual"
                placement="top"
                className="ms-1"
              />
              {limits.users.atLimit && (
                <AlertTriangle size={16} className="text-danger ms-2" />
              )}
            </div>
            
            {limits.users.limit !== null ? (
              <>
                <ProgressBar
                  now={limits.users.percentage}
                  variant={getLimitVariant(
                    limits.users.atLimit, 
                    limits.users.nearLimit
                  )}
                  className="mb-2 animated-progress"
                  style={{ height: '10px', borderRadius: '5px' }}
                />
                <div className="d-flex justify-content-between align-items-center">
                  <small className="text-muted">
                    {formatLimit(limits.users.current, limits.users.limit)}
                  </small>
                  <small className={`fw-bold ${
                    limits.users.atLimit ? 'text-danger' : 
                    limits.users.nearLimit ? 'text-warning' : 'text-success'
                  }`}>
                    {limits.users.percentage.toFixed(0)}%
                  </small>
                </div>
              </>
            ) : (
              <div className="text-success">
                <strong>{limits.users.current}</strong>
                <span className="text-muted ms-2">Ilimitado ∞</span>
              </div>
            )}
          </Col>
        </Row>

        {/* Mostrar botón de upgrade si hay límites alcanzados o cerca */}
        {(limits.products.nearLimit || limits.users.nearLimit || 
          limits.products.atLimit || limits.users.atLimit) && (
          <div className="text-center pt-2 border-top">
            <Button
              className="btn-upgrade btn-animated"
              size="sm"
              onClick={() => navigate('/membership/upgrade')}
            >
              <Crown size={16} className="me-1" />
              Actualizar Plan
            </Button>
            <div className="mt-1">
              <small className="text-muted">
                Desbloquea más capacidad con un plan superior
              </small>
            </div>
          </div>
        )}
      </Card.Body>
    </Card>
    </motion.div>
  );
};

export default LimitsWidget;