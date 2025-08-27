import React from 'react';
import { Container, Row, Col, Button } from 'react-bootstrap';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import CustomerForm from '../components/forms/CustomerForm';
import type { Customer } from '../types/api';

const CustomerNew: React.FC = () => {
  const navigate = useNavigate();

  const handleSuccess = (customer: Customer) => {
    // Redirigir a la lista de clientes después de crear exitosamente
    navigate('/customers', { 
      replace: true,
      state: { message: `Cliente "${getCustomerDisplayName(customer)}" creado exitosamente` }
    });
  };

  const handleCancel = () => {
    navigate('/customers');
  };

  const getCustomerDisplayName = (customer: Customer) => {
    if (customer.type === 'INDIVIDUAL') {
      return `${customer.firstName} ${customer.lastName}`;
    } else {
      return customer.businessName || '';
    }
  };

  return (
    <Container fluid className="px-4">
      <div className="d-sm-flex align-items-center justify-content-between mb-4">
        <div>
          <Button
            variant="outline-primary"
            onClick={handleCancel}
            className="mb-2"
          >
            <ArrowLeft size={16} className="me-1" />
            Volver a Clientes
          </Button>
          <h1 className="h3 mb-0 text-gray-800">Nuevo Cliente</h1>
          <p className="text-muted">Complete la información del nuevo cliente</p>
        </div>
      </div>

      <Row>
        <Col xl={12}>
          <CustomerForm
            onSuccess={handleSuccess}
            onCancel={handleCancel}
          />
        </Col>
      </Row>
    </Container>
  );
};

export default CustomerNew;
