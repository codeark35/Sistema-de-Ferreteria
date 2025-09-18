import React, { useState, useEffect } from 'react';
import { Modal, Button, Form, Row, Col, Spinner } from 'react-bootstrap';
import { User, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import apiService from '../services/api-admin';
import type { Entity } from '../types/api';

interface CreateUserFormProps {
  show: boolean;
  onHide: () => void;
  onSuccess: () => void;
}

const CreateUserForm: React.FC<CreateUserFormProps> = ({
  show,
  onHide,
  onSuccess
}) => {
  const { user: currentUser } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    firstName: '',
    lastName: '',
    password: '',
    role: 'employee' as 'admin' | 'manager' | 'employee',
    phone: '',
    position: '',
    entityId: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [entities, setEntities] = useState<Entity[]>([]);
  const [error, setError] = useState('');



  // Determinar si el usuario actual es admin o manager
  const isAdmin = currentUser?.role === 'admin';
  const isManager = currentUser?.role === 'manager';

  useEffect(() => {
    if (show) {
      // Para managers, asignar automáticamente su entidad
      if (isManager && currentUser?.entityId) {
        setFormData(prev => ({
          ...prev,
          entityId: currentUser.entityId
        }));
      }
      
      // Solo cargar entidades si es admin
      if (isAdmin) {
        loadEntities();
      }
    }
  }, [show, isAdmin, isManager, currentUser]);

  const loadEntities = async () => {
    try {
      const response = await apiService.getEntities();
      setEntities(response.items);
    } catch (err) {
      console.error('Error loading entities:', err);
    }
  };

  const generatePassword = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
    let password = '';
    for (let i = 0; i < 12; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setFormData(prev => ({ ...prev, password }));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };



  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.firstName.trim() || !formData.lastName.trim() || !formData.email.trim() || !formData.password.trim()) {
      setError('Nombre, apellido, email y contraseña son requeridos');
      return;
    }

    // Para admins, validar que haya seleccionado una entidad
    if (isAdmin && !formData.entityId) {
      setError('Debe seleccionar una entidad');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const userData = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        password: formData.password,
        role: formData.role,
        phone: formData.phone,
        position: formData.position,
        entityId: isManager ? currentUser!.entityId : formData.entityId
      };
      await apiService.createUser(userData);
      setFormData({
        email: '',
        firstName: '',
        lastName: '',
        password: '',
        role: 'employee',
        phone: '',
        position: '',
        entityId: isManager ? currentUser!.entityId : ''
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
        
        let errorMessage = 'Error al crear el usuario';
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
        setError('Error al crear el usuario');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (!loading) {
      setFormData({
        email: '',
        firstName: '',
        lastName: '',
        password: '',
        role: 'employee',
        phone: '',
        position: '',
        entityId: ''
      });
      setError('');
      onHide();
    }
  };

  return (
    <Modal show={show} onHide={handleClose} centered size="lg">
      <Modal.Header className="bg-primary text-white">
        <div className="d-flex align-items-center">
          <User className="me-2" size={24} />
          <Modal.Title>Crear Nuevo Usuario</Modal.Title>
        </div>
        <Button 
          variant="link" 
          className="text-white p-0 border-0"
          onClick={handleClose}
          disabled={loading}
        >
          ×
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
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleInputChange}
                  placeholder="Nombre"
                  required
                  disabled={loading}
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group>
                <Form.Label className="fw-semibold">
                  Apellido <span className="text-danger">*</span>
                </Form.Label>
                <Form.Control
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleInputChange}
                  placeholder="Apellido"
                  required
                  disabled={loading}
                />
              </Form.Group>
            </Col>
          </Row>

          <Row className="mb-3">
            <Col md={6}>
              <Form.Group>
                <Form.Label className="fw-semibold">
                  Email <span className="text-danger">*</span>
                </Form.Label>
                <Form.Control
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="correo@ejemplo.com"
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
                <Form.Label className="fw-semibold">
                  Contraseña <span className="text-danger">*</span>
                </Form.Label>
                <div className="position-relative">
                  <Form.Control
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    placeholder="Contraseña"
                    required
                    disabled={loading}
                  />
                  <Button
                    variant="link"
                    className="position-absolute top-50 end-0 translate-middle-y border-0 text-secondary"
                    style={{ zIndex: 5 }}
                    onClick={() => setShowPassword(!showPassword)}
                    disabled={loading}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </Button>
                </div>
                <div className="mt-1">
                  <Button
                    variant="outline-secondary"
                    size="sm"
                    onClick={generatePassword}
                    disabled={loading}
                  >
                    Generar Contraseña
                  </Button>
                </div>
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group>
                <Form.Label className="fw-semibold">Cargo/Posición</Form.Label>
                <Form.Control
                  type="text"
                  name="position"
                  value={formData.position}
                  onChange={handleInputChange}
                  placeholder="Cargo o posición"
                  disabled={loading}
                />
              </Form.Group>
            </Col>
          </Row>

          <Row className="mb-3">
            <Col md={6}>
              <Form.Group>
                <Form.Label className="fw-semibold">Rol</Form.Label>
                <Form.Select
                  name="role"
                  value={formData.role}
                  onChange={handleInputChange}
                  disabled={loading}
                >
                  <option value="employee">Empleado</option>
                  <option value="manager">Gerente</option>
                  <option value="admin">Administrador</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group>
                <Form.Label className="fw-semibold">Entidad</Form.Label>
                <Form.Select
                  name="entityId"
                  value={formData.entityId}
                  onChange={handleInputChange}
                  disabled={loading}
                >
                  <option value="">Seleccionar entidad (opcional)</option>
                  {entities.map(entity => (
                    <option key={entity.id} value={entity.id}>
                      {entity.businessName && entity.businessName !== entity.name 
                        ? `${entity.businessName} - ${entity.name}` 
                        : entity.name}
                    </option>
                  ))}
                </Form.Select>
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
              'Crear Usuario'
            )}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default CreateUserForm;
