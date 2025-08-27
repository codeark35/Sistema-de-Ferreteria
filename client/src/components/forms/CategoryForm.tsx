import React, { useState, useEffect } from 'react';
import { Form, Button, Card, Spinner, Alert } from 'react-bootstrap';
import apiService from '../../services/api';
import type { Category } from '../../types/api';

interface CategoryFormProps {
  initialData?: Partial<Category>;
  onSuccess: (category: Category) => void;
  onCancel: () => void;
}

const CategoryForm: React.FC<CategoryFormProps> = ({ initialData, onSuccess, onCancel }) => {
  const [formData, setFormData] = useState<Partial<Category>>({
    name: '',
    description: '',
    parentId: '',
    status: 'ACTIVE',
    ...initialData
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [parentCategories, setParentCategories] = useState<Category[]>([]);

  useEffect(() => {
    const loadParentCategories = async () => {
      try {
        const categories = await apiService.getCategories();
        if (Array.isArray(categories)) {
          // Excluir la categoría actual para evitar ciclos
          const filteredCategories = initialData?.id 
            ? categories.filter(cat => cat.id !== initialData.id)
            : categories;
          setParentCategories(filteredCategories);
        } else {
          setParentCategories([]);
        }
      } catch (error) {
        console.error('Error al cargar categorías padre:', error);
      }
    };

    loadParentCategories();
  }, [initialData?.id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError('');
      
      let result;
      if (initialData?.id) {
        // Actualizar categoría existente
        result = await apiService.updateCategory(initialData.id, formData);
      } else {
        // Crear nueva categoría
        result = await apiService.createCategory(formData as Category);
      }
      
      setLoading(false);
      onSuccess(result);
    } catch (error) {
      setLoading(false);
      console.error('Error al guardar categoría:', error);
      setError('Error al guardar la categoría');
    }
  };

  return (
    <Card className="shadow mb-4">
      <Card.Header className="py-3">
        <h6 className="m-0 font-weight-bold">
          {initialData?.id ? 'Editar Categoría' : 'Nueva Categoría'}
        </h6>
      </Card.Header>
      <Card.Body>
        {error && (
          <Alert variant="danger" onClose={() => setError('')} dismissible>
            {error}
          </Alert>
        )}

        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3">
            <Form.Label>Nombre <span className="text-danger">*</span></Form.Label>
            <Form.Control
              type="text"
              name="name"
              value={formData.name || ''}
              onChange={handleChange}
              required
              maxLength={100}
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Descripción</Form.Label>
            <Form.Control
              as="textarea"
              name="description"
              value={formData.description || ''}
              onChange={handleChange}
              rows={3}
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Categoría Padre</Form.Label>
            <Form.Select
              name="parentId"
              value={formData.parentId || ''}
              onChange={handleChange}
            >
              <option value="">Ninguna (Categoría Principal)</option>
              {parentCategories.map(category => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </Form.Select>
            <Form.Text className="text-muted">
              Opcional. Seleccione si esta es una subcategoría.
            </Form.Text>
          </Form.Group>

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

          <div className="d-flex justify-content-end">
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
                'Guardar'
              )}
            </Button>
          </div>
        </Form>
      </Card.Body>
    </Card>
  );
};

export default CategoryForm;
