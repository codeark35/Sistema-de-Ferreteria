import React, { useState } from 'react';
import { Form, Button, Card, Spinner, Alert } from 'react-bootstrap';
import apiService from '../../services/api';
import type { Brand } from '../../types/api';

interface BrandFormProps {
  initialData?: Partial<Brand>;
  onSuccess: (brand: Brand) => void;
  onCancel: () => void;
}

const BrandForm: React.FC<BrandFormProps> = ({ initialData, onSuccess, onCancel }) => {
  const [formData, setFormData] = useState<Partial<Brand>>({
    name: '',
    status: 'ACTIVE',
    ...initialData
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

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
        // Actualizar marca existente
        result = await apiService.updateBrand(initialData.id, formData);
      } else {
        // Crear nueva marca
        result = await apiService.createBrand(formData as Brand);
      }
      
      setLoading(false);
      onSuccess(result);
    } catch (error) {
      setLoading(false);
      console.error('Error al guardar marca:', error);
      setError('Error al guardar la marca');
    }
  };

  return (
    <Card className="shadow mb-4">
      <Card.Header className="py-3">
        <h6 className="m-0 font-weight-bold">
          {initialData?.id ? 'Editar Marca' : 'Nueva Marca'}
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

export default BrandForm;
