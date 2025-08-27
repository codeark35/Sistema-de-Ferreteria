import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Button, Spinner, Alert } from 'react-bootstrap';
import { ArrowLeft } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import SupplierForm from '../components/forms/SupplierForm';
import apiService from '../services/api';
import type { Supplier } from '../types/api';

const SupplierEdit: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [supplier, setSupplier] = useState<Supplier | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (id) {
      loadSupplier(id);
    }
  }, [id]);

  const loadSupplier = async (supplierId: string) => {
    try {
      setLoading(true);
      const supplierData = await apiService.getSupplier(supplierId);
      setSupplier(supplierData);
    } catch (err) {
      console.error('Error loading supplier:', err);
      setError('Error al cargar los datos del proveedor');
    } finally {
      setLoading(false);
    }
  };

  const handleSuccess = (updatedSupplier: Supplier) => {
    // Redirigir a la lista de proveedores después de actualizar exitosamente
    navigate('/suppliers', { 
      replace: true,
      state: { message: `Proveedor "${updatedSupplier.name}" actualizado exitosamente` }
    });
  };

  const handleCancel = () => {
    navigate('/suppliers');
  };

  if (loading) {
    return (
      <Container fluid className="px-4">
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
          <div className="text-center">
            <Spinner animation="border" variant="primary" />
            <p className="mt-3">Cargando datos del proveedor...</p>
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
              Volver a Proveedores
            </Button>
            <h1 className="h3 mb-0 text-gray-800">Editar Proveedor</h1>
          </div>
        </div>
        <Alert variant="danger">{error}</Alert>
      </Container>
    );
  }

  if (!supplier) {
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
            <h1 className="h3 mb-0 text-gray-800">Editar Proveedor</h1>
          </div>
        </div>
        <Alert variant="warning">Proveedor no encontrado</Alert>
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
            Volver a Proveedores
          </Button>
          <h1 className="h3 mb-0 text-gray-800">Editar Proveedor</h1>
          <p className="text-muted">Modificar información de {supplier.name}</p>
        </div>
      </div>

      <Row>
        <Col xl={12}>
          <SupplierForm
            initialData={supplier}
            onSuccess={handleSuccess}
            onCancel={handleCancel}
          />
        </Col>
      </Row>
    </Container>
  );
};

export default SupplierEdit;
