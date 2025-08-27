import React from 'react';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import { Construction, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

interface UnderDevelopmentProps {
  title: string;
  description?: string;
}

const UnderDevelopment: React.FC<UnderDevelopmentProps> = ({ 
  title, 
  description = 'Esta sección está actualmente en desarrollo y estará disponible próximamente.' 
}) => {
  return (
    <Container className="mt-5">
      <Row className="justify-content-center">
        <Col md={8} lg={6}>
          <Card className="text-center shadow-sm border-0">
            <Card.Body className="p-5">
              <div className="mb-4">
                <Construction size={64} className="text-warning mx-auto" />
              </div>
              
              <h2 className="h4 mb-3 text-dark">{title}</h2>
              <p className="text-muted mb-4">{description}</p>
              
              <div className="d-flex flex-column flex-sm-row gap-2 justify-content-center">
                <Link to="/">
                  <Button 
                    variant="primary" 
                    className="d-flex align-items-center justify-content-center"
                  >
                    <ArrowLeft size={16} className="me-2" />
                    Volver al Dashboard
                  </Button>
                </Link>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      
      <Row className="mt-4">
        <Col className="text-center">
          <small className="text-muted">
            El sistema está siendo desarrollado de forma modular. 
            Cada sección será habilitada gradualmente.
          </small>
        </Col>
      </Row>
    </Container>
  );
};

export default UnderDevelopment;
