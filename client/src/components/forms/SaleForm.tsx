import React, { useState } from 'react';
import { Form, Button, InputGroup, Tab, Tabs } from 'react-bootstrap';
import CustomerSelector from './CustomerSelector';
import type { Product } from '../../types/api';

interface SaleData {
  customerId?: string;
  items: Array<{
    productId: string;
    quantity: number;
    unitPrice: number;
    discount?: number;
  }>;
  paymentMethod: string;
  notes?: string;
}

interface SaleFormProps {
  onSubmit: (data: SaleData) => void;
  initialData?: Partial<SaleData>;
}

const SaleForm: React.FC<SaleFormProps> = ({ onSubmit, initialData }) => {
  // Estado para el cliente seleccionado
  const [customerId, setCustomerId] = useState(initialData?.customerId || '');
  const [customerName, setCustomerName] = useState('Cliente Mostrador');

  // Estado para los productos de la venta
  const [saleItems] = useState<Array<{
    product: Product;
    quantity: number;
    unitPrice: number;
    discount: number;
    subtotal: number;
  }>>([]);

  // Totales de la venta
  const [subtotal] = useState(0);
  const [tax] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [total] = useState(0);

  // Otros datos
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [notes, setNotes] = useState('');
  const [activeTab, setActiveTab] = useState('products');

  // Manejar la selección del cliente
  const handleSelectCustomer = (id: string, name: string) => {
    setCustomerId(id);
    setCustomerName(name);
  };

  // Calcular totales
  // const calculateTotals = () => {
  //   const newSubtotal = saleItems.reduce((sum, item) => sum + item.subtotal, 0);
  //   const newTax = newSubtotal * 0.21; // IVA 21%
  //   const newTotal = newSubtotal + newTax - discount;

  //   setSubtotal(newSubtotal);
  //   setTax(newTax);
  //   setTotal(newTotal);
  // };

  // Manejar el envío del formulario
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validar que haya al menos un producto
    if (saleItems.length === 0) {
      alert('Debe agregar al menos un producto a la venta');
      return;
    }

    // Crear objeto con datos de la venta
    const saleData = {
      customerId: customerId || undefined,
      items: saleItems.map(item => ({
        productId: item.product.id,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        discount: item.discount || 0
      })),
      paymentMethod,
      notes: notes || undefined
    };

    onSubmit(saleData);
  };

  return (
    <Form onSubmit={handleSubmit}>
      <div className="mb-4">
        <CustomerSelector
          selectedCustomerId={customerId}
          selectedCustomerName={customerName}
          onSelectCustomer={handleSelectCustomer}
        />
      </div>

      <Tabs
        activeKey={activeTab}
        onSelect={(k) => k && setActiveTab(k)}
        className="mb-3"
      >
        <Tab eventKey="products" title="Productos">
          <div className="border rounded p-3">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="mb-0">Productos en la venta</h5>
              <Button variant="outline-primary" size="sm">
                Agregar Producto
              </Button>
            </div>

            {saleItems.length === 0 ? (
              <div className="text-center p-4 text-muted">
                No hay productos agregados a esta venta.
                <div className="mt-2">
                  <Button variant="primary" size="sm">
                    Buscar y Agregar Productos
                  </Button>
                </div>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-sm">
                  <thead>
                    <tr>
                      <th>Código</th>
                      <th>Descripción</th>
                      <th>Cantidad</th>
                      <th>Precio</th>
                      <th>Desc.</th>
                      <th>Subtotal</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {/* Lista de productos aquí */}
                    <tr>
                      <td colSpan={7} className="text-center">
                        (Implementación de tabla de productos)
                      </td>
                    </tr>
                  </tbody>
                  <tfoot>
                    <tr>
                      <td colSpan={5} className="text-end fw-bold">Subtotal:</td>
                      <td className="text-end">${subtotal.toFixed(2)}</td>
                      <td></td>
                    </tr>
                    <tr>
                      <td colSpan={5} className="text-end fw-bold">IVA (21%):</td>
                      <td className="text-end">${tax.toFixed(2)}</td>
                      <td></td>
                    </tr>
                    <tr>
                      <td colSpan={5} className="text-end fw-bold">Descuento:</td>
                      <td className="text-end">-${discount.toFixed(2)}</td>
                      <td></td>
                    </tr>
                    <tr>
                      <td colSpan={5} className="text-end fw-bold">Total:</td>
                      <td className="text-end fw-bold">${total.toFixed(2)}</td>
                      <td></td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}
          </div>
        </Tab>

        <Tab eventKey="payment" title="Pago">
          <div className="border rounded p-3">
            <h5 className="mb-3">Información de Pago</h5>
            
            <Form.Group className="mb-3">
              <Form.Label>Método de Pago</Form.Label>
              <Form.Select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              >
                <option value="CASH">Efectivo</option>
                <option value="CREDIT_CARD">Tarjeta de Crédito</option>
                <option value="DEBIT_CARD">Tarjeta de Débito</option>
                <option value="TRANSFER">Transferencia Bancaria</option>
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Notas</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Instrucciones adicionales, referencias o comentarios"
              />
            </Form.Group>

            <div className="mb-4 p-3 bg-light rounded">
              <h6>Resumen de la venta</h6>
              <div className="d-flex justify-content-between">
                <span>Subtotal:</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="d-flex justify-content-between">
                <span>IVA (21%):</span>
                <span>${tax.toFixed(2)}</span>
              </div>
              <div className="d-flex justify-content-between">
                <span>Descuento:</span>
                <span>-${discount.toFixed(2)}</span>
              </div>
              <div className="d-flex justify-content-between mt-2">
                <span className="fw-bold">Total:</span>
                <span className="fw-bold">${total.toFixed(2)}</span>
              </div>
            </div>

            <div className="d-flex justify-content-between mt-4">
              <Form.Group>
                <InputGroup>
                  <InputGroup.Text>Descuento $</InputGroup.Text>
                  <Form.Control
                    type="number"
                    min="0"
                    step="0.01"
                    value={discount}
                    onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
                  />
                </InputGroup>
              </Form.Group>
            </div>
          </div>
        </Tab>
      </Tabs>

      <div className="d-flex justify-content-between mt-4">
        <Button variant="outline-secondary">
          Cancelar
        </Button>
        <div>
          <Button variant="primary" type="submit">
            Finalizar Venta
          </Button>
        </div>
      </div>
    </Form>
  );
};

export default SaleForm;
