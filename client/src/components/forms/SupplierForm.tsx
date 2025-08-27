import React, { useState } from 'react';
import { Form, Button, Card, Row, Col, Spinner, Alert, Tabs, Tab } from 'react-bootstrap';
import apiService from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import type { Supplier } from '../../types/api';

interface SupplierFormProps {
  initialData?: Partial<Supplier>;
  onSuccess: (supplier: Supplier) => void;
  onCancel: () => void;
}

const SupplierForm: React.FC<SupplierFormProps> = ({ initialData, onSuccess, onCancel }) => {
  const { user } = useAuth();
  const [formData, setFormData] = useState<Partial<Supplier>>({
    name: '',
    businessName: '',
    taxId: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
    contactPerson: '',
    paymentTerms: 30,
    status: 'ACTIVE',
    ...initialData
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? (value === '' ? 0 : Number(value)) : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      let result;
      
      // Preparar datos asegurando campos requeridos
      const supplierData = {
        name: formData.name || '',
        businessName: formData.businessName || undefined,
        taxId: formData.taxId || undefined,
        email: formData.email || undefined,
        phone: formData.phone || undefined,
        address: formData.address || undefined,
        city: formData.city || undefined,
        postalCode: formData.postalCode || undefined,
        contactPerson: formData.contactPerson || undefined,
        paymentTerms: formData.paymentTerms || 30,
        status: formData.status || 'ACTIVE' as const,
        entityId: user?.entityId || ''
      };
      
      if (initialData?.id) {
        // Actualizar proveedor existente
        result = await apiService.updateSupplier(initialData.id, supplierData);
      } else {
        // Crear nuevo proveedor
        result = await apiService.createSupplier(supplierData);
      }
      
      setLoading(false);
      onSuccess(result);
    } catch (error) {
      setLoading(false);
      console.error('Error al guardar proveedor:', error);
      setError('Error al guardar el proveedor');
    }
  };

  return (
    <Card className="shadow mb-4">
      <Card.Header className="py-3">
        <h6 className="m-0 font-weight-bold">
          {initialData?.id ? 'Editar Proveedor' : 'Nuevo Proveedor'}
        </h6>
      </Card.Header>
      <Card.Body>
        {error && (
          <Alert variant="danger" onClose={() => setError('')} dismissible>
            {error}
          </Alert>
        )}

        <Form onSubmit={handleSubmit}>
          <Tabs defaultActiveKey="general" className="mb-4">
            <Tab eventKey="general" title="Información General">
              <Row className="mb-3">
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Nombre <span className="text-danger">*</span></Form.Label>
                    <Form.Control
                      type="text"
                      name="name"
                      value={formData.name || ''}
                      onChange={handleChange}
                      required
                      placeholder="Nombre del proveedor"
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Razón Social</Form.Label>
                    <Form.Control
                      type="text"
                      name="businessName"
                      value={formData.businessName || ''}
                      onChange={handleChange}
                      placeholder="Razón social completa"
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Row className="mb-3">
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>CUIT/RUC</Form.Label>
                    <Form.Control
                      type="text"
                      name="taxId"
                      value={formData.taxId || ''}
                      onChange={handleChange}
                      placeholder="Número de identificación fiscal"
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Persona de Contacto</Form.Label>
                    <Form.Control
                      type="text"
                      name="contactPerson"
                      value={formData.contactPerson || ''}
                      onChange={handleChange}
                      placeholder="Nombre del contacto principal"
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Row className="mb-3">
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Email</Form.Label>
                    <Form.Control
                      type="email"
                      name="email"
                      value={formData.email || ''}
                      onChange={handleChange}
                      placeholder="correo@proveedor.com"
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Teléfono</Form.Label>
                    <Form.Control
                      type="tel"
                      name="phone"
                      value={formData.phone || ''}
                      onChange={handleChange}
                      placeholder="+54 11 1234-5678"
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Form.Group className="mb-3">
                <Form.Label>Estado</Form.Label>
                <Form.Select
                  name="status"
                  value={formData.status || 'ACTIVE'}
                  onChange={handleChange}
                >
                  <option value="ACTIVE">Activo</option>
                  <option value="INACTIVE">Inactivo</option>
                </Form.Select>
              </Form.Group>
            </Tab>

            <Tab eventKey="address" title="Dirección">
              <Row className="mb-3">
                <Col md={8}>
                  <Form.Group className="mb-3">
                    <Form.Label>Dirección</Form.Label>
                    <Form.Control
                      type="text"
                      name="address"
                      value={formData.address || ''}
                      onChange={handleChange}
                      placeholder="Calle, número, departamento"
                    />
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group className="mb-3">
                    <Form.Label>Código Postal</Form.Label>
                    <Form.Control
                      type="text"
                      name="postalCode"
                      value={formData.postalCode || ''}
                      onChange={handleChange}
                      placeholder="1234"
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Row className="mb-3">
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Ciudad</Form.Label>
                    <Form.Control
                      type="text"
                      name="city"
                      value={formData.city || ''}
                      onChange={handleChange}
                      placeholder="Ciudad"
                    />
                  </Form.Group>
                </Col>
              </Row>
            </Tab>

            <Tab eventKey="commercial" title="Términos Comerciales">
              <Row className="mb-3">
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Plazo de Pago (días)</Form.Label>
                    <Form.Control
                      type="number"
                      name="paymentTerms"
                      value={formData.paymentTerms || 30}
                      onChange={handleChange}
                      min="0"
                      placeholder="30"
                    />
                    <Form.Text className="text-muted">
                      Días para realizar el pago después de recibir la factura
                    </Form.Text>
                  </Form.Group>
                </Col>
              </Row>
            </Tab>
          </Tabs>

          <div className="d-flex justify-content-end mt-4">
            <Button 
              variant="outline-secondary" 
              onClick={onCancel} 
              className="me-2"
              disabled={loading}
            >
              Cancelar
            </Button>
            <Button 
              variant="primary" 
              type="submit"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Spinner animation="border" size="sm" className="me-2" />
                  Guardando...
                </>
              ) : (
                initialData?.id ? 'Actualizar Proveedor' : 'Crear Proveedor'
              )}
            </Button>
          </div>
        </Form>
      </Card.Body>
    </Card>
  );
};

export default SupplierForm;
