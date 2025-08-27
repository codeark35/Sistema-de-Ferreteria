import React, { useState } from 'react';
import { Form, Button, Card, Spinner, Alert } from 'react-bootstrap';
import apiService from '../../services/api';
import type { Location } from '../../types/api';

interface LocationFormProps {
  initialData?: Partial<Location>;
  onSuccess: (location: Location) => void;
  onCancel: () => void;
}

const LocationForm: React.FC<LocationFormProps> = ({ initialData, onSuccess, onCancel }) => {
  const [formData, setFormData] = useState<Partial<Location>>({
    name: '',
    description: '',
    warehouse: 'PRINCIPAL',
    aisle: '',
    shelf: '',
    level: '',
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
        // Actualizar ubicación existente
        result = await apiService.updateLocation(initialData.id, formData);
      } else {
        // Crear nueva ubicación
        result = await apiService.createLocation(formData as Location);
      }
      
      setLoading(false);
      onSuccess(result);
    } catch (error) {
      setLoading(false);
      console.error('Error al guardar ubicación:', error);
      setError('Error al guardar la ubicación');
    }
  };

  return (
    <Card className="shadow mb-4">
      <Card.Header className="py-3">
        <h6 className="m-0 font-weight-bold">
          {initialData?.id ? 'Editar Ubicación' : 'Nueva Ubicación'}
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
              rows={2}
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Almacén</Form.Label>
            <Form.Control
              type="text"
              name="warehouse"
              value={formData.warehouse || 'PRINCIPAL'}
              onChange={handleChange}
            />
            <Form.Text className="text-muted">
              Por defecto: PRINCIPAL
            </Form.Text>
          </Form.Group>

          <div className="row">
            <div className="col-md-4">
              <Form.Group className="mb-3">
                <Form.Label>Pasillo</Form.Label>
                <Form.Control
                  type="text"
                  name="aisle"
                  value={formData.aisle || ''}
                  onChange={handleChange}
                />
              </Form.Group>
            </div>
            <div className="col-md-4">
              <Form.Group className="mb-3">
                <Form.Label>Estantería</Form.Label>
                <Form.Control
                  type="text"
                  name="shelf"
                  value={formData.shelf || ''}
                  onChange={handleChange}
                />
              </Form.Group>
            </div>
            <div className="col-md-4">
              <Form.Group className="mb-3">
                <Form.Label>Nivel</Form.Label>
                <Form.Control
                  type="text"
                  name="level"
                  value={formData.level || ''}
                  onChange={handleChange}
                />
              </Form.Group>
            </div>
          </div>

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

export default LocationForm;
