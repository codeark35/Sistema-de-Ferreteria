import React, { useState } from 'react';
import { Modal, Button, Form, Row, Col, Spinner } from 'react-bootstrap';
import { Building2, X } from 'lucide-react';
import apiService from '../services/api-admin';

interface CreateEntityFormProps {
  show: boolean;
  onHide: () => void;
  onSuccess: () => void;
}

export const CreateEntityForm: React.FC<CreateEntityFormProps> = ({
  show,
  onHide,
  onSuccess
}) => {
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    phone: '',
    email: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setError('El nombre es requerido');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await apiService.createEntity(formData);
      setFormData({
        name: '',
        address: '',
        phone: '',
        email: ''
      });
      onSuccess();
      onHide();
    } catch (err: unknown) {
      if (err instanceof Error && 'response' in err) {
        const axiosError = err as Error & { 
          response?: { 
            data?: { 
              message?: string | string[]; 
              error?: string; 
            } 
          } 
        };
        
        let errorMessage = 'Error al crear la entidad';
        if (axiosError.response?.data?.message) {
          if (Array.isArray(axiosError.response.data.message)) {
            errorMessage = axiosError.response.data.message.join(', ');
          } else {
            errorMessage = axiosError.response.data.message;
          }
        } else if (axiosError.response?.data?.error) {
          errorMessage = axiosError.response.data.error;
        }
        
        setError(errorMessage);
      } else {
        setError('Error al crear la entidad');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (!loading) {
      setFormData({
        name: '',
        address: '',
        phone: '',
        email: ''
      });
      setError('');
      onHide();
    }
  };

  return (
    <Modal show={show} onHide={handleClose} centered size="lg">
      <Modal.Header className="bg-primary text-white">
        <div className="d-flex align-items-center">
          <Building2 className="me-2" size={24} />
          <Modal.Title>Crear Nueva Entidad</Modal.Title>
        </div>
        <Button 
          variant="link" 
          className="text-white p-0 border-0"
          onClick={handleClose}
          disabled={loading}
        >
          <X size={24} />
        </Button>
      </Modal.Header>

      <Form onSubmit={handleSubmit}>
        <Modal.Body className="p-4">
          {error && (
            <div className="alert alert-danger mb-3">
              {error}
            </div>
          )}

          <Row className="mb-3">
            <Col md={6}>
              <Form.Group>
                <Form.Label className="fw-semibold">
                  Nombre <span className="text-danger">*</span>
                </Form.Label>
                <Form.Control
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Nombre de la entidad"
                  required
                  disabled={loading}
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group>
                <Form.Label className="fw-semibold">Teléfono</Form.Label>
                <Form.Control
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="Número de teléfono"
                  disabled={loading}
                />
              </Form.Group>
            </Col>
          </Row>

          <Row className="mb-3">
            <Col md={6}>
              <Form.Group>
                <Form.Label className="fw-semibold">Email</Form.Label>
                <Form.Control
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="correo@ejemplo.com"
                  disabled={loading}
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group>
                <Form.Label className="fw-semibold">Dirección</Form.Label>
                <Form.Control
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  placeholder="Dirección completa"
                  disabled={loading}
                />
              </Form.Group>
            </Col>
          </Row>
        </Modal.Body>

        <Modal.Footer className="border-top">
          <Button 
            variant="secondary" 
            onClick={handleClose}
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
                <Spinner
                  as="span"
                  animation="border"
                  size="sm"
                  role="status"
                  aria-hidden="true"
                  className="me-2"
                />
                Creando...
              </>
            ) : (
              'Crear Entidad'
            )}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};
