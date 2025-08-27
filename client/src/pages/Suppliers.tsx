import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Button, Form, Spinner, Alert, Badge, InputGroup } from 'react-bootstrap';
import { Truck, Plus, Edit, Trash2, Phone, Mail, Search, Filter, Grid, List, Building, Users, MapPin, CheckCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import apiService from '../services/api';
import type { Supplier } from '../types/api';

const Suppliers: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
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
      console.log(location.state.message);
      navigate(location.pathname, { replace: true });
    }
  }, [location.state, navigate, location.pathname]);

  // Cargar proveedores al montar el componente
  useEffect(() => {
    const loadSuppliers = async () => {
      try {
        setLoading(true);
        const response = await apiService.getSuppliers({
          page,
          limit: itemsPerPage,
          search: searchTerm
        });
        
        setSuppliers(response.items);
        setTotalPages(response.meta.totalPages);
        setTotalItems(response.meta.totalItems);
        setLoading(false);
      } catch (err) {
        console.error('Error loading suppliers:', err);
        setError('Error al cargar los proveedores');
        setLoading(false);
      }
    };
    
    loadSuppliers();
  }, [page, searchTerm]);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setPage(1);
  };

  // Filtrar proveedores basado en el término de búsqueda
  const filteredSuppliers = suppliers.filter(supplier => {
    if (!searchTerm) return true;
    
    const searchLower = searchTerm.toLowerCase();
    return (
      supplier.name.toLowerCase().includes(searchLower) ||
      (supplier.businessName && supplier.businessName.toLowerCase().includes(searchLower)) ||
      (supplier.email && supplier.email.toLowerCase().includes(searchLower)) ||
      (supplier.phone && supplier.phone.toLowerCase().includes(searchLower)) ||
      (supplier.contactPerson && supplier.contactPerson.toLowerCase().includes(searchLower)) ||
      (supplier.city && supplier.city.toLowerCase().includes(searchLower))
    );
  });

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

  const handleEditSupplier = (supplierId: string) => {
    navigate(`/suppliers/${supplierId}/edit`);
  };

  const handleNewSupplier = () => {
    navigate('/suppliers/new');
  };

  const handleDeleteSupplier = async (id: string) => {
    if (window.confirm('¿Está seguro que desea eliminar este proveedor?')) {
      try {
        await apiService.deleteSupplier(id);
        
        // Recargar la lista después de eliminar
        const response = await apiService.getSuppliers({
          page,
          limit: itemsPerPage,
          search: searchTerm
        });
        
        setSuppliers(response.items);
        setTotalPages(response.meta.totalPages);
        setTotalItems(response.meta.totalItems);
      } catch (err) {
        console.error('Error deleting supplier:', err);
        setError('Error al eliminar el proveedor');
      }
    }
  };

  return (
    <Container fluid className="py-4">
      {/* Header Moderno */}
      <div className="dashboard-header mb-4">
        <Row className="align-items-center">
          <Col>
            <h2 className="mb-1">
              <Truck className="me-3" size={32} />
              Gestión de Proveedores
            </h2>
            <p className="mb-0">Administra tu red de proveedores y distribuidores</p>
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
                onClick={handleNewSupplier}
                className="modern-btn-primary"
              >
                <Plus size={16} className="me-1" /> Nuevo Proveedor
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
                <Truck size={24} />
              </div>
              <div className="flex-grow-1">
                <div className="stat-label">Total Proveedores</div>
                <div className="stat-value">{totalItems}</div>
                <div className="stat-change text-info">
                  <Building size={14} className="me-1" />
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
                <CheckCircle size={24} />
              </div>
              <div className="flex-grow-1">
                <div className="stat-label">Activos</div>
                <div className="stat-value">{suppliers.length}</div>
                <div className="stat-change text-success">
                  <CheckCircle size={14} className="me-1" />
                  Disponibles
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col md={6} lg={3}>
          <Card className="stat-card stat-card-info h-100">
            <Card.Body className="d-flex align-items-center">
              <div className="stat-icon me-3">
                <Users size={24} />
              </div>
              <div className="flex-grow-1">
                <div className="stat-label">Con Contacto</div>
                <div className="stat-value">{suppliers.filter(s => s.contactPerson).length}</div>
                <div className="stat-change text-info">
                  <Users size={14} className="me-1" />
                  Responsables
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
                <div className="stat-value">{suppliers.filter(s => s.address).length}</div>
                <div className="stat-change text-warning">
                  <MapPin size={14} className="me-1" />
                  Ubicaciones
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
                  <Form.Label>Buscar proveedores</Form.Label>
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
              <Truck size={20} className="me-2" />
              Lista de Proveedores
            </h5>
            <p className="card-subtitle">
              {totalItems} proveedores encontrados {searchTerm && `para "${searchTerm}"`}
            </p>
          </div>
          <div className="d-flex gap-2">
            <Badge bg="primary" className="fs-6">
              Página {page} de {totalPages}
            </Badge>
          </div>
        </Card.Header>
        <Card.Body className="p-0">
          {loading ? (
            <div className="text-center py-5">
              <Spinner animation="border" role="status">
                <span className="visually-hidden">Cargando...</span>
              </Spinner>
            </div>
          ) : viewMode === 'table' ? (
            <div className="table-responsive">
              <Table className="modern-table mb-0" hover>
                <thead>
                  <tr>
                    <th style={{ width: '25%' }}>
                      <div className="d-flex align-items-center">
                        <Building size={16} className="me-2 text-muted" />
                        Proveedor
                      </div>
                    </th>
                    <th style={{ width: '20%' }}>
                      <div className="d-flex align-items-center">
                        <Mail size={16} className="me-2 text-muted" />
                        Contacto
                      </div>
                    </th>
                    <th style={{ width: '20%' }}>
                      <div className="d-flex align-items-center">
                        <Users size={16} className="me-2 text-muted" />
                        Responsable
                      </div>
                    </th>
                    <th style={{ width: '15%' }}>
                      <div className="d-flex align-items-center">
                        <MapPin size={16} className="me-2 text-muted" />
                        Ubicación
                      </div>
                    </th>
                    <th style={{ width: '10%' }}>
                      <div className="d-flex align-items-center">
                        <CheckCircle size={16} className="me-2 text-muted" />
                        Estado
                      </div>
                    </th>
                    <th style={{ width: '10%' }} className="text-center">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSuppliers.map((supplier) => (
                    <tr key={supplier.id} className="table-row-hover">
                      <td>
                        <div className="d-flex align-items-center">
                          <div className="product-avatar me-3">
                            <Building size={20} />
                          </div>
                          <div>
                            <div className="fw-semibold text-truncate" style={{ maxWidth: '200px' }}>
                              {supplier.name}
                            </div>
                            {supplier.businessName && (
                              <small className="text-muted text-truncate d-block" style={{ maxWidth: '200px' }}>
                                {supplier.businessName}
                              </small>
                            )}
                            {supplier.taxId && (
                              <small className="text-muted">
                                RIF: {supplier.taxId}
                              </small>
                            )}
                          </div>
                        </div>
                      </td>
                      <td>
                        <div>
                          {supplier.email && (
                            <div className="d-flex align-items-center mb-1">
                              <Mail size={14} className="me-2 text-muted" />
                              <small className="text-truncate" style={{ maxWidth: '150px' }}>
                                {supplier.email}
                              </small>
                            </div>
                          )}
                          {supplier.phone && (
                            <div className="d-flex align-items-center">
                              <Phone size={14} className="me-2 text-muted" />
                              <small>{supplier.phone}</small>
                            </div>
                          )}
                        </div>
                      </td>
                      <td>
                        {supplier.contactPerson ? (
                          <div className="d-flex align-items-center">
                            <Users size={14} className="me-2 text-muted" />
                            <span className="text-truncate" style={{ maxWidth: '120px' }}>
                              {supplier.contactPerson}
                            </span>
                          </div>
                        ) : (
                          <span className="text-muted">-</span>
                        )}
                      </td>
                      <td>
                        {supplier.city ? (
                          <div className="d-flex align-items-center">
                            <MapPin size={14} className="me-2 text-muted" />
                            <div>
                              <div className="text-truncate" style={{ maxWidth: '100px' }}>
                                {supplier.city}
                              </div>
                              {supplier.address && (
                                <small className="text-muted text-truncate d-block" style={{ maxWidth: '100px' }}>
                                  {supplier.address}
                                </small>
                              )}
                            </div>
                          </div>
                        ) : (
                          <span className="text-muted">-</span>
                        )}
                      </td>
                      <td>
                        <Badge 
                          bg={supplier.status === 'ACTIVE' ? 'success' : 'danger'}
                          className="status-badge"
                        >
                          {supplier.status === 'ACTIVE' ? 'Activo' : 'Inactivo'}
                        </Badge>
                      </td>
                      <td>
                        <div className="d-flex justify-content-center gap-1">
                          <Button
                            variant="outline-primary"
                            size="sm"
                            onClick={() => handleEditSupplier(supplier.id)}
                            className="action-btn"
                          >
                            <Edit size={14} />
                          </Button>
                          <Button
                            variant="outline-danger"
                            size="sm"
                            onClick={() => handleDeleteSupplier(supplier.id)}
                            className="action-btn"
                          >
                            <Trash2 size={14} />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          ) : (
            // Vista de grilla
            <div className="p-4">
              <Row className="g-4">
                {filteredSuppliers.map((supplier) => (
                  <Col key={supplier.id} md={6} lg={4} xl={3}>
                    <Card className="supplier-grid-card h-100">
                      <Card.Body className="d-flex flex-column">
                        <div className="d-flex align-items-start justify-content-between mb-3">
                          <div className="supplier-avatar">
                            <Building size={24} />
                          </div>
                          <Badge 
                            bg={supplier.status === 'ACTIVE' ? 'success' : 'danger'}
                            className="status-badge"
                          >
                            {supplier.status === 'ACTIVE' ? 'Activo' : 'Inactivo'}
                          </Badge>
                        </div>
                        
                        <div className="flex-grow-1">
                          <h6 className="supplier-name text-truncate" title={supplier.name}>
                            {supplier.name}
                          </h6>
                          
                          {supplier.businessName && (
                            <p className="supplier-business text-muted text-truncate mb-2" title={supplier.businessName}>
                              {supplier.businessName}
                            </p>
                          )}

                          <div className="supplier-details mb-3">
                            {supplier.email && (
                              <div className="detail-item">
                                <Mail size={14} className="me-2" />
                                <span className="text-truncate">{supplier.email}</span>
                              </div>
                            )}
                            
                            {supplier.phone && (
                              <div className="detail-item">
                                <Phone size={14} className="me-2" />
                                <span>{supplier.phone}</span>
                              </div>
                            )}
                            
                            {supplier.contactPerson && (
                              <div className="detail-item">
                                <Users size={14} className="me-2" />
                                <span className="text-truncate">{supplier.contactPerson}</span>
                              </div>
                            )}
                            
                            {supplier.city && (
                              <div className="detail-item">
                                <MapPin size={14} className="me-2" />
                                <span className="text-truncate">{supplier.city}</span>
                              </div>
                            )}
                          </div>
                        </div>
                        
                        <div className="supplier-actions">
                          <Button
                            variant="outline-primary"
                            size="sm"
                            onClick={() => handleEditSupplier(supplier.id)}
                            className="me-2 flex-fill"
                          >
                            <Edit size={14} className="me-1" /> Editar
                          </Button>
                          <Button
                            variant="outline-danger"
                            size="sm"
                            onClick={() => handleDeleteSupplier(supplier.id)}
                            className="flex-fill"
                          >
                            <Trash2 size={14} className="me-1" /> Eliminar
                          </Button>
                        </div>
                      </Card.Body>
                    </Card>
                  </Col>
                ))}
              </Row>
            </div>
          )}

          {!loading && filteredSuppliers.length === 0 && (
            <div className="text-center py-5">
              <div className="empty-state">
                <Truck size={48} className="text-muted mb-3" />
                <h5 className="text-muted">No se encontraron proveedores</h5>
                <p className="text-muted mb-4">
                  {searchTerm 
                    ? `No hay proveedores que coincidan con "${searchTerm}"`
                    : 'Aún no tienes proveedores registrados'
                  }
                </p>
                {!searchTerm && (
                  <Button variant="primary" onClick={handleNewSupplier}>
                    <Plus size={16} className="me-1" /> Agregar Primer Proveedor
                  </Button>
                )}
              </div>
            </div>
          )}
        </Card.Body>
      </Card>

      {/* Paginación Moderna */}
      {!loading && filteredSuppliers.length > 0 && (
        <Card className="content-card mt-4">
          <Card.Body className="d-flex justify-content-between align-items-center">
            <div className="pagination-info">
              <span className="text-muted">
                Mostrando {filteredSuppliers.length} de {totalItems} proveedores
              </span>
            </div>
            <div className="pagination-controls d-flex align-items-center gap-2">
              <Button
                variant="outline-primary"
                size="sm"
                onClick={handlePreviousPage}
                disabled={page <= 1}
                className="modern-btn"
              >
                <ChevronLeft size={16} />
              </Button>
              <span className="pagination-current">
                Página {page} de {totalPages}
              </span>
              <Button
                variant="outline-primary"
                size="sm"
                onClick={handleNextPage}
                disabled={page >= totalPages}
                className="modern-btn"
              >
                <ChevronRight size={16} />
              </Button>
            </div>
          </Card.Body>
        </Card>
      )}
    </Container>
  );
};

export default Suppliers;
