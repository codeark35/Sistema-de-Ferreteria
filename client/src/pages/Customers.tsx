import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Button, Form, Spinner, Alert, Badge, InputGroup } from 'react-bootstrap';
import { Users, Plus, Edit, Trash2, Phone, Mail, Search, Filter, Grid, List, UserCheck, Building, MapPin } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import apiService from '../services/api';
import type { Customer } from '../types/api';

const Customers: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('table');
  const [showFilters, setShowFilters] = useState(false);
  const itemsPerPage = 10;

  // Mostrar mensaje de éxito si viene del estado de navegación
  useEffect(() => {
    if (location.state?.message) {
      // Aquí podrías usar toast si tienes configurado
      console.log(location.state.message);
      // Limpiar el mensaje del estado
      navigate(location.pathname, { replace: true });
    }
  }, [location.state, navigate, location.pathname]);

  // Cargar clientes al montar el componente
  useEffect(() => {
    loadCustomers();
  }, [page, searchTerm]);

  const loadCustomers = async () => {
    try {
      setLoading(true);
      const response = await apiService.getCustomers({
        page,
        limit: itemsPerPage,
        search: searchTerm
      });
      
      setCustomers(response.items);
      setTotalPages(response.meta.totalPages);
      setTotalItems(response.meta.totalItems);
      setLoading(false);
    } catch (err) {
      console.error('Error loading customers:', err);
      setError('Error al cargar los clientes');
      setLoading(false);
    }
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setPage(1);
  };

  const handlePreviousPage = () => {
    if (page > 1) {
      setPage(page - 1);
    }
  };

  const handleNextPage = () => {
    if (page < totalPages) {
      setPage(page + 1);
    }
  };

  const handleEditCustomer = (customerId: string) => {
    navigate(`/customers/${customerId}/edit`);
  };

  const handleNewCustomer = () => {
    navigate('/customers/new');
  };

  const handleDeleteCustomer = async (id: string) => {
    if (window.confirm('¿Está seguro que desea eliminar este cliente?')) {
      try {
        await apiService.deleteCustomer(id);
        loadCustomers();
      } catch (err) {
        console.error('Error deleting customer:', err);
        setError('Error al eliminar el cliente');
      }
    }
  };

  // const getCustomerName = (customer: Customer): string => {
  //   if (customer.type === 'BUSINESS') {
  //     return customer.businessName || '';
  //   } else {
  //     return `${customer.firstName || ''} ${customer.lastName || ''}`.trim();
  //   }
  // };

  // const getCustomerTypeLabel = (type: string): string => {
  //   switch (type) {
  //     case 'INDIVIDUAL': return 'Particular';
  //     case 'BUSINESS': return 'Empresa';
  //     case 'CONTRACTOR': return 'Contratista';
  //     default: return type;
  //   }
  // };

  return (
    <Container fluid className="py-4">
      {/* Header Moderno */}
      <div className="dashboard-header mb-4">
        <Row className="align-items-center">
          <Col>
            <h2 className="mb-1">
              <Users className="me-3" size={32} />
              Gestión de Clientes
            </h2>
            <p className="mb-0">Administra tu base de datos de clientes</p>
          </Col>
          <Col xs="auto">
            <div className="d-flex gap-2">
              <Button 
                variant="outline-primary" 
                size="sm"
                onClick={() => setViewMode(viewMode === 'grid' ? 'table' : 'grid')}
                className="modern-btn"
              >
                {viewMode === 'grid' ? <List size={16} /> : <Grid size={16} />}
              </Button>
              <Button 
                variant="outline-secondary" 
                size="sm"
                onClick={() => setShowFilters(!showFilters)}
                className="modern-btn"
              >
                <Filter size={16} />
              </Button>
              <Button 
                variant="primary" 
                onClick={handleNewCustomer}
                className="modern-btn-primary"
              >
                <Plus size={16} className="me-1" /> Nuevo Cliente
              </Button>
            </div>
          </Col>
        </Row>
      </div>

      {/* KPI Cards */}
      <Row className="g-4 mb-4">
        <Col md={6} lg={3}>
          <Card className="stat-card stat-card-primary h-100">
            <Card.Body className="d-flex align-items-center">
              <div className="stat-icon me-3">
                <Users size={24} />
              </div>
              <div className="flex-grow-1">
                <div className="stat-label">Total Clientes</div>
                <div className="stat-value">{totalItems}</div>
                <div className="stat-change text-info">
                  <UserCheck size={14} className="me-1" />
                  Registrados
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={6} lg={3}>
          <Card className="stat-card stat-card-success h-100">
            <Card.Body className="d-flex align-items-center">
              <div className="stat-icon me-3">
                <Building size={24} />
              </div>
              <div className="flex-grow-1">
                <div className="stat-label">Empresas</div>
                <div className="stat-value">{customers.filter(c => c.businessName).length}</div>
                <div className="stat-change text-success">
                  <Building size={14} className="me-1" />
                  Corporativos
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col md={6} lg={3}>
          <Card className="stat-card stat-card-info h-100">
            <Card.Body className="d-flex align-items-center">
              <div className="stat-icon me-3">
                <UserCheck size={24} />
              </div>
              <div className="flex-grow-1">
                <div className="stat-label">Particulares</div>
                <div className="stat-value">{customers.filter(c => !c.businessName).length}</div>
                <div className="stat-change text-info">
                  <UserCheck size={14} className="me-1" />
                  Individuales
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col md={6} lg={3}>
          <Card className="stat-card stat-card-warning h-100">
            <Card.Body className="d-flex align-items-center">
              <div className="stat-icon me-3">
                <MapPin size={24} />
              </div>
              <div className="flex-grow-1">
                <div className="stat-label">Con Dirección</div>
                <div className="stat-value">{customers.filter(c => c.address).length}</div>
                <div className="stat-change text-warning">
                  <MapPin size={14} className="me-1" />
                  Completados
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {error && (
        <Alert variant="danger" onClose={() => setError('')} dismissible>
          {error}
        </Alert>
      )}

      {/* Filtros y Búsqueda */}
      {showFilters && (
        <Card className="content-card mb-4">
          <Card.Header>
            <h5 className="card-title mb-0">
              <Filter size={20} className="me-2" />
              Filtros de Búsqueda
            </h5>
          </Card.Header>
          <Card.Body>
            <Row className="g-3">
              <Col md={12}>
                <Form.Group>
                  <Form.Label>Buscar clientes</Form.Label>
                  <InputGroup>
                    <InputGroup.Text>
                      <Search size={16} />
                    </InputGroup.Text>
                    <Form.Control
                      type="search"
                      placeholder="Buscar por nombre, empresa, email o teléfono..."
                      value={searchTerm}
                      onChange={handleSearch}
                      className="modern-input"
                    />
                  </InputGroup>
                </Form.Group>
              </Col>
            </Row>
          </Card.Body>
        </Card>
      )}

      <Card className="content-card">
        <Card.Header className="d-flex justify-content-between align-items-center">
          <div>
            <h5 className="card-title mb-1">
              <Users size={20} className="me-2" />
              Lista de Clientes
            </h5>
            <p className="card-subtitle">
              {totalItems} clientes encontrados {searchTerm && `para "${searchTerm}"`}
            </p>
          </div>
          <div className="d-flex gap-2">
            <Badge bg="primary" className="fs-6">
              Página {page} de {totalPages}
            </Badge>
          </div>
        </Card.Header>
        <Card.Body>
          {loading ? (
            <div className="text-center py-5">
              <Spinner animation="border" variant="primary" />
              <p className="mt-3 text-muted">Cargando clientes...</p>
            </div>
          ) : (
            <>
              {viewMode === 'table' ? (
                <div className="table-responsive">
                  <Table className="modern-table" hover>
                    <thead className="table-header">
                      <tr>
                        <th>Cliente</th>
                        <th>Tipo</th>
                        <th>Contacto</th>
                        <th>Ubicación</th>
                        <th>Estado</th>
                        <th>Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {customers && customers.length > 0 ? (
                        customers.map(customer => (
                          <tr key={customer.id} className="table-row">
                            <td>
                              <div className="customer-info">
                                <div className="customer-name">
                                  {customer.businessName || `${customer.firstName} ${customer.lastName}`}
                                </div>
                                {customer.businessName && (
                                  <small className="text-muted">
                                    {customer.firstName} {customer.lastName}
                                  </small>
                                )}
                                {customer.code && (
                                  <div>
                                    <code className="sku-code">{customer.code}</code>
                                  </div>
                                )}
                              </div>
                            </td>
                            <td>
                              <Badge 
                                bg={customer.businessName ? 'primary' : 'info'} 
                                className="customer-type-badge"
                              >
                                {customer.businessName ? 'Empresa' : 'Particular'}
                              </Badge>
                            </td>
                            <td>
                              <div className="contact-info">
                                {customer.email && (
                                  <div className="contact-item">
                                    <Mail size={14} className="me-1 text-muted" />
                                    <span className="contact-value">{customer.email}</span>
                                  </div>
                                )}
                                {customer.phone && (
                                  <div className="contact-item">
                                    <Phone size={14} className="me-1 text-muted" />
                                    <span className="contact-value">{customer.phone}</span>
                                  </div>
                                )}
                              </div>
                            </td>
                            <td>
                              <div className="location-info">
                                {customer.address ? (
                                  <div className="address-item">
                                    <MapPin size={14} className="me-1 text-muted" />
                                    <span className="address-text">{customer.address.substring(0, 30)}...</span>
                                  </div>
                                ) : (
                                  <span className="text-muted">Sin dirección</span>
                                )}
                              </div>
                            </td>
                            <td>
                              <Badge bg="success" className="status-badge">
                                Activo
                              </Badge>
                            </td>
                            <td>
                              <div className="action-buttons">
                                <Button
                                  variant="outline-primary"
                                  size="sm"
                                  onClick={() => handleEditCustomer(customer.id)}
                                  className="me-1"
                                >
                                  <Edit size={14} />
                                </Button>
                                <Button
                                  variant="outline-danger"
                                  size="sm"
                                  onClick={() => handleDeleteCustomer(customer.id)}
                                >
                                  <Trash2 size={14} />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={6} className="text-center py-5">
                            <Users size={48} className="text-muted mb-3" />
                            <p className="text-muted mb-0">No se encontraron clientes</p>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </Table>
                </div>
              ) : (
                <Row className="g-4">
                  {customers && customers.length > 0 ? (
                    customers.map(customer => (
                      <Col key={customer.id} md={6} lg={4} xl={3}>
                        <Card className="customer-card h-100">
                          <Card.Body>
                            <div className="d-flex justify-content-between align-items-start mb-2">
                              <Badge 
                                bg={customer.businessName ? 'primary' : 'info'} 
                                className="customer-type-badge"
                              >
                                {customer.businessName ? 'Empresa' : 'Particular'}
                              </Badge>
                              <Badge bg="success" className="status-badge">
                                Activo
                              </Badge>
                            </div>
                            
                            <h6 className="customer-name mb-2">
                              {customer.businessName || `${customer.firstName} ${customer.lastName}`}
                            </h6>
                            
                            {customer.businessName && (
                              <p className="customer-contact text-muted small mb-2">
                                {customer.firstName} {customer.lastName}
                              </p>
                            )}
                            
                            {customer.code && (
                              <div className="mb-2">
                                <code className="sku-code">{customer.code}</code>
                              </div>
                            )}
                            
                            <div className="customer-details mb-3">
                              {customer.email && (
                                <div className="detail-row">
                                  <Mail size={14} className="me-1 text-muted" />
                                  <span className="detail-text">{customer.email}</span>
                                </div>
                              )}
                              {customer.phone && (
                                <div className="detail-row">
                                  <Phone size={14} className="me-1 text-muted" />
                                  <span className="detail-text">{customer.phone}</span>
                                </div>
                              )}
                              {customer.address && (
                                <div className="detail-row">
                                  <MapPin size={14} className="me-1 text-muted" />
                                  <span className="detail-text">{customer.address.substring(0, 40)}...</span>
                                </div>
                              )}
                            </div>
                            
                            <div className="action-buttons d-flex gap-2">
                              <Button
                                variant="outline-primary"
                                size="sm"
                                onClick={() => handleEditCustomer(customer.id)}
                                className="flex-grow-1"
                              >
                                <Edit size={14} className="me-1" />
                                Editar
                              </Button>
                              <Button
                                variant="outline-danger"
                                size="sm"
                                onClick={() => handleDeleteCustomer(customer.id)}
                              >
                                <Trash2 size={14} />
                              </Button>
                            </div>
                          </Card.Body>
                        </Card>
                      </Col>
                    ))
                  ) : (
                    <Col xs={12}>
                      <div className="text-center py-5">
                        <Users size={48} className="text-muted mb-3" />
                        <p className="text-muted mb-0">No se encontraron clientes</p>
                      </div>
                    </Col>
                  )}
                </Row>
              )}
              
              {/* Paginación */}
              <div className="d-flex justify-content-between align-items-center mt-4">
                <div className="pagination-info">
                  Mostrando {customers.length} de {totalItems} clientes
                </div>
                <div className="pagination-controls">
                  <Button
                    variant="outline-primary"
                    size="sm"
                    onClick={handlePreviousPage}
                    disabled={page <= 1}
                    className="me-2"
                  >
                    Anterior
                  </Button>
                  <span className="pagination-current">
                    Página {page} de {totalPages}
                  </span>
                  <Button
                    variant="outline-primary"
                    size="sm"
                    onClick={handleNextPage}
                    disabled={page >= totalPages}
                    className="ms-2"
                  >
                    Siguiente
                  </Button>
                </div>
              </div>
            </>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
};

export default Customers;
