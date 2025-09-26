import React, { useState, useEffect, useCallback } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, Spinner, InputGroup} from 'react-bootstrap';
//import { FaEye, FaEyeSlash } from "react-icons/fa";
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-hot-toast';
import apiService from '../services/api';
import { User, ShoppingBag, ArrowRight, CheckCircle, Eye, EyeOff, Star, Crown, Settings, Zap } from 'lucide-react';
import type { MembershipPlan } from '../types/membership';
import { membershipService } from '../services/membershipService';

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
  const [plans, setPlans] = useState<MembershipPlan[]>([]);
  const [plansLoading, setPlansLoading] = useState(false);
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

  // Cargar planes cuando se selecciona la tab de pricing
  const loadPlans = useCallback(async () => {
    if (plansLoading) return; // Evitar cargas múltiples
    setPlansLoading(true);
    try {
      const response = await membershipService.getPlans();
      setPlans(response || getDefaultPlans());
    } catch (error) {
      console.error('Error loading plans:', error);
      // En caso de error, usar planes por defecto
      setPlans(getDefaultPlans());
    } finally {
      setPlansLoading(false);
    }
  }, [plansLoading]);

  useEffect(() => {
    if (activeTab === 'pricing' && plans.length === 0) {
      loadPlans();
    }
  }, [activeTab, plans.length, loadPlans]);

  // Planes por defecto como fallback
  const getDefaultPlans = (): MembershipPlan[] => [
    {
      id: 1,
      name: 'Demo',
      description: 'Plan de prueba con todas las funcionalidades por 30 días',
      type: 'DEMO',
      price: 0,
      billingPeriod: 'MONTHLY',
      durationDays: 30,
      maxProducts: -1,
      hasAdvancedReports: true,
      hasPrioritySupport: true,
      hasApiAccess: true,
      hasMultiStore: false,
      isActive: true,
      isFeatured: false,
      features: [
        'Reportes avanzados',
        'Soporte prioritario',
        'Acceso API'
      ]
    },
    {
      id: 2,
      name: 'Básico',
      description: 'Plan básico para pequeñas ferreterías',
      type: 'BASIC',
      price: 9.99,
      billingPeriod: 'MONTHLY',
      durationDays: 30,
      maxProducts: 500,
      hasAdvancedReports: true,
      hasPrioritySupport: false,
      hasApiAccess: true,
      hasMultiStore: false,
      isActive: true,
      isFeatured: false,
      features: [
        'Reportes avanzados',
        'Acceso API'
      ]
    },
    {
      id: 3,
      name: 'Profesional',
      description: 'Plan profesional para ferreterías medianas',
      type: 'PROFESSIONAL',
      price: 19.99,
      billingPeriod: 'MONTHLY',
      durationDays: 30,
      maxProducts: 1500,
      hasAdvancedReports: true,
      hasPrioritySupport: true,
      hasApiAccess: true,
      hasMultiStore: false,
      isActive: true,
      isFeatured: true, // Plan popular
      features: [
        'Reportes avanzados',
        'Soporte prioritario',
        'Acceso API'
      ]
    },
    {
      id: 4,
      name: 'Empresarial',
      description: 'Plan empresarial sin límites para grandes ferreterías',
      type: 'ENTERPRISE',
      price: 189.99,
      billingPeriod: 'YEARLY',
      durationDays: 365,
      maxProducts: -1,
      hasAdvancedReports: true,
      hasPrioritySupport: true,
      hasApiAccess: true,
      hasMultiStore: true,
      isActive: true,
      isFeatured: false,
      features: [
        'Reportes avanzados',
        'Soporte prioritario',
        'Acceso API',
        'Multi-tienda'
      ]
    }
  ];

  // Función para obtener el ícono del plan
  const getPlanIcon = (planType: string) => {
    switch (planType) {
      case 'DEMO': return Star;
      case 'BASIC': return User;
      case 'PREMIUM': case 'PROFESSIONAL': return Crown;
      case 'ENTERPRISE': return Settings;
      default: return Star;
    }
  };

  // Función para obtener el color del plan
  const getPlanColor = (planType: string) => {
    switch (planType) {
      case 'DEMO': return { bg: 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)', icon: 'linear-gradient(135deg, #6c757d 0%, #495057 100%)', text: 'success' };
      case 'BASIC': return { bg: 'linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%)', icon: 'linear-gradient(135deg, #2196f3 0%, #1976d2 100%)', text: 'primary' };
      case 'PREMIUM': case 'PROFESSIONAL': return { bg: 'linear-gradient(135deg, #fff3e0 0%, #ffe0b2 100%)', icon: 'linear-gradient(135deg, #ff9800 0%, #f57c00 100%)', text: 'warning' };
      case 'ENTERPRISE': return { bg: 'linear-gradient(135deg, #f3e5f5 0%, #e1bee7 100%)', icon: 'linear-gradient(135deg, #9c27b0 0%, #7b1fa2 100%)', text: 'purple' };
      default: return { bg: 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)', icon: 'linear-gradient(135deg, #6c757d 0%, #495057 100%)', text: 'secondary' };
    }
  };

  // Función para formatear el precio
  const formatPrice = (price: number, billingPeriod: string) => {
    if (price === 0) return 'Gratis';
    
    let formattedPrice = `$${price.toFixed(2)}`;
    
    // Para el plan empresarial que es anual, mostrar "por año"
    if (billingPeriod === 'YEARLY') {
      return `${formattedPrice} / año`;
    }
    
    return `${formattedPrice} / mes`;
  };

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
      
      toast.success('¡Cuenta creada exitosamente! Membresía Demo activada.');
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
                    <button 
                      className={`flex-1 btn ${activeTab === 'pricing' ? 'btn-primary' : 'btn-light'} rounded-pill border-0`}
                      onClick={() => setActiveTab('pricing')}
                    >
                      <CheckCircle size={16} className="me-1" />
                      Planes y Precios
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
                            <small className="fw-semibold text-success">🎉 ¡Membresía Demo Gratis!</small>
                            <div className="text-muted small">
                              • 30 días de prueba gratuita<br />
                              • Sin límite de productos<br />
                              • Funciones avanzadas de venta e inventario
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
                  {/* Sección de Planes y Precios */}
                  {activeTab === 'pricing' && (
                    <div>
                      <div className="text-center mb-4">
                        <h4 className="fw-bold mb-2">Elige el Plan Perfecto</h4>
                        <p className="text-muted">Encuentra el plan que mejor se adapte al tamaño de tu ferretería</p>
                      </div>

                      {/* Planes de Membresía Dinámicos */}
                      <div className="row g-3">
                        {plansLoading ? (
                          <div className="col-12 text-center">
                            <Spinner animation="border" variant="primary" />
                            <p className="mt-2 text-muted">Cargando planes...</p>
                          </div>
                        ) : (
                          plans.map((plan) => {
                            const IconComponent = getPlanIcon(plan.type);
                            const colors = getPlanColor(plan.type);
                            const isDemo = plan.type === 'DEMO';
                            const isDisabled = !plan.isActive;

                            return (
                              <div key={plan.id} className="col-xl-3 col-lg-4 col-md-6 mb-3">
                                <div 
                                  className="card h-100 border-0 shadow-sm position-relative"
                                  style={{ 
                                    borderRadius: '15px',
                                    background: colors.bg,
                                    opacity: isDisabled ? 0.6 : 1,
                                    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                                    minHeight: '350px'
                                  }}
                                >
                                  {plan.isFeatured && (
                                    <div className="position-absolute top-0 end-0 m-2">
                                      <span 
                                        className="badge text-white px-3 py-1"
                                        style={{ 
                                          background: colors.icon,
                                          borderRadius: '15px',
                                          fontSize: '0.7rem'
                                        }}
                                      >
                                        Popular
                                      </span>
                                    </div>
                                  )}
                                  
                                  <div className="card-body p-4">
                                    <div className="d-flex align-items-center mb-3">
                                      <div 
                                        className="rounded-circle me-3 d-flex align-items-center justify-content-center"
                                        style={{ width: '40px', height: '40px', background: colors.icon }}
                                      >
                                        <IconComponent size={20} className="text-white" />
                                      </div>
                                      <div>
                                        <h5 className="mb-0 fw-bold">{plan.name}</h5>
                                        <small className="text-muted">{plan.description}</small>
                                      </div>
                                    </div>
                                    
                                    <div className="mb-3">
                                      <span className={`h3 fw-bold text-${colors.text}`}>
                                        {formatPrice(plan.price, plan.billingPeriod)}
                                      </span>
                                      {plan.price > 0 && (
                                        <span className="text-muted"> / {plan.billingPeriod === 'MONTHLY' ? 'mes' : 'periodo'}</span>
                                      )}
                                    </div>
                                    
                                    <ul className="list-unstyled mb-4">
                                      {/* Mostrar límite de productos */}
                                      <li className="d-flex align-items-center mb-2">
                                        <CheckCircle size={16} className="text-success me-2" />
                                        <small>
                                          {plan.maxProducts === -1 
                                            ? 'Productos ilimitados' 
                                            : `Hasta ${plan.maxProducts} productos`}
                                        </small>
                                      </li>
                                      
                                      {/* Mostrar características del plan */}
                                      {plan.features?.slice(0, 4).map((feature, index) => (
                                        <li key={index} className="d-flex align-items-center mb-2">
                                          <CheckCircle size={16} className="text-success me-2" />
                                          <small>{feature}</small>
                                        </li>
                                      ))}
                                      
                                      {/* Característica adicional basada en duración */}
                                      <li className="d-flex align-items-center mb-2">
                                        <CheckCircle size={16} className="text-success me-2" />
                                        <small>Duración: {plan.durationDays} días</small>
                                      </li>
                                    </ul>
                                    
                                    <Button 
                                      variant={isDemo ? 'success' : `${colors.text === 'purple' ? 'outline-secondary' : colors.text}`}
                                      size="sm" 
                                      className="w-100 fw-semibold border-0"
                                      style={{ borderRadius: '10px' }}
                                      disabled={isDisabled}
                                      onClick={() => {
                                        if (isDemo) {
                                          setActiveTab('register');
                                        } else if (plan.isActive) {
                                          toast('¡Regístrate primero para acceder a este plan!', {
                                            icon: 'ℹ️',
                                            duration: 3000
                                          });
                                          setActiveTab('register');
                                        }
                                      }}
                                    >
                                      {isDemo ? 'Comenzar Gratis' : isDisabled ? 'Próximamente' : 'Elegir Plan'}
                                    </Button>
                                  </div>
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>

                      {/* Información adicional */}
                      <div className="mt-4 p-3 bg-light rounded" style={{ borderRadius: '15px' }}>
                        <div className="text-center">
                          <Zap size={24} className="text-primary mb-2" />
                          <h6 className="fw-bold mb-2">¿Por qué elegir nuestro sistema?</h6>
                          <div className="row text-start small text-muted">
                            <div className="col-lg-6">
                              <ul className="list-unstyled">
                                <li>• Fácil de usar y configurar</li>
                                <li>• Actualizaciones automáticas</li>
                                <li>• Backup en la nube</li>
                              </ul>
                            </div>
                            <div className="col-lg-6">
                              <ul className="list-unstyled">
                                <li>• Soporte técnico incluido</li>
                                <li>• Sin costos de instalación</li>
                                <li>• Cancela cuando quieras</li>
                              </ul>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="text-center mt-3">
                        <small className="text-muted">
                          ¿Tienes preguntas? <a href="#" className="text-decoration-none">Contáctanos</a>
                        </small>
                      </div>
                    </div>
                  )}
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
