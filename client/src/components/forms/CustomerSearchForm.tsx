import React, { useState } from 'react';
import { Form, Button, Card, Row, Col, Spinner, Alert } from 'react-bootstrap';
import apiService from '../../services/api';
import type { Customer } from '../../types/api';

interface CustomerSearchFormProps {
  onSelectCustomer: (customer: Customer) => void;
  onCancel: () => void;
}

const CustomerSearchForm: React.FC<CustomerSearchFormProps> = ({ onSelectCustomer, onCancel }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!searchTerm.trim()) {
      return;
    }
    
    try {
      setLoading(true);
      setError('');
      
      // Realizar búsqueda de clientes
      const response = await apiService.getCustomers({ search: searchTerm, limit: 10 });
      
      if (response.items && response.items.length > 0) {
        setCustomers(response.items);
      } else {
        setCustomers([]);
        setError('No se encontraron clientes con ese criterio de búsqueda');
      }
      
      setLoading(false);
    } catch (error) {
      setLoading(false);
      console.error('Error al buscar clientes:', error);
      setError('Error al buscar clientes');
    }
  };

  const handleSelect = (customer: Customer) => {
    onSelectCustomer(customer);
  };

  // Función para mostrar el nombre del cliente según su tipo
  const getCustomerDisplayName = (customer: Customer) => {
    if (customer.type === 'INDIVIDUAL') {
      return `${customer.firstName} ${customer.lastName}`;
    } else {
      return customer.businessName;
    }
  };

  return (
    <Card className="shadow mb-4">
      <Card.Header className="py-3">
        <h6 className="m-0 font-weight-bold">Buscar Cliente</h6>
      </Card.Header>
      <Card.Body>
        {error && (
          <Alert variant="danger" onClose={() => setError('')} dismissible>
            {error}
          </Alert>
        )}

        <Form onSubmit={handleSearch}>
          <Row className="mb-3">
            <Col>
              <Form.Group>
                <Form.Label>Buscar por Nombre, Código o CUIT/DNI</Form.Label>
                <div className="d-flex">
                  <Form.Control
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Ingrese término de búsqueda"
                    className="me-2"
                  />
                  <Button 
                    variant="primary" 
                    type="submit"
                    disabled={loading || !searchTerm.trim()}
                  >
                    {loading ? (
                      <Spinner animation="border" size="sm" />
                    ) : (
                      'Buscar'
                    )}
                  </Button>
                </div>
              </Form.Group>
            </Col>
          </Row>
        </Form>

        {customers.length > 0 && (
          <>
            <h6 className="mt-4 mb-3">Resultados de la búsqueda</h6>
            <div className="table-responsive">
              <table className="table table-hover">
                <thead>
                  <tr>
                    <th>Código</th>
                    <th>Nombre/Empresa</th>
                    <th>CUIT/DNI</th>
                    <th>Contacto</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map(customer => (
                    <tr key={customer.id}>
                      <td>{customer.code}</td>
                      <td>{getCustomerDisplayName(customer)}</td>
                      <td>{customer.taxId || '-'}</td>
                      <td>
                        {customer.email || customer.phone || customer.mobile || '-'}
                      </td>
                      <td>
                        <Button 
                          variant="outline-primary" 
                          size="sm"
                          onClick={() => handleSelect(customer)}
                        >
                          Seleccionar
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        <div className="d-flex justify-content-end mt-4">
          <Button 
            variant="outline-secondary" 
            onClick={onCancel}
          >
            Cancelar
          </Button>
        </div>
      </Card.Body>
    </Card>
  );
};

export default CustomerSearchForm;
