import React, { useState } from 'react';
import { Form, Button, Modal, ListGroup, Spinner } from 'react-bootstrap';
import { X } from 'lucide-react';
import type { Customer } from '../../types/api';

interface CustomerSelectorProps {
  selectedCustomerId: string;
  selectedCustomerName: string;
  onSelectCustomer: (id: string, name: string) => void;
}

const CustomerSelector: React.FC<CustomerSelectorProps> = ({ 
  selectedCustomerId,
  selectedCustomerName,
  onSelectCustomer
}) => {
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(false);

  const handleOpenModal = () => {
    setShowModal(true);
    setSearchTerm('');
    // Cargar clientes recientes o frecuentes para mostrarlos por defecto
    loadRecentCustomers();
  };

  const handleCloseModal = () => {
    setShowModal(false);
  };

  const loadRecentCustomers = () => {
    // Simulación de carga de clientes recientes
    // En una implementación real, esto debería hacer una petición a la API
    setLoading(true);
    setTimeout(() => {
      setCustomers([
        { id: '1', code: 'C-1001', firstName: 'Juan', lastName: 'Pérez', type: 'INDIVIDUAL' } as Customer,
        { id: '2', code: 'C-1002', businessName: 'Ferretería Los Hermanos', type: 'BUSINESS' } as Customer,
        { id: '3', code: 'C-1003', firstName: 'Ana', lastName: 'Gómez', type: 'INDIVIDUAL' } as Customer,
      ]);
      setLoading(false);
    }, 500);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;
    
    // Simulación de búsqueda
    // En una implementación real, esto debería hacer una petición a la API
    setLoading(true);
    setTimeout(() => {
      const filteredCustomers = [
        { id: '1', code: 'C-1001', firstName: 'Juan', lastName: 'Pérez', type: 'INDIVIDUAL' } as Customer,
        { id: '2', code: 'C-1002', businessName: 'Ferretería Los Hermanos', type: 'BUSINESS' } as Customer,
        { id: '3', code: 'C-1003', firstName: 'Ana', lastName: 'Gómez', type: 'INDIVIDUAL' } as Customer,
        { id: '4', code: 'C-1004', firstName: 'María', lastName: 'López', type: 'INDIVIDUAL' } as Customer,
      ].filter(customer => {
        const searchTermLower = searchTerm.toLowerCase();
        if (customer.type === 'INDIVIDUAL') {
          return (
            customer.firstName?.toLowerCase().includes(searchTermLower) ||
            customer.lastName?.toLowerCase().includes(searchTermLower) ||
            customer.code.toLowerCase().includes(searchTermLower)
          );
        } else {
          return (
            customer.businessName?.toLowerCase().includes(searchTermLower) ||
            customer.code.toLowerCase().includes(searchTermLower)
          );
        }
      });
      
      setCustomers(filteredCustomers);
      setLoading(false);
    }, 500);
  };

  const handleSelectCustomer = (id: string, name: string) => {
    onSelectCustomer(id, name);
    handleCloseModal();
  };

  const handleClearCustomer = () => {
    onSelectCustomer('', 'Cliente Mostrador');
  };

  const getCustomerDisplayName = (customer: Customer) => {
    if (customer.type === 'INDIVIDUAL') {
      return `${customer.firstName} ${customer.lastName}`;
    } else {
      return customer.businessName || '';
    }
  };

  return (
    <div className="d-flex align-items-center mb-3">
      <div className="me-2">Cliente:</div>
      {selectedCustomerId ? (
        <div className="d-flex align-items-center border rounded p-2 flex-grow-1">
          <div className="flex-grow-1">
            <div className="fw-bold">{selectedCustomerName}</div>
            <small className="text-muted">ID: {selectedCustomerId}</small>
          </div>
          <Button 
            variant="light" 
            size="sm" 
            className="ms-2" 
            onClick={handleClearCustomer}
          >
            <X size={16} />
          </Button>
        </div>
      ) : (
        <Button 
          variant="outline-primary" 
          onClick={handleOpenModal} 
          className="flex-grow-1 text-start"
        >
          <div className="d-flex justify-content-between align-items-center">
            <span>{selectedCustomerName}</span>
            <span className="badge bg-light text-dark">Seleccionar</span>
          </div>
        </Button>
      )}

      <Modal show={showModal} onHide={handleCloseModal} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Seleccionar Cliente</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSearch} className="mb-3">
            <Form.Group>
              <Form.Label>Buscar cliente</Form.Label>
              <div className="d-flex">
                <Form.Control
                  type="text"
                  placeholder="Nombre, código o DNI/CUIT"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="me-2"
                />
                <Button 
                  type="submit" 
                  variant="primary"
                  disabled={!searchTerm.trim() || loading}
                >
                  {loading ? (
                    <Spinner animation="border" size="sm" />
                  ) : 'Buscar'}
                </Button>
              </div>
            </Form.Group>
          </Form>

          <div className="mt-3">
            {loading ? (
              <div className="text-center p-3">
                <Spinner animation="border" />
              </div>
            ) : (
              <>
                <h6>Resultados</h6>
                {customers.length === 0 ? (
                  <p className="text-muted">No se encontraron clientes</p>
                ) : (
                  <ListGroup>
                    {customers.map(customer => (
                      <ListGroup.Item 
                        key={customer.id}
                        action
                        onClick={() => handleSelectCustomer(
                          customer.id, 
                          getCustomerDisplayName(customer)
                        )}
                      >
                        <div className="d-flex justify-content-between align-items-center">
                          <div>
                            <div className="fw-bold">{getCustomerDisplayName(customer)}</div>
                            <small className="text-muted">{customer.code}</small>
                          </div>
                          <Button 
                            size="sm" 
                            variant="outline-primary"
                          >
                            Seleccionar
                          </Button>
                        </div>
                      </ListGroup.Item>
                    ))}
                  </ListGroup>
                )}
              </>
            )}
          </div>

          <div className="border-top mt-4 pt-3">
            <Button 
              variant="outline-secondary" 
              onClick={() => handleSelectCustomer('', 'Cliente Mostrador')}
            >
              Cliente Mostrador
            </Button>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleCloseModal}>
            Cerrar
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default CustomerSelector;
