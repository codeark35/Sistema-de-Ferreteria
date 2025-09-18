import React, { useState, useEffect } from 'react';
import { Modal, Form, Button, Row, Col, Spinner } from 'react-bootstrap';
import { toast } from 'react-hot-toast';
import apiService from '../services/api-admin';
import type { User, Entity } from '../types/api';

interface EditUserFormProps {
  show: boolean;
  onHide: () => void;
  user: User | null;
  onSuccess: () => void;
}

interface UpdateUserData {
  firstName: string;
  lastName: string;
  email: string;
  role: 'admin' | 'manager' | 'employee';
  phone?: string;
  position?: string;
  entityId: string;
}

const EditUserForm: React.FC<EditUserFormProps> = ({ show, onHide, user, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [entities, setEntities] = useState<Entity[]>([]);
  const [entitiesLoading, setEntitiesLoading] = useState(false);
  const [formData, setFormData] = useState<UpdateUserData>({
    firstName: '',
    lastName: '',
    email: '',
    role: 'employee',
    phone: '',
    position: '',
    entityId: '',
  });

  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.email || '',
        role: (user.role as 'admin' | 'manager' | 'employee') || 'employee',
        phone: user.phone || '',
        position: user.position || '',
        entityId: user.entityId || '',
      });
    }
  }, [user]);

  useEffect(() => {
    if (show) {
      loadEntities();
    }
  }, [show]);

  const loadEntities = async () => {
    setEntitiesLoading(true);
    try {
      const response = await apiService.getEntities({ limit: 100 });
      setEntities(response.items || []);
    } catch (error) {
      console.error('Error al cargar entidades:', error);
      toast.error('Error al cargar las entidades');
    } finally {
      setEntitiesLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    // Validación adicional
    if (!formData.entityId) {
      toast.error('Debes seleccionar una entidad');
      return;
    }

    setLoading(true);
    try {
      // Preparar los datos para la actualización, omitiendo campos vacíos
      const updateData: Partial<UpdateUserData> = {};
      
      if (formData.firstName.trim() !== user.firstName) {
        updateData.firstName = formData.firstName.trim();
      }
      if (formData.lastName.trim() !== user.lastName) {
        updateData.lastName = formData.lastName.trim();
      }
      if (formData.email.trim() !== user.email) {
        updateData.email = formData.email.trim();
      }
      if (formData.role !== user.role) {
        updateData.role = formData.role;
      }
      if (formData.phone?.trim() !== user.phone) {
        updateData.phone = formData.phone?.trim();
      }
      if (formData.position?.trim() !== user.position) {
        updateData.position = formData.position?.trim();
      }
      if (formData.entityId !== user.entityId) {
        updateData.entityId = formData.entityId;
      }

      await apiService.updateUser(user.id, updateData);
      toast.success('Usuario actualizado exitosamente');
      onSuccess();
      onHide();
    } catch (error: unknown) {
      console.error('Error al actualizar usuario:', error);
      let errorMessage = 'Error al actualizar usuario';
      if (error && typeof error === 'object' && 'response' in error) {
        const responseError = error as { response?: { data?: { message?: string } } };
        errorMessage = responseError.response?.data?.message || errorMessage;
      }
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: keyof UpdateUserData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleClose = () => {
    if (!loading) {
      onHide();
    }
  };

  return (
    <Modal show={show} onHide={handleClose} size="lg" backdrop={loading ? 'static' : true}>
      <Modal.Header closeButton={!loading}>
        <Modal.Title>Editar Usuario</Modal.Title>
      </Modal.Header>
      
      <Form onSubmit={handleSubmit}>
        <Modal.Body>
          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Nombre *</Form.Label>
                <Form.Control
                  type="text"
                  value={formData.firstName}
                  onChange={(e) => handleChange('firstName', e.target.value)}
                  required
                  disabled={loading}
                  placeholder="Ingresa el nombre"
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Apellido *</Form.Label>
                <Form.Control
                  type="text"
                  value={formData.lastName}
                  onChange={(e) => handleChange('lastName', e.target.value)}
                  required
                  disabled={loading}
                  placeholder="Ingresa el apellido"
                />
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Email *</Form.Label>
                <Form.Control
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  required
                  disabled={loading}
                  placeholder="usuario@ejemplo.com"
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Rol *</Form.Label>
                <Form.Select
                  value={formData.role}
                  onChange={(e) => handleChange('role', e.target.value)}
                  required
                  disabled={loading}
                >
                  <option value="employee">Empleado</option>
                  <option value="manager">Manager</option>
                  <option value="admin">Administrador</option>
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Teléfono</Form.Label>
                <Form.Control
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  disabled={loading}
                  placeholder="+1234567890"
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Cargo</Form.Label>
                <Form.Control
                  type="text"
                  value={formData.position}
                  onChange={(e) => handleChange('position', e.target.value)}
                  disabled={loading}
                  placeholder="Gerente de Ventas"
                />
              </Form.Group>
            </Col>
          </Row>

          {user && (
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Entidad *</Form.Label>
                  <Form.Select
                    value={formData.entityId}
                    onChange={(e) => handleChange('entityId', e.target.value)}
                    required
                    disabled={loading || entitiesLoading}
                  >
                    <option value="">Selecciona una entidad</option>
                    {entities.map((entity) => (
                      <option key={entity.id} value={entity.id}>
                        {entity.businessName && entity.businessName !== entity.name 
                          ? `${entity.businessName} - ${entity.name}` 
                          : entity.name}
                      </option>
                    ))}
                  </Form.Select>
                  {entitiesLoading && (
                    <Form.Text className="text-muted">
                      <Spinner size="sm" className="me-1" />
                      Cargando entidades...
                    </Form.Text>
                  )}
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Estado</Form.Label>
                  <Form.Control
                    type="text"
                    value={user.status === 'ACTIVE' ? 'Activo' : 'Inactivo'}
                    disabled
                    readOnly
                  />
                  <Form.Text className="text-muted">
                    El estado se gestiona desde otras opciones
                  </Form.Text>
                </Form.Group>
              </Col>
            </Row>
          )}
        </Modal.Body>
        
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose} disabled={loading}>
            Cancelar
          </Button>
          <Button variant="primary" type="submit" disabled={loading}>
            {loading ? (
              <>
                <Spinner animation="border" size="sm" className="me-2" />
                Actualizando...
              </>
            ) : (
              'Actualizar Usuario'
            )}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default EditUserForm;
