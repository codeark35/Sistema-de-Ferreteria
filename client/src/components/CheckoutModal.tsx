import React, { useState } from 'react';
import { Modal, Form, Button, Alert, Row, Col, Card } from 'react-bootstrap';
import { CreditCard, Lock, Shield, CheckCircle } from 'lucide-react';

interface PaymentMethod {
  id: string;
  type: 'card' | 'paypal';
  name: string;
  icon: string;
}

interface PaymentResult {
  transactionId: string;
  method: string;
  amount: number;
  currency: string;
  status: string;
  timestamp: string;
  plan: {
    id: string;
    name: string;
    price: number;
    features: string[];
  };
}

interface CheckoutModalProps {
  show: boolean;
  onHide: () => void;
  plan: {
    id: string;
    name: string;
    price: number;
    features: string[];
  };
  onPaymentSuccess: (paymentData: PaymentResult) => void;
}

const PAYMENT_METHODS: PaymentMethod[] = [
  { id: 'card', type: 'card', name: 'Tarjeta de Crédito/Débito', icon: '💳' },
  { id: 'paypal', type: 'paypal', name: 'PayPal', icon: '🅿️' }
];

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  show,
  onHide,
  plan,
  onPaymentSuccess
}) => {
  const [selectedMethod, setSelectedMethod] = useState<string>('card');
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentData, setPaymentData] = useState({
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    cardName: '',
    email: '',
    acceptTerms: false
  });

  const handleInputChange = (field: string, value: string | boolean) => {
    setPaymentData(prev => ({ ...prev, [field]: value }));
  };

  const formatCardNumber = (value: string) => {
    // Simular formato de tarjeta
    const cleaned = value.replace(/\D/g, '');
    const formatted = cleaned.replace(/(\d{4})(?=\d)/g, '$1 ');
    return formatted.substring(0, 19);
  };

  const formatExpiryDate = (value: string) => {
    const cleaned = value.replace(/\D/g, '');
    if (cleaned.length >= 2) {
      return cleaned.substring(0, 2) + '/' + cleaned.substring(2, 4);
    }
    return cleaned;
  };

  const validateForm = () => {
    if (selectedMethod === 'card') {
      return (
        paymentData.cardNumber.replace(/\s/g, '').length === 16 &&
        paymentData.expiryDate.length === 5 &&
        paymentData.cvv.length === 3 &&
        paymentData.cardName.trim() !== '' &&
        paymentData.email.includes('@') &&
        paymentData.acceptTerms
      );
    }
    return paymentData.email.includes('@') && paymentData.acceptTerms;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setIsProcessing(true);

    try {
      // Simular procesamiento de pago
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      const mockPaymentResult = {
        transactionId: `txn_${Date.now()}`,
        method: selectedMethod,
        amount: plan.price,
        currency: 'USD',
        status: 'completed',
        timestamp: new Date().toISOString(),
        plan: plan
      };

      onPaymentSuccess(mockPaymentResult);
      onHide();
      
    } catch (error) {
      console.error('Payment error:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0
    }).format(price);
  };

  return (
    <Modal show={show} onHide={onHide} size="lg" centered className="modal-blur">
      <Modal.Header closeButton className="border-0">
        <Modal.Title className="d-flex align-items-center">
          <Shield size={24} className="text-primary me-2" />
          Checkout Seguro
        </Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <Row>
          {/* Resumen del Plan */}
          <Col md={5} className="mb-4">
            <Card className="bg-light border-0 h-100">
              <Card.Header className="bg-primary text-white">
                <h5 className="mb-0">Resumen del Pedido</h5>
              </Card.Header>
              <Card.Body>
                <h4 className="text-primary">{plan.name}</h4>
                <div className="h3 mb-3">{formatPrice(plan.price)}/mes</div>
                
                <div className="mb-3">
                  <small className="text-muted fw-bold">Incluye:</small>
                  <ul className="list-unstyled mt-2">
                    {plan.features.slice(0, 4).map((feature, index) => (
                      <li key={index} className="small mb-1">
                        <CheckCircle size={12} className="text-success me-1" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="border-top pt-3">
                  <div className="d-flex justify-content-between mb-1">
                    <span>Subtotal:</span>
                    <span>{formatPrice(plan.price)}</span>
                  </div>
                  <div className="d-flex justify-content-between mb-1">
                    <span>IVA (0%):</span>
                    <span>$0.00</span>
                  </div>
                  <div className="d-flex justify-content-between fw-bold">
                    <span>Total:</span>
                    <span>{formatPrice(plan.price)}</span>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>

          {/* Formulario de Pago */}
          <Col md={7}>
            <Form onSubmit={handleSubmit}>
              {/* Métodos de Pago */}
              <div className="mb-4">
                <h6 className="fw-bold mb-3">Método de Pago</h6>
                {PAYMENT_METHODS.map(method => (
                  <div key={method.id} className="mb-2">
                    <Form.Check
                      type="radio"
                      id={method.id}
                      name="paymentMethod"
                      label={
                        <span className="d-flex align-items-center">
                          <span className="me-2">{method.icon}</span>
                          {method.name}
                        </span>
                      }
                      checked={selectedMethod === method.id}
                      onChange={() => setSelectedMethod(method.id)}
                    />
                  </div>
                ))}
              </div>

              {/* Información de Facturación */}
              <div className="mb-4">
                <h6 className="fw-bold mb-3">Información de Facturación</h6>
                <Form.Group className="mb-3">
                  <Form.Label>Email *</Form.Label>
                  <Form.Control
                    type="email"
                    required
                    value={paymentData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    placeholder="tu@email.com"
                  />
                </Form.Group>
              </div>

              {/* Detalles de Tarjeta (si está seleccionada) */}
              {selectedMethod === 'card' && (
                <div className="mb-4">
                  <h6 className="fw-bold mb-3">
                    <CreditCard size={16} className="me-2" />
                    Detalles de la Tarjeta
                  </h6>
                  
                  <Form.Group className="mb-3">
                    <Form.Label>Número de Tarjeta *</Form.Label>
                    <Form.Control
                      type="text"
                      required
                      value={paymentData.cardNumber}
                      onChange={(e) => handleInputChange('cardNumber', formatCardNumber(e.target.value))}
                      placeholder="1234 5678 9012 3456"
                      maxLength={19}
                    />
                  </Form.Group>

                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Fecha de Vencimiento *</Form.Label>
                        <Form.Control
                          type="text"
                          required
                          value={paymentData.expiryDate}
                          onChange={(e) => handleInputChange('expiryDate', formatExpiryDate(e.target.value))}
                          placeholder="MM/AA"
                          maxLength={5}
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>CVV *</Form.Label>
                        <Form.Control
                          type="text"
                          required
                          value={paymentData.cvv}
                          onChange={(e) => handleInputChange('cvv', e.target.value.replace(/\D/g, ''))}
                          placeholder="123"
                          maxLength={3}
                        />
                      </Form.Group>
                    </Col>
                  </Row>

                  <Form.Group className="mb-3">
                    <Form.Label>Nombre en la Tarjeta *</Form.Label>
                    <Form.Control
                      type="text"
                      required
                      value={paymentData.cardName}
                      onChange={(e) => handleInputChange('cardName', e.target.value)}
                      placeholder="Nombre completo"
                    />
                  </Form.Group>
                </div>
              )}

              {/* Términos y Condiciones */}
              <Form.Group className="mb-4">
                <Form.Check
                  type="checkbox"
                  id="acceptTerms"
                  checked={paymentData.acceptTerms}
                  onChange={(e) => handleInputChange('acceptTerms', e.target.checked)}
                  label={
                    <small>
                      Acepto los <a href="#" className="text-primary">términos y condiciones</a> y la{' '}
                      <a href="#" className="text-primary">política de privacidad</a>
                    </small>
                  }
                  required
                />
              </Form.Group>

              {/* Seguridad */}
              <Alert variant="info" className="mb-4">
                <Lock size={16} className="me-2" />
                <small>
                  Tu información está protegida con encriptación SSL de 256 bits.
                  No almacenamos datos de tarjetas de crédito.
                </small>
              </Alert>
            </Form>
          </Col>
        </Row>
      </Modal.Body>

      <Modal.Footer className="border-0">
        <Button variant="outline-secondary" onClick={onHide} disabled={isProcessing}>
          Cancelar
        </Button>
        <Button 
          variant="primary" 
          onClick={handleSubmit}
          disabled={!validateForm() || isProcessing}
        >
          {isProcessing ? (
            <>
              <span className="spinner-border spinner-border-sm me-2" />
              Procesando Pago...
            </>
          ) : (
            <>
              <Shield size={16} className="me-1" />
              Pagar {formatPrice(plan.price)}
            </>
          )}
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default CheckoutModal;