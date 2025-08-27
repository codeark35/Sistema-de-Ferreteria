import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Button, Spinner, Alert } from 'react-bootstrap';
import { ArrowLeft } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import CustomerForm from '../components/forms/CustomerForm';
import apiService from '../services/api';
import type { Customer } from '../types/api';

const CustomerEdit: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (id) {
      loadCustomer(id);
    }
  }, [id]);

  const loadCustomer = async (customerId: string) => {
    try {
      setLoading(true);
      const customerData = await apiService.getCustomer(customerId);
      setCustomer(customerData);
    } catch (err) {
      console.error('Error loading customer:', err);
      setError('Error al cargar los datos del cliente');
    } finally {
      setLoading(false);
    }
  };

  const handleSuccess = (updatedCustomer: Customer) => {
    // Redirigir a la lista de clientes después de actualizar exitosamente
    navigate('/customers', { 
      replace: true,
      state: { message: `Cliente "${getCustomerDisplayName(updatedCustomer)}" actualizado exitosamente` }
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

  if (loading) {
    return (
      <Container fluid className="px-4">
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
          <div className="text-center">
            <Spinner animation="border" variant="primary" />
            <p className="mt-3">Cargando datos del cliente...</p>
          </div>
        </div>
      </Container>
    );
  }

  if (error) {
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
            <h1 className="h3 mb-0 text-gray-800">Editar Cliente</h1>
          </div>
        </div>
        <Alert variant="danger">{error}</Alert>
      </Container>
    );
  }

  if (!customer) {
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
            <h1 className="h3 mb-0 text-gray-800">Editar Cliente</h1>
          </div>
        </div>
        <Alert variant="warning">Cliente no encontrado</Alert>
      </Container>
    );
  }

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
          <h1 className="h3 mb-0 text-gray-800">Editar Cliente</h1>
          <p className="text-muted">Modificar información de {getCustomerDisplayName(customer)}</p>
        </div>
      </div>

      <Row>
        <Col xl={12}>
          <CustomerForm
            initialData={customer}
            onSuccess={handleSuccess}
            onCancel={handleCancel}
          />
        </Col>
      </Row>
    </Container>
  );
};

export default CustomerEdit;
