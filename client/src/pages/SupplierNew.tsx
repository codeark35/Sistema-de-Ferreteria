import React from 'react';
import { Container, Row, Col, Button } from 'react-bootstrap';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import SupplierForm from '../components/forms/SupplierForm';
import type { Supplier } from '../types/api';

const SupplierNew: React.FC = () => {
  const navigate = useNavigate();

  const handleSuccess = (supplier: Supplier) => {
    // Redirigir a la lista de proveedores después de crear exitosamente
    navigate('/suppliers', { 
      replace: true,
      state: { message: `Proveedor "${supplier.name}" creado exitosamente` }
    });
  };

  const handleCancel = () => {
    navigate('/suppliers');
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
            Volver a Proveedores
          </Button>
          <h1 className="h3 mb-0 text-gray-800">Nuevo Proveedor</h1>
          <p className="text-muted">Complete la información del nuevo proveedor</p>
        </div>
      </div>

      <Row>
        <Col xl={12}>
          <SupplierForm
            onSuccess={handleSuccess}
            onCancel={handleCancel}
          />
        </Col>
      </Row>
    </Container>
  );
};

export default SupplierNew;
