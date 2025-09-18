import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Table, Modal, Form, Badge, InputGroup } from 'react-bootstrap';
import { Plus, Edit, Trash2, Search, Award, BarChart3, AlertCircle } from 'lucide-react';
import apiService from '../services/api';
import toast from 'react-hot-toast';
import type { Brand } from '../types/api';
import { useAuth } from '../contexts/AuthContext';

const BrandsManagement: React.FC = () => {
  const { user } = useAuth();
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingBrand, setEditingBrand] = useState<Brand | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    status: 'ACTIVE' as 'ACTIVE' | 'INACTIVE',
    entityId: user?.entityId || ''
  });

  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    inactive: 0
  });

  useEffect(() => {
    fetchBrands();
  }, []);

  const fetchBrands = async () => {
    try {
      setLoading(true);
      const brandsData = await apiService.getBrands();
      setBrands(brandsData);
      
      // Calcular estadísticas
      const total = brandsData.length;
      const active = brandsData.filter((brand: Brand) => brand.status === 'ACTIVE').length;
      const inactive = total - active;
      
      setStats({ total, active, inactive });
    } catch (error) {
      console.error('Error fetching brands:', error);
      toast.error('Error al cargar las marcas');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingBrand) {
        await apiService.updateBrand(editingBrand.id, formData);
        toast.success('Marca actualizada exitosamente');
      } else {
        await apiService.createBrand(formData);
        toast.success('Marca creada exitosamente');
      }
      
      fetchBrands();
      handleCloseModal();
    } catch (error: unknown) {
      console.error('Error saving brand:', error);
      toast.error('Error al guardar la marca');
    }
  };

  const handleEdit = (brand: Brand) => {
    setEditingBrand(brand);
    setFormData({
      name: brand.name,
      description: brand.description || '',
      status: brand.status,
      entityId: user?.entityId || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (brandId: string) => {
    if (!window.confirm('¿Está seguro de que desea eliminar esta marca?')) {
      return;
    }

    try {
      await apiService.deleteBrand(brandId);
      toast.success('Marca eliminada exitosamente');
      fetchBrands();
    } catch (error: unknown) {
      console.error('Error deleting brand:', error);
      toast.error('Error al eliminar la marca');
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingBrand(null);
    setFormData({
      name: '',
      description: '',
      status: 'ACTIVE',
      entityId: user?.entityId || ''
    });
  };

  const filteredBrands = brands.filter(brand =>
    brand.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (brand.description && brand.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  if (loading) {
    return (
      <Container className="mt-4">
        <div className="text-center">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Cargando...</span>
          </div>
        </div>
      </Container>
    );
  }

  return (
    <Container fluid className="py-4">
      {/* Header */}
      <div className="dashboard-header mb-4">
        <Row className="align-items-center">
          <Col>
            <h2 className="dashboard-title mb-0">
              <Award className="me-2" size={28} />
              Gestión de Marcas
            </h2>
            <p className="text-muted mb-0">Administra las marcas de productos de tu inventario</p>
          </Col>
          <Col xs="auto">
            <Button 
              variant="primary" 
              onClick={() => setShowModal(true)}
              className="btn-modern"
            >
              <Plus size={20} className="me-2" />
              Nueva Marca
            </Button>
          </Col>
        </Row>
      </div>

      {/* Statistics Cards */}
      <Row className="mb-4">
        <Col md={4}>
          <Card className="stat-card border-0 shadow-sm h-100">
            <Card.Body>
              <div className="d-flex align-items-center">
                <div className="stat-icon bg-primary text-white rounded-circle p-3 me-3">
                  <Award size={24} />
                </div>
                <div>
                  <h3 className="mb-0">{stats.total}</h3>
                  <p className="text-muted mb-0">Total de Marcas</p>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="stat-card border-0 shadow-sm h-100">
            <Card.Body>
              <div className="d-flex align-items-center">
                <div className="stat-icon bg-success text-white rounded-circle p-3 me-3">
                  <BarChart3 size={24} />
                </div>
                <div>
                  <h3 className="mb-0">{stats.active}</h3>
                  <p className="text-muted mb-0">Marcas Activas</p>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="stat-card border-0 shadow-sm h-100">
            <Card.Body>
              <div className="d-flex align-items-center">
                <div className="stat-icon bg-warning text-white rounded-circle p-3 me-3">
                  <AlertCircle size={24} />
                </div>
                <div>
                  <h3 className="mb-0">{stats.inactive}</h3>
                  <p className="text-muted mb-0">Marcas Inactivas</p>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Search and Filters */}
      <Card className="border-0 shadow-sm mb-4">
        <Card.Body>
          <Row>
            <Col md={6}>
              <InputGroup>
                <InputGroup.Text>
                  <Search size={18} />
                </InputGroup.Text>
                <Form.Control
                  type="text"
                  placeholder="Buscar marcas por nombre o descripción..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </InputGroup>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Brands Table */}
      <Card className="border-0 shadow-sm">
        <Card.Header className="bg-white py-3">
          <h5 className="mb-0">Lista de Marcas</h5>
        </Card.Header>
        <Card.Body className="p-0">
          {filteredBrands.length === 0 ? (
            <div className="text-center py-4">
              <Award size={48} className="text-muted mb-3" />
              <p className="text-muted">No se encontraron marcas</p>
            </div>
          ) : (
            <Table hover responsive className="mb-0">
              <thead className="table-light">
                <tr>
                  <th>Marca</th>
                  <th>Descripción</th>
                  <th>Productos</th>
                  <th>Estado</th>
                  <th>Fecha de Creación</th>
                  <th className="text-center">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filteredBrands.map((brand) => (
                  <tr key={brand.id}>
                    <td>
                      <div className="d-flex align-items-center">
                        <div className="brand-icon bg-light rounded p-2 me-3">
                          <Award size={20} className="text-primary" />
                        </div>
                        <strong>{brand.name}</strong>
                      </div>
                    </td>
                    <td>
                      <span className="text-muted">
                        {brand.description || 'Sin descripción'}
                      </span>
                    </td>
                    <td>
                      <Badge bg="info" className="rounded-pill">
                        0 productos
                      </Badge>
                    </td>
                    <td>
                      <Badge 
                        bg={brand.status === 'ACTIVE' ? 'success' : 'secondary'}
                        className="rounded-pill"
                      >
                        {brand.status === 'ACTIVE' ? 'Activa' : 'Inactiva'}
                      </Badge>
                    </td>
                    <td className="text-muted">
                      {new Date(brand.createdAt).toLocaleDateString()}
                    </td>
                    <td>
                      <div className="d-flex justify-content-center gap-2">
                        <Button
                          variant="outline-primary"
                          size="sm"
                          onClick={() => handleEdit(brand)}
                          className="btn-action"
                        >
                          <Edit size={16} />
                        </Button>
                        <Button
                          variant="outline-danger"
                          size="sm"
                          onClick={() => handleDelete(brand.id)}
                          className="btn-action"
                        >
                          <Trash2 size={16} />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card.Body>
      </Card>

      {/* Modal for Create/Edit Brand */}
      <Modal show={showModal} onHide={handleCloseModal}>
        <Modal.Header closeButton>
          <Modal.Title>
            {editingBrand ? 'Editar Marca' : 'Nueva Marca'}
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Nombre de la Marca *</Form.Label>
              <Form.Control
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                placeholder="Ej: DeWalt, Bosch, Stanley, etc."
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Descripción</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Descripción opcional de la marca"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Check
                type="checkbox"
                label="Marca activa"
                checked={formData.status === 'ACTIVE'}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  status: e.target.checked ? 'ACTIVE' : 'INACTIVE' 
                })}
              />
              <Form.Text className="text-muted">
                Las marcas inactivas no aparecerán en los formularios de productos
              </Form.Text>
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleCloseModal}>
              Cancelar
            </Button>
            <Button variant="primary" type="submit">
              {editingBrand ? 'Actualizar' : 'Crear'} Marca
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
};

export default BrandsManagement;
