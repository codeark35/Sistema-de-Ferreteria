import React, { useState, useEffect } from 'react';
import { Form, Button, Card, Row, Col, Spinner, Alert, Tabs, Tab } from 'react-bootstrap';
import apiService from '../../services/api';
import type { Customer } from '../../types/api';

interface CustomerFormProps {
  initialData?: Partial<Customer>;
  onSuccess: (customer: Customer) => void;
  onCancel: () => void;
}

const CustomerForm: React.FC<CustomerFormProps> = ({ initialData, onSuccess, onCancel }) => {
  const [formData, setFormData] = useState<Partial<Customer>>({
    code: '',
    type: 'INDIVIDUAL',
    firstName: '',
    lastName: '',
    businessName: '',
    taxId: '',
    email: '',
    phone: '',
    mobile: '',
    address: '',
    city: '',
    postalCode: '',
    creditLimit: 0,
    paymentTerms: 0,
    priceList: 'RETAIL',
    discount: 0,
    status: 'ACTIVE',
    isBlacklisted: false,
    ...initialData
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [autoGenerateCode, setAutoGenerateCode] = useState(!initialData?.code);

  useEffect(() => {
    if (autoGenerateCode && !initialData?.code) {
      // Generar código de cliente con formato C-XXXX (X = números aleatorios)
      const randomCode = `C-${Math.floor(1000 + Math.random() * 9000)}`;
      setFormData(prev => ({ ...prev, code: randomCode }));
    }
  }, [autoGenerateCode, initialData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    
    let processedValue: string | number | boolean = value;
    
    // Convertir valores numéricos
    if (type === 'number') {
      processedValue = value === '' ? 0 : Number(value);
    } 
    // Convertir checkbox
    else if (type === 'checkbox') {
      const checkbox = e.target as HTMLInputElement;
      processedValue = checkbox.checked;
    }
    
    setFormData(prev => ({ ...prev, [name]: processedValue }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError('');
      
      // Validar datos según el tipo de cliente
      if (formData.type === 'INDIVIDUAL' && (!formData.firstName || !formData.lastName)) {
        setError('Nombre y apellido son requeridos para clientes individuales');
        setLoading(false);
        return;
      }
      
      if (formData.type === 'BUSINESS' && !formData.businessName) {
        setError('Nombre comercial es requerido para empresas');
        setLoading(false);
        return;
      }
      
      let result;
      if (initialData?.id) {
        // Actualizar cliente existente
        result = await apiService.updateCustomer(initialData.id, formData);
      } else {
        // Crear nuevo cliente
        result = await apiService.createCustomer(formData as Customer);
      }
      
      setLoading(false);
      onSuccess(result);
    } catch (error) {
      setLoading(false);
      console.error('Error al guardar cliente:', error);
      setError('Error al guardar el cliente');
    }
  };

  return (
    <Card className="shadow mb-4">
      <Card.Header className="py-3">
        <h6 className="m-0 font-weight-bold">
          {initialData?.id ? 'Editar Cliente' : 'Nuevo Cliente'}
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
                <Col md={4}>
                  <Form.Group className="mb-3">
                    <Form.Label>Código <span className="text-danger">*</span></Form.Label>
                    <div className="d-flex">
                      <Form.Control
                        type="text"
                        name="code"
                        value={formData.code || ''}
                        onChange={handleChange}
                        disabled={autoGenerateCode}
                        required
                      />
                    </div>
                    <Form.Check
                      type="checkbox"
                      label="Generar código automáticamente"
                      checked={autoGenerateCode}
                      onChange={(e) => setAutoGenerateCode(e.target.checked)}
                      className="mt-1"
                    />
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group>
                    <Form.Label>Tipo de Cliente <span className="text-danger">*</span></Form.Label>
                    <Form.Select
                      name="type"
                      value={formData.type || 'INDIVIDUAL'}
                      onChange={handleChange}
                      required
                    >
                      <option value="INDIVIDUAL">Particular</option>
                      <option value="BUSINESS">Empresa</option>
                      <option value="CONTRACTOR">Contratista</option>
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group>
                    <Form.Label>CUIT/CUIL/DNI</Form.Label>
                    <Form.Control
                      type="text"
                      name="taxId"
                      value={formData.taxId || ''}
                      onChange={handleChange}
                    />
                  </Form.Group>
                </Col>
              </Row>

              {formData.type === 'INDIVIDUAL' ? (
                <Row className="mb-3">
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label>Nombre <span className="text-danger">*</span></Form.Label>
                      <Form.Control
                        type="text"
                        name="firstName"
                        value={formData.firstName || ''}
                        onChange={handleChange}
                        required={formData.type === 'INDIVIDUAL'}
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label>Apellido <span className="text-danger">*</span></Form.Label>
                      <Form.Control
                        type="text"
                        name="lastName"
                        value={formData.lastName || ''}
                        onChange={handleChange}
                        required={formData.type === 'INDIVIDUAL'}
                      />
                    </Form.Group>
                  </Col>
                </Row>
              ) : (
                <Form.Group className="mb-3">
                  <Form.Label>Nombre Comercial <span className="text-danger">*</span></Form.Label>
                  <Form.Control
                    type="text"
                    name="businessName"
                    value={formData.businessName || ''}
                    onChange={handleChange}
                    required={formData.type === 'BUSINESS' || formData.type === 'CONTRACTOR'}
                  />
                </Form.Group>
              )}

              <Row className="mb-3">
                <Col md={4}>
                  <Form.Group>
                    <Form.Label>Email</Form.Label>
                    <Form.Control
                      type="email"
                      name="email"
                      value={formData.email || ''}
                      onChange={handleChange}
                    />
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group>
                    <Form.Label>Teléfono</Form.Label>
                    <Form.Control
                      type="tel"
                      name="phone"
                      value={formData.phone || ''}
                      onChange={handleChange}
                    />
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group>
                    <Form.Label>Móvil</Form.Label>
                    <Form.Control
                      type="tel"
                      name="mobile"
                      value={formData.mobile || ''}
                      onChange={handleChange}
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Form.Group className="mb-3">
                <Form.Label>Dirección</Form.Label>
                <Form.Control
                  type="text"
                  name="address"
                  value={formData.address || ''}
                  onChange={handleChange}
                />
              </Form.Group>

              <Row className="mb-3">
                <Col md={8}>
                  <Form.Group>
                    <Form.Label>Ciudad</Form.Label>
                    <Form.Control
                      type="text"
                      name="city"
                      value={formData.city || ''}
                      onChange={handleChange}
                    />
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group>
                    <Form.Label>Código Postal</Form.Label>
                    <Form.Control
                      type="text"
                      name="postalCode"
                      value={formData.postalCode || ''}
                      onChange={handleChange}
                    />
                  </Form.Group>
                </Col>
              </Row>
            </Tab>
            <Tab eventKey="commercial" title="Información Comercial">
              <Row className="mb-3">
                <Col md={6}>
                  <Form.Group>
                    <Form.Label>Límite de Crédito ($)</Form.Label>
                    <Form.Control
                      type="number"
                      name="creditLimit"
                      value={formData.creditLimit || 0}
                      onChange={handleChange}
                      min="0"
                      step="0.01"
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group>
                    <Form.Label>Plazo de Pago (días)</Form.Label>
                    <Form.Control
                      type="number"
                      name="paymentTerms"
                      value={formData.paymentTerms || 0}
                      onChange={handleChange}
                      min="0"
                    />
                    <Form.Text className="text-muted">
                      0 = Pago inmediato
                    </Form.Text>
                  </Form.Group>
                </Col>
              </Row>

              <Row className="mb-3">
                <Col md={6}>
                  <Form.Group>
                    <Form.Label>Lista de Precios</Form.Label>
                    <Form.Select
                      name="priceList"
                      value={formData.priceList || 'RETAIL'}
                      onChange={handleChange}
                    >
                      <option value="RETAIL">Minorista</option>
                      <option value="WHOLESALE">Mayorista</option>
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group>
                    <Form.Label>Descuento General (%)</Form.Label>
                    <Form.Control
                      type="number"
                      name="discount"
                      value={formData.discount || 0}
                      onChange={handleChange}
                      min="0"
                      max="100"
                      step="0.01"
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
                  <option value="SUSPENDED">Suspendido</option>
                </Form.Select>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Check
                  type="checkbox"
                  name="isBlacklisted"
                  label="Cliente en lista negra (impedir ventas)"
                  checked={formData.isBlacklisted === true}
                  onChange={handleChange}
                />
              </Form.Group>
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
                'Guardar Cliente'
              )}
            </Button>
          </div>
        </Form>
      </Card.Body>
    </Card>
  );
};

export default CustomerForm;
