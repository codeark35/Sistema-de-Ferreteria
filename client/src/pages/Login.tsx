import React, { useState } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, Spinner, InputGroup} from 'react-bootstrap';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-hot-toast';
import apiService from '../services/api';
import { User, ShoppingBag, ArrowRight, CheckCircle, Eye, EyeOff } from 'lucide-react';

// Componente personalizado para campos de contraseña
const PasswordInput: React.FC<{
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  required?: boolean;
  disabled?: boolean;
  showPassword: boolean;
  onToggleShow: () => void;
}> = ({ value, onChange, placeholder, required = false, disabled = false, showPassword, onToggleShow }) => {
  const [isFocused, setIsFocused] = useState(false);
  
  return (
    <InputGroup className={isFocused ? 'shadow-sm' : ''} style={{ transition: 'box-shadow 0.2s ease' }}>
      <Form.Control
        type={showPassword ? "text" : "password"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        className="border-0 bg-light"
        style={{ 
          borderRadius: '10px 0 0 10px', 
          padding: '12px 16px',
          outline: 'none',
          boxShadow: 'none'
        }}
      />
      <Button
        variant="light"
        type="button"
        onClick={onToggleShow}
        disabled={disabled}
        className="border-0 bg-light d-flex align-items-center justify-content-center"
        style={{ 
          borderRadius: '0 10px 10px 0', 
          padding: '12px 16px',
          borderLeft: '1px solid #dee2e6',
          minWidth: '50px',
          color: showPassword ? '#495057' : '#6c757d',
          transition: 'color 0.2s ease'
        }}
        onMouseEnter={(e) => e.currentTarget.style.color = '#495057'}
        onMouseLeave={(e) => e.currentTarget.style.color = showPassword ? '#495057' : '#6c757d'}
      >
        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
      </Button>
    </InputGroup>
  );
};

const Login: React.FC = () => {
  const [activeTab, setActiveTab] = useState('login');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { login } = useAuth();

  // Estados para login
  const [loginForm, setLoginForm] = useState({
    email: '',
    password: '',
  });

  // Estados para registro
  const [registerForm, setRegisterForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    businessName: '',
  });



  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      await login(loginForm.email, loginForm.password);
      toast.success('¡Bienvenido!');
    } catch (err) {
      let message = 'Error al iniciar sesión';
      if (err && typeof err === 'object' && 'response' in err) {
        const response = (err as { response?: { data?: { message?: string } } }).response;
        message = response?.data?.message || message;
      }
      setError(message);
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    // Validaciones
    if (registerForm.password !== registerForm.confirmPassword) {
      setError('Las contraseñas no coinciden');
      setIsLoading(false);
      return;
    }

    if (registerForm.password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres');
      setIsLoading(false);
      return;
    }

    try {
      const result = await apiService.register({
        firstName: registerForm.firstName,
        lastName: registerForm.lastName,
        email: registerForm.email,
        password: registerForm.password,
        phone: registerForm.phone || undefined,
        businessName: registerForm.businessName || undefined,
      });

      // Guardar token y usuario
      localStorage.setItem('authToken', result.access_token);
      localStorage.setItem('user', JSON.stringify(result.user));
      
      toast.success('¡Cuenta creada exitosamente!');
      window.location.href = '/dashboard';
    } catch (err) {
      let message = 'Error al crear la cuenta';
      if (err && typeof err === 'object' && 'response' in err) {
        const response = (err as { response?: { data?: { message?: string } } }).response;
        message = response?.data?.message || message;
      }
      setError(message);
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center py-4" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
      <Container fluid className="px-3">
        <Row className="justify-content-center">
          <Col xs={12} sm={11} md={10} lg={8} xl={7}>
            <Card className="shadow-lg border-0" style={{ borderRadius: '20px', minHeight: 'auto', maxWidth: 'none' }}>
              <Card.Body className="p-0">
                {/* Header con gradient */}
                <div 
                  className="text-center text-white p-4"
                  style={{ 
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    borderTopLeftRadius: '20px',
                    borderTopRightRadius: '20px'
                  }}
                >
                  <div className="mb-3">
                    <ShoppingBag size={48} />
                  </div>
                  <h2 className="mb-1 fw-bold">Sistema Ferretería</h2>
                  <p className="mb-0 opacity-75">Gestiona tu negocio de forma inteligente</p>
                </div>

                <div className="p-4 p-md-5">
                  {/* Tabs de navegación */}
                  <div className="d-flex mb-4 bg-light rounded-pill p-1">
                    <button 
                      className={`flex-1 btn ${activeTab === 'login' ? 'btn-primary' : 'btn-light'} rounded-pill border-0`}
                      onClick={() => setActiveTab('login')}
                    >
                      <User size={16} className="me-1" />
                      Iniciar Sesión
                    </button>
                    <button 
                      className={`flex-1 btn ${activeTab === 'register' ? 'btn-primary' : 'btn-light'} rounded-pill border-0`}
                      onClick={() => setActiveTab('register')}
                    >
                      <CheckCircle size={16} className="me-1" />
                      Registrarse
                    </button>
                  </div>

                  {error && (
                    <Alert variant="danger" className="mb-3 border-0" style={{ borderRadius: '10px' }}>
                      {error}
                    </Alert>
                  )}

                  {/* Formulario de Login */}
                  {activeTab === 'login' && (
                    <Form onSubmit={handleLoginSubmit}>
                      <Form.Group className="mb-3">
                        <Form.Label className="fw-semibold">Email</Form.Label>
                        <Form.Control
                          type="email"
                          value={loginForm.email}
                          onChange={(e) => setLoginForm({...loginForm, email: e.target.value})}
                          placeholder="tu@email.com"
                          required
                          disabled={isLoading}
                          className="border-0 bg-light"
                          style={{ borderRadius: '10px', padding: '12px 16px' }}
                        />
                      </Form.Group>

                      <Form.Group className="mb-4">
                        <Form.Label className="fw-semibold">Contraseña</Form.Label>
                        <PasswordInput
                          value={loginForm.password}
                          onChange={(value) => setLoginForm({...loginForm, password: value})}
                          placeholder="••••••••"
                          required={true}
                          disabled={isLoading}
                          showPassword={showPassword}
                          onToggleShow={() => setShowPassword(!showPassword)}
                        />
                      </Form.Group>

                      <Button
                        type="submit"
                        className="w-100 border-0 fw-semibold"
                        size="lg"
                        disabled={isLoading}
                        style={{ 
                          borderRadius: '10px',
                          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                          padding: '12px'
                        }}
                      >
                        {isLoading ? (
                          <>
                            <Spinner animation="border" size="sm" className="me-2" />
                            Iniciando sesión...
                          </>
                        ) : (
                          <>
                            Iniciar Sesión
                            <ArrowRight size={18} className="ms-2" />
                          </>
                        )}
                      </Button>

                      <div className="text-center mt-3">
                        <small className="text-muted">
                          👤 <strong>Prueba:</strong> admin@ferreteria.com | admin123
                        </small>
                      </div>
                    </Form>
                  )}

                  {/* Formulario de Registro */}
                  {activeTab === 'register' && (
                    <Form onSubmit={handleRegisterSubmit}>
                      <Row>
                        <Col md={6}>
                          <Form.Group className="mb-3">
                            <Form.Label className="fw-semibold">Nombre *</Form.Label>
                            <Form.Control
                              type="text"
                              value={registerForm.firstName}
                              onChange={(e) => setRegisterForm({...registerForm, firstName: e.target.value})}
                              placeholder="Tu nombre"
                              required
                              disabled={isLoading}
                              className="border-0 bg-light"
                              style={{ borderRadius: '10px', padding: '12px 16px' }}
                            />
                          </Form.Group>
                        </Col>
                        <Col md={6}>
                          <Form.Group className="mb-3">
                            <Form.Label className="fw-semibold">Apellido *</Form.Label>
                            <Form.Control
                              type="text"
                              value={registerForm.lastName}
                              onChange={(e) => setRegisterForm({...registerForm, lastName: e.target.value})}
                              placeholder="Tu apellido"
                              required
                              disabled={isLoading}
                              className="border-0 bg-light"
                              style={{ borderRadius: '10px', padding: '12px 16px' }}
                            />
                          </Form.Group>
                        </Col>
                      </Row>

                      <Form.Group className="mb-3">
                        <Form.Label className="fw-semibold">Email *</Form.Label>
                        <Form.Control
                          type="email"
                          value={registerForm.email}
                          onChange={(e) => setRegisterForm({...registerForm, email: e.target.value})}
                          placeholder="tu@email.com"
                          required
                          disabled={isLoading}
                          className="border-0 bg-light"
                          style={{ borderRadius: '10px', padding: '12px 16px' }}
                        />
                      </Form.Group>

                      <Row>
                        <Col md={6}>
                          <Form.Group className="mb-3">
                            <Form.Label className="fw-semibold">Contraseña *</Form.Label>
                            <PasswordInput
                              value={registerForm.password}
                              onChange={(value) => setRegisterForm({...registerForm, password: value})}
                              placeholder="Mín. 6 caracteres"
                              required={true}
                              disabled={isLoading}
                              showPassword={showPassword}
                              onToggleShow={() => setShowPassword(!showPassword)}
                            />
                          </Form.Group>
                        </Col>
                        <Col md={6}>
                          <Form.Group className="mb-3">
                            <Form.Label className="fw-semibold">Confirmar Contraseña *</Form.Label>
                            <PasswordInput
                              value={registerForm.confirmPassword}
                              onChange={(value) => setRegisterForm({...registerForm, confirmPassword: value})}
                              placeholder="Confirma tu contraseña"
                              required={true}
                              disabled={isLoading}
                              showPassword={showConfirmPassword}
                              onToggleShow={() => setShowConfirmPassword(!showConfirmPassword)}
                            />
                          </Form.Group>
                        </Col>
                      </Row>

                      <Form.Group className="mb-3">
                        <Form.Label className="fw-semibold">Teléfono (Opcional)</Form.Label>
                        <Form.Control
                          type="tel"
                          value={registerForm.phone}
                          onChange={(e) => setRegisterForm({...registerForm, phone: e.target.value})}
                          placeholder="+54 11 1234-5678"
                          disabled={isLoading}
                          className="border-0 bg-light"
                          style={{ borderRadius: '10px', padding: '12px 16px' }}
                        />
                      </Form.Group>

                      <Form.Group className="mb-4">
                        <Form.Label className="fw-semibold">Nombre del Negocio (Opcional)</Form.Label>
                        <Form.Control
                          type="text"
                          value={registerForm.businessName}
                          onChange={(e) => setRegisterForm({...registerForm, businessName: e.target.value})}
                          placeholder="Ferretería El Martillo"
                          disabled={isLoading}
                          className="border-0 bg-light"
                          style={{ borderRadius: '10px', padding: '12px 16px' }}
                        />
                      </Form.Group>

                      <div className="bg-light p-3 rounded mb-3">
                        <div className="d-flex align-items-center">
                          <CheckCircle size={20} className="text-success me-2" />
                          <div>
                            <small className="fw-semibold text-success">🎉 ¡Sistema Local Completo!</small>
                            <div className="text-muted small">
                              • Sin límite de productos<br />
                              • Sin límite de usuarios<br />
                              • Funciones completas de venta e inventario
                            </div>
                          </div>
                        </div>
                      </div>

                      <Button
                        type="submit"
                        className="w-100 border-0 fw-semibold"
                        size="lg"
                        disabled={isLoading}
                        style={{ 
                          borderRadius: '10px',
                          background: 'linear-gradient(135deg, #28a745 0%, #20c997 100%)',
                          padding: '12px'
                        }}
                      >
                        {isLoading ? (
                          <>
                            <Spinner animation="border" size="sm" className="me-2" />
                            Creando cuenta...
                          </>
                        ) : (
                          <>
                            Crear Cuenta Gratis
                            <CheckCircle size={18} className="ms-2" />
                          </>
                        )}
                      </Button>

                      <div className="text-center mt-3">
                        <small className="text-muted">
                          Al registrarte aceptas nuestros términos y condiciones
                        </small>
                      </div>
                    </Form>
                  )}
                  {/* Sistema local - Sin planes */}
                </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>
      </Container>
    </div>
  );
};

export default Login;
