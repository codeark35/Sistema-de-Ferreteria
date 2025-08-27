import React, { useState, useEffect } from 'react';
import { Modal, Button, Form, Alert } from 'react-bootstrap';
import apiService from '../services/api-admin';
import type { Entity } from '../types/api';

interface EditEntityFormProps {
  show: boolean;
  onHide: () => void;
  onSuccess: () => void;
  entity: Entity | null;
}

const EditEntityForm: React.FC<EditEntityFormProps> = ({ show, onHide, onSuccess, entity }) => {
  const [formData, setFormData] = useState({
    name: '',
    businessName: '',
    taxId: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
    website: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (entity) {
      setFormData({
        name: entity.name || '',
        businessName: entity.businessName || '',
        taxId: entity.taxId || '',
        email: entity.email || '',
        phone: entity.phone || '',
        address: entity.address || '',
        city: entity.city || '',
        postalCode: entity.postalCode || '',
        website: entity.website || ''
      });
    }
  }, [entity]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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

    if (!entity) {
      setError('No se ha seleccionado una entidad para editar');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await apiService.updateEntity(entity.id, {
        name: formData.name,
        businessName: formData.businessName,
        taxId: formData.taxId,
        email: formData.email,
        phone: formData.phone,
        address: formData.address,
        city: formData.city,
        postalCode: formData.postalCode,
        website: formData.website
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
        
        let errorMessage = 'Error al actualizar la entidad';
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
        setError('Error al actualizar la entidad');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal show={show} onHide={onHide} size="lg">
      <Modal.Header closeButton>
        <Modal.Title>Editar Entidad</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {error && <Alert variant="danger">{error}</Alert>}
        <Form onSubmit={handleSubmit}>
          <div className="row">
            <div className="col-md-6">
              <Form.Group className="mb-3">
                <Form.Label>Nombre *</Form.Label>
                <Form.Control
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Nombre de la entidad"
                  required
                />
              </Form.Group>
            </div>
            <div className="col-md-6">
              <Form.Group className="mb-3">
                <Form.Label>Razón Social</Form.Label>
                <Form.Control
                  type="text"
                  name="businessName"
                  value={formData.businessName}
                  onChange={handleChange}
                  placeholder="Razón social"
                />
              </Form.Group>
            </div>
          </div>

          <div className="row">
            <div className="col-md-6">
              <Form.Group className="mb-3">
                <Form.Label>RUT/NIT</Form.Label>
                <Form.Control
                  type="text"
                  name="taxId"
                  value={formData.taxId}
                  onChange={handleChange}
                  placeholder="RUT/NIT"
                />
              </Form.Group>
            </div>
            <div className="col-md-6">
              <Form.Group className="mb-3">
                <Form.Label>Email</Form.Label>
                <Form.Control
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Email"
                />
              </Form.Group>
            </div>
          </div>

          <div className="row">
            <div className="col-md-6">
              <Form.Group className="mb-3">
                <Form.Label>Teléfono</Form.Label>
                <Form.Control
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Teléfono"
                />
              </Form.Group>
            </div>
            <div className="col-md-6">
              <Form.Group className="mb-3">
                <Form.Label>Sitio Web</Form.Label>
                <Form.Control
                  type="url"
                  name="website"
                  value={formData.website}
                  onChange={handleChange}
                  placeholder="https://www.ejemplo.com"
                />
              </Form.Group>
            </div>
          </div>

          <div className="row">
            <div className="col-md-8">
              <Form.Group className="mb-3">
                <Form.Label>Dirección</Form.Label>
                <Form.Control
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Dirección"
                />
              </Form.Group>
            </div>
            <div className="col-md-4">
              <Form.Group className="mb-3">
                <Form.Label>Ciudad</Form.Label>
                <Form.Control
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  placeholder="Ciudad"
                />
              </Form.Group>
            </div>
          </div>

          <Form.Group className="mb-3">
            <Form.Label>Código Postal</Form.Label>
            <Form.Control
              type="text"
              name="postalCode"
              value={formData.postalCode}
              onChange={handleChange}
              placeholder="Código postal"
              style={{ maxWidth: '200px' }}
            />
          </Form.Group>

          <div className="d-flex justify-content-end gap-2">
            <Button variant="secondary" onClick={onHide} disabled={loading}>
              Cancelar
            </Button>
            <Button variant="primary" type="submit" disabled={loading}>
              {loading ? 'Actualizando...' : 'Actualizar'}
            </Button>
          </div>
        </Form>
      </Modal.Body>
    </Modal>
  );
};

export default EditEntityForm;
