import React, { useState, useEffect } from 'react';
import { Form, Button, Modal, Table, Spinner, Alert } from 'react-bootstrap';
import { Plus, Edit, Trash } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import type { Category } from '../../types/api';

interface CategoriesManagerProps {
  onCategoryCreated?: (category: Category) => void;
  onCategoryUpdated?: (category: Category) => void;
  onCategoryDeleted?: (categoryId: string) => void;
}

const CategoriesManager: React.FC<CategoriesManagerProps> = ({
  onCategoryCreated,
  onCategoryUpdated,
  onCategoryDeleted
}) => {
  const { user } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [parentCategories, setParentCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [parentId, setParentId] = useState<string | undefined>(undefined);

  // Load categories on component mount
  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.getCategories();
      setCategories(response);
      
      // Filter out categories to use as parent options (no nested categories for simplicity)
      const possibleParents = response.filter(cat => !cat.parentId);
      setParentCategories(possibleParents);
    } catch (err) {
      console.error('Error loading categories:', err);
      setError('Error al cargar las categorías. Intente nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  // Open modal for creating a new category
  const handleAddCategory = () => {
    setSelectedCategory(null);
    setName('');
    setDescription('');
    setParentId(undefined);
    setShowModal(true);
  };

  // Open modal for editing an existing category
  const handleEditCategory = (category: Category) => {
    setSelectedCategory(category);
    setName(category.name);
    setDescription(category.description || '');
    setParentId(category.parentId);
    setShowModal(true);
  };

  // Handle form submission (create or update)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);
    setError(null);

    const categoryData = {
      name,
      description: description || undefined,
      parentId: parentId || undefined,
      status: 'ACTIVE' as 'ACTIVE' | 'INACTIVE',
      entityId: user?.entityId || ''
    };

    try {
      if (selectedCategory) {
        // Update existing category
        const updatedCategory = await api.updateCategory(selectedCategory.id, categoryData);
        
        // Update categories list
        setCategories(prev => 
          prev.map(cat => cat.id === selectedCategory.id ? updatedCategory : cat)
        );
        
        if (onCategoryUpdated) {
          onCategoryUpdated(updatedCategory);
        }
      } else {
        // Create new category
        const newCategory = await api.createCategory(categoryData);
        
        // Add new category to list
        setCategories(prev => [...prev, newCategory]);
        
        if (onCategoryCreated) {
          onCategoryCreated(newCategory);
        }

        // If this is a top level category, add it to parent options
        if (!newCategory.parentId) {
          setParentCategories(prev => [...prev, newCategory]);
        }
      }

      // Close modal and reset form
      setShowModal(false);
      setName('');
      setDescription('');
      setParentId(undefined);
      setSelectedCategory(null);
    } catch (err) {
      console.error('Error saving category:', err);
      setError('Error al guardar la categoría. Verifique los datos e intente nuevamente.');
    } finally {
      setFormLoading(false);
    }
  };

  // Handle category deletion
  const handleDeleteCategory = async (categoryId: string) => {
    if (!window.confirm('¿Está seguro que desea eliminar esta categoría?')) {
      return;
    }

    try {
      await api.deleteCategory(categoryId);
      
      // Remove category from lists
      setCategories(prev => prev.filter(cat => cat.id !== categoryId));
      setParentCategories(prev => prev.filter(cat => cat.id !== categoryId));
      
      if (onCategoryDeleted) {
        onCategoryDeleted(categoryId);
      }
    } catch (err) {
      console.error('Error deleting category:', err);
      alert('Error al eliminar la categoría. Es posible que tenga subcategorías o productos asociados.');
    }
  };

  // Close modal and reset form
  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedCategory(null);
    setError(null);
  };

  // Get parent category name by id
  const getParentCategoryName = (parentId?: string) => {
    if (!parentId) return '-';
    const parent = categories.find(cat => cat.id === parentId);
    return parent ? parent.name : '-';
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3>Gestión de Categorías</h3>
        <Button variant="primary" onClick={handleAddCategory}>
          <Plus size={16} className="me-1" /> Nueva Categoría
        </Button>
      </div>

      {loading ? (
        <div className="text-center p-4">
          <Spinner animation="border" />
        </div>
      ) : categories.length === 0 ? (
        <Alert variant="info">
          No hay categorías registradas. Haga clic en "Nueva Categoría" para agregar una.
        </Alert>
      ) : (
        <Table striped bordered hover responsive>
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Descripción</th>
              <th>Categoría Padre</th>
              <th className="text-center" style={{ width: '150px' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {categories.map(category => (
              <tr key={category.id}>
                <td>{category.name}</td>
                <td>{category.description || '-'}</td>
                <td>{getParentCategoryName(category.parentId)}</td>
                <td className="text-center">
                  <Button 
                    variant="outline-primary" 
                    size="sm" 
                    className="me-2" 
                    onClick={() => handleEditCategory(category)}
                  >
                    <Edit size={16} />
                  </Button>
                  <Button 
                    variant="outline-danger" 
                    size="sm" 
                    onClick={() => handleDeleteCategory(category.id)}
                  >
                    <Trash size={16} />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}

      <Modal show={showModal} onHide={handleCloseModal}>
        <Modal.Header closeButton>
          <Modal.Title>
            {selectedCategory ? 'Editar Categoría' : 'Nueva Categoría'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {error && (
            <Alert variant="danger">{error}</Alert>
          )}
          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Nombre *</Form.Label>
              <Form.Control 
                type="text" 
                value={name} 
                onChange={(e) => setName(e.target.value)}
                placeholder="Nombre de la categoría"
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Descripción</Form.Label>
              <Form.Control 
                as="textarea" 
                rows={3}
                value={description} 
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Descripción de la categoría (opcional)"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Categoría Padre</Form.Label>
              <Form.Select
                value={parentId || ''}
                onChange={(e) => setParentId(e.target.value || undefined)}
              >
                <option value="">Ninguna (Categoría Principal)</option>
                {parentCategories
                  .filter(cat => cat.id !== selectedCategory?.id) // Evitar categorías circulares
                  .map(category => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))
                }
              </Form.Select>
              <Form.Text className="text-muted">
                Seleccione una categoría padre si esta es una subcategoría
              </Form.Text>
            </Form.Group>

            <div className="d-flex justify-content-end gap-2">
              <Button variant="secondary" onClick={handleCloseModal}>
                Cancelar
              </Button>
              <Button variant="primary" type="submit" disabled={formLoading}>
                {formLoading ? (
                  <>
                    <Spinner animation="border" size="sm" className="me-1" />
                    Guardando...
                  </>
                ) : selectedCategory ? 'Actualizar' : 'Crear'}
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default CategoriesManager;
