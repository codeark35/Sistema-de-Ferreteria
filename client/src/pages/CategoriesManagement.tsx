import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Table, Modal, Form, Badge, InputGroup } from 'react-bootstrap';
import { Plus, Edit, Trash2, Search, Package, BarChart3, AlertCircle } from 'lucide-react';
import apiService from '../services/api';
import toast from 'react-hot-toast';
import type { Category } from '../types/api';
import { useAuth } from '../contexts/AuthContext';

const CategoriesManagement: React.FC = () => {
  const { user } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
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
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const categoriesData = await apiService.getCategories();
      setCategories(categoriesData);
      
      // Calcular estadísticas
      const total = categoriesData.length;
      const active = categoriesData.filter((cat: Category) => cat.status === 'ACTIVE').length;
      const inactive = total - active;
      
      setStats({ total, active, inactive });
    } catch (error) {
      console.error('Error fetching categories:', error);
      toast.error('Error al cargar las categorías');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingCategory) {
        await apiService.updateCategory(editingCategory.id, formData);
        toast.success('Categoría actualizada exitosamente');
      } else {
        await apiService.createCategory(formData);
        toast.success('Categoría creada exitosamente');
      }
      
      fetchCategories();
      handleCloseModal();
    } catch (error: unknown) {
      console.error('Error saving category:', error);
      toast.error('Error al guardar la categoría');
    }
  };

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      description: category.description || '',
      status: category.status,
      entityId: user?.entityId || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (categoryId: string) => {
    if (!window.confirm('¿Está seguro de que desea eliminar esta categoría?')) {
      return;
    }

    try {
      await apiService.deleteCategory(categoryId);
      toast.success('Categoría eliminada exitosamente');
      fetchCategories();
    } catch (error: unknown) {
      console.error('Error deleting category:', error);
      toast.error('Error al eliminar la categoría');
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingCategory(null);
    setFormData({
      name: '',
      description: '',
      status: 'ACTIVE',
      entityId: user?.entityId || ''
    });
  };

  const filteredCategories = categories.filter(category =>
    category.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (category.description && category.description.toLowerCase().includes(searchTerm.toLowerCase()))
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
              <Package className="me-2" size={28} />
              Gestión de Categorías
            </h2>
            <p className="text-muted mb-0">Administra las categorías de productos de tu inventario</p>
          </Col>
          <Col xs="auto">
            <Button 
              variant="primary" 
              onClick={() => setShowModal(true)}
              className="btn-modern"
            >
              <Plus size={20} className="me-2" />
              Nueva Categoría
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
                  <Package size={24} />
                </div>
                <div>
                  <h3 className="mb-0">{stats.total}</h3>
                  <p className="text-muted mb-0">Total de Categorías</p>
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
                  <p className="text-muted mb-0">Categorías Activas</p>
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
                  <p className="text-muted mb-0">Categorías Inactivas</p>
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
                  placeholder="Buscar categorías por nombre o descripción..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </InputGroup>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Categories Table */}
      <Card className="border-0 shadow-sm">
        <Card.Header className="bg-white py-3">
          <h5 className="mb-0">Lista de Categorías</h5>
        </Card.Header>
        <Card.Body className="p-0">
          {filteredCategories.length === 0 ? (
            <div className="text-center py-4">
              <Package size={48} className="text-muted mb-3" />
              <p className="text-muted">No se encontraron categorías</p>
            </div>
          ) : (
            <Table hover responsive className="mb-0">
              <thead className="table-light">
                <tr>
                  <th>Categoría</th>
                  <th>Descripción</th>
                  <th>Productos</th>
                  <th>Estado</th>
                  <th>Fecha de Creación</th>
                  <th className="text-center">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filteredCategories.map((category) => (
                  <tr key={category.id}>
                    <td>
                      <div className="d-flex align-items-center">
                        <div className="category-icon bg-light rounded p-2 me-3">
                          <Package size={20} className="text-primary" />
                        </div>
                        <strong>{category.name}</strong>
                      </div>
                    </td>
                    <td>
                      <span className="text-muted">
                        {category.description || 'Sin descripción'}
                      </span>
                    </td>
                    <td>
                      <Badge bg="info" className="rounded-pill">
                        0 productos
                      </Badge>
                    </td>
                    <td>
                      <Badge 
                        bg={category.status === 'ACTIVE' ? 'success' : 'secondary'}
                        className="rounded-pill"
                      >
                        {category.status === 'ACTIVE' ? 'Activa' : 'Inactiva'}
                      </Badge>
                    </td>
                    <td className="text-muted">
                      {new Date(category.createdAt).toLocaleDateString()}
                    </td>
                    <td>
                      <div className="d-flex justify-content-center gap-2">
                        <Button
                          variant="outline-primary"
                          size="sm"
                          onClick={() => handleEdit(category)}
                          className="btn-action"
                        >
                          <Edit size={16} />
                        </Button>
                        <Button
                          variant="outline-danger"
                          size="sm"
                          onClick={() => handleDelete(category.id)}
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

      {/* Modal for Create/Edit Category */}
      <Modal show={showModal} onHide={handleCloseModal}>
        <Modal.Header closeButton>
          <Modal.Title>
            {editingCategory ? 'Editar Categoría' : 'Nueva Categoría'}
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Nombre de la Categoría *</Form.Label>
              <Form.Control
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                placeholder="Ej: Herramientas, Materiales, etc."
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Descripción</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Descripción opcional de la categoría"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Check
                type="checkbox"
                label="Categoría activa"
                checked={formData.status === 'ACTIVE'}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  status: e.target.checked ? 'ACTIVE' : 'INACTIVE' 
                })}
              />
              <Form.Text className="text-muted">
                Las categorías inactivas no aparecerán en los formularios de productos
              </Form.Text>
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleCloseModal}>
              Cancelar
            </Button>
            <Button variant="primary" type="submit">
              {editingCategory ? 'Actualizar' : 'Crear'} Categoría
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
};

export default CategoriesManagement;
