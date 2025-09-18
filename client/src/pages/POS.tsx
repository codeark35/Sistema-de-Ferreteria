import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Form, Spinner, Alert, Modal, Table, Badge, InputGroup } from 'react-bootstrap';
import { ShoppingCart, Package, UserPlus, CreditCard, Search, Grid, List, Filter, Plus, Minus, X, Printer } from 'lucide-react';
import apiService from '../services/api';
import type { Product, Customer } from '../types/api';
import { formatPrice } from '../utils/currency';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface CartItem {
  productId: string;
  product: Product;
  quantity: number;
  unitPrice: number;
  discount: number;
  subtotal: number;
}

interface LastSaleData {
  customerId?: string;
  number: string;
  invoiceType: string;
  paymentMethod: string;
  userId: string;
  discount: number;
  items: Array<{
    productId: string;
    quantity: number;
    unitPrice: number;
    discount: number;
  }>;
  notes: string;
  cartItems: CartItem[];
  customerName: string;
}

const POS: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [categories, setCategories] = useState<{id: string, name: string}[]>([]);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [customerName, setCustomerName] = useState('Cliente Mostrador');
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [processingPayment, setProcessingPayment] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [lastSaleData, setLastSaleData] = useState<LastSaleData | null>(null);
  
  // Estados para clientes
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [customerSearchTerm, setCustomerSearchTerm] = useState('');
  const [loadingCustomers, setLoadingCustomers] = useState(false);
  
  // Estados para vista del catálogo
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('table');
  const [showFilters, setShowFilters] = useState(false);

  // Función para cargar productos y categorías
  const loadProductsAndCategories = async () => {
    try {
      setLoading(true);
      
      const [productsResponse, categoriesResponse] = await Promise.all([
        apiService.getProducts({ limit: 100 }),
        apiService.getCategories()
      ]);
      
      // Usar la nueva estructura de respuesta {data: [], meta: {}}
      if (productsResponse && productsResponse.data) {
        const productsInStock = productsResponse.data.filter(product => 
          product.isActive && Number(product.currentStock) > 0
        );
        setProducts(productsInStock);
        setFilteredProducts(productsInStock);
      } else {
        setProducts([]);
        setFilteredProducts([]);
      }
      
      // Verificar que categoriesResponse sea un array antes de asignarlo
      if (Array.isArray(categoriesResponse)) {
        setCategories(categoriesResponse);
      } else {
        setCategories([]);
      }
      
      setLoading(false);
    } catch (error) {
      console.error('❌ Error al cargar productos y categorías:', error);
      setError('Error al cargar productos y categorías');
      setProducts([]);
      setFilteredProducts([]);
      setCategories([]);
      setLoading(false);
    }
  };

  // Cargar productos y categorías al iniciar
  useEffect(() => {
    loadProductsAndCategories();
  }, []);

  // Filtrar productos cuando cambia el término de búsqueda o categoría
  useEffect(() => {
    // Verificar que products sea un array antes de operar con él
    if (!Array.isArray(products)) {
      setFilteredProducts([]);
      return;
    }
    
    let filtered = [...products];
    
    if (searchTerm) {
      filtered = filtered.filter(product => 
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        product.sku.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (selectedCategory) {
      filtered = filtered.filter(product => product.categoryId === selectedCategory);
    }
    
    setFilteredProducts(filtered);
  }, [searchTerm, selectedCategory, products]);

  // Calcular totales
  const calculateTotals = () => {
    if (!cartItems || !Array.isArray(cartItems)) {
      return {
        subtotal: 0,
        discount: 0,
        tax: 0,
        total: 0
      };
    }
    
    const subtotal = cartItems.reduce((sum, item) => sum + item.subtotal, 0);
    const discount = cartItems.reduce((sum, item) => sum + item.discount * item.quantity, 0);
    const subtotalAfterDiscount = subtotal - discount;
    const tax = subtotalAfterDiscount * 0.1; // IVA 10%
    const total = subtotalAfterDiscount + tax;
    
    return {
      subtotal,
      discount,
      tax,
      total
    };
  };

  // Función para extraer dimensiones del producto
  const getProductDimensions = (product: Product) => {
    // Buscar patrones como "x 2M", "x 3m", "x 4M", etc. en el nombre
    const dimensionMatch = product.name.match(/x\s*(\d+(?:\.\d+)?)\s*(m|M|metro|metros)/i);
    if (dimensionMatch) {
      return {
        dimension: parseFloat(dimensionMatch[1]),
        unit: dimensionMatch[2].toLowerCase().startsWith('m') ? 'metro' : dimensionMatch[2]
      };
    }
    return null;
  };

  // Función para calcular la cantidad real a descontar del stock
  const calculateStockDeduction = (product: Product, cartQuantity: number) => {
    const dimensions = getProductDimensions(product);
    if (dimensions && (product.type === 'LENGTH' || product.unit === 'M')) {
      // Para productos dimensionales, multiplicar por la dimensión
      return cartQuantity * dimensions.dimension;
    }
    // Para productos normales, usar la cantidad directa
    return cartQuantity;
  };

  const handleAddToCart = (product: Product) => {
    if (!product || !product.id) {
      console.error('Producto inválido');
      return;
    }
    
    // Verificar si el producto ya está en el carrito
    const existingItem = cartItems.find(item => item.productId === product.id);
    
    if (existingItem) {
      // Calcular nueva cantidad y verificar stock disponible
      const newCartQuantity = existingItem.quantity + 1;
      const stockDeduction = calculateStockDeduction(product, newCartQuantity);
      
      if (stockDeduction > Number(product.currentStock)) {
        const dimensions = getProductDimensions(product);
        if (dimensions) {
          alert(`Stock insuficiente. Disponible: ${product.currentStock} ${product.unit} 
(${Math.floor(Number(product.currentStock) / dimensions.dimension)} unidades de ${dimensions.dimension}${product.unit})`);
        } else {
          alert(`Stock insuficiente. Disponible: ${product.currentStock} ${product.unit}`);
        }
        return;
      }

      // Aumentar cantidad si ya existe y hay stock suficiente
      const updatedCart = cartItems.map(item => {
        if (item.productId === product.id) {
          const newQuantity = item.quantity + 1;
          const subtotal = newQuantity * Number(item.unitPrice);
          return { ...item, quantity: newQuantity, subtotal };
        }
        return item;
      });
      
      setCartItems(updatedCart);
    } else {
      // Verificar stock para nuevo producto
      const stockDeduction = calculateStockDeduction(product, 1);
      
      if (stockDeduction > Number(product.currentStock)) {
        const dimensions = getProductDimensions(product);
        if (dimensions) {
          alert(`Stock insuficiente. Disponible: ${product.currentStock} ${product.unit} 
(${Math.floor(Number(product.currentStock) / dimensions.dimension)} unidades de ${dimensions.dimension}${product.unit})`);
        } else {
          alert(`Stock insuficiente. Disponible: ${product.currentStock} ${product.unit}`);
        }
        return;
      }

      // Agregar nuevo producto al carrito
      const unitPrice = Number(product.retailPrice);
      const newItem: CartItem = {
        productId: product.id,
        product,
        quantity: 1,
        unitPrice,
        discount: 0,
        subtotal: unitPrice
      };
      
      setCartItems([...cartItems, newItem]);
    }
  };

  const handleUpdateCartItem = (index: number, quantity: number) => {
    if (quantity <= 0) {
      // Eliminar el producto si la cantidad es 0 o menos
      const newCart = [...cartItems];
      newCart.splice(index, 1);
      setCartItems(newCart);
      return;
    }

    // Verificar stock disponible para la nueva cantidad
    const item = cartItems[index];
    const stockDeduction = calculateStockDeduction(item.product, quantity);
    
    if (stockDeduction > Number(item.product.currentStock)) {
      const dimensions = getProductDimensions(item.product);
      if (dimensions) {
        alert(`Stock insuficiente. Disponible: ${item.product.currentStock} ${item.product.unit} 
(${Math.floor(Number(item.product.currentStock) / dimensions.dimension)} unidades de ${dimensions.dimension}${item.product.unit})`);
      } else {
        alert(`Stock insuficiente. Disponible: ${item.product.currentStock} ${item.product.unit}`);
      }
      return;
    }

    const updatedCart = cartItems.map((item, i) => {
      if (i === index) {
        const subtotal = quantity * Number(item.unitPrice);
        return { ...item, quantity, subtotal };
      }
      return item;
    });
    
    setCartItems(updatedCart);
  };

  const handleRemoveCartItem = (index: number) => {
    const newCart = [...cartItems];
    newCart.splice(index, 1);
    setCartItems(newCart);
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const handleCategoryFilter = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedCategory(e.target.value);
  };

  const handleSelectCustomer = (customerId: string, name: string) => {
    setSelectedCustomerId(customerId);
    setCustomerName(name);
    setShowCustomerModal(false);
  };

  const handleOpenCustomerModal = async () => {
    setShowCustomerModal(true);
    setLoadingCustomers(true);
    
    try {
      const customersResponse = await apiService.getCustomers({ limit: 100 });
      
      if (customersResponse && customersResponse.items) {
        setCustomers(customersResponse.items);
      } else {
        setCustomers([]);
      }
    } catch (error) {
      console.error('Error al cargar clientes:', error);
      setCustomers([]);
    } finally {
      setLoadingCustomers(false);
    }
  };

  // Filtrar clientes por término de búsqueda
  const filteredCustomers = customers.filter(customer =>
    customer.firstName?.toLowerCase().includes(customerSearchTerm.toLowerCase()) ||
    customer.lastName?.toLowerCase().includes(customerSearchTerm.toLowerCase()) ||
    customer.businessName?.toLowerCase().includes(customerSearchTerm.toLowerCase()) ||
    customer.email?.toLowerCase().includes(customerSearchTerm.toLowerCase())
  );

  // Función para imprimir factura
  const printInvoice = (saleData: {
    customerId?: string;
    number: string;
    invoiceType: string;
    paymentMethod: string;
    userId: string;
    discount: number;
    items: Array<{
      productId: string;
      quantity: number;
      unitPrice: number;
      discount: number;
    }>;
    notes: string;
  }) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const companyInfo = {
      name: 'Ferretería El Progreso',
      address: 'Av. Principal #123, Ciudad',
      phone: '(555) 123-4567',
      email: 'info@ferreteriaelprogreso.com',
      ruc: '12345678901'
    };

    const currentDate = new Date();
    const invoiceNumber = saleData.number || `INV-${Date.now()}`;
    
    // Usar datos actuales del carrito o datos guardados de la última venta
    const itemsToShow = (saleData as LastSaleData).cartItems || cartItems;
    const customerToShow = (saleData as LastSaleData).customerName || customerName;
    const paymentMethodToShow = saleData.paymentMethod;
    
    const { subtotal, discount, tax, total } = itemsToShow.length > 0 
      ? itemsToShow.reduce((acc, item) => {
          const itemSubtotal = item.subtotal;
          const itemDiscount = item.discount || 0;
          const itemTax = itemSubtotal * 0.21; // IVA 21%
          
          return {
            subtotal: acc.subtotal + itemSubtotal,
            discount: acc.discount + itemDiscount,
            tax: acc.tax + itemTax,
            total: acc.total + itemSubtotal - itemDiscount + itemTax
          };
        }, { subtotal: 0, discount: 0, tax: 0, total: 0 })
      : calculateTotals();

    const invoiceHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Factura ${invoiceNumber}</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { 
            font-family: 'Courier New', monospace; 
            font-size: 12px; 
            line-height: 1.4;
            color: #000;
            background: white;
          }
          .invoice-container { 
            width: 80mm; 
            margin: 0 auto; 
            padding: 10px;
          }
          .header { 
            text-align: center; 
            margin-bottom: 15px;
            border-bottom: 1px dashed #000;
            padding-bottom: 10px;
          }
          .company-name { 
            font-size: 16px; 
            font-weight: bold; 
            margin-bottom: 5px;
          }
          .company-info { 
            font-size: 10px; 
            margin-bottom: 2px;
          }
          .invoice-info { 
            margin-bottom: 15px;
          }
          .invoice-info div { 
            margin-bottom: 3px;
          }
          .customer-info {
            margin-bottom: 15px;
            border-bottom: 1px dashed #000;
            padding-bottom: 10px;
          }
          .items-table { 
            width: 100%; 
            margin-bottom: 15px;
          }
          .items-header {
            border-bottom: 1px dashed #000;
            padding-bottom: 5px;
            margin-bottom: 5px;
            font-weight: bold;
          }
          .item-row { 
            margin-bottom: 3px;
            display: flex;
            justify-content: space-between;
          }
          .item-name { 
            flex: 1;
            margin-right: 5px;
          }
          .item-qty { 
            width: 30px;
            text-align: center;
          }
          .item-price { 
            width: 60px;
            text-align: right;
          }
          .totals { 
            border-top: 1px dashed #000;
            padding-top: 10px;
            margin-bottom: 15px;
          }
          .total-row { 
            display: flex;
            justify-content: space-between;
            margin-bottom: 3px;
          }
          .total-final {
            font-weight: bold;
            border-top: 1px solid #000;
            padding-top: 5px;
            margin-top: 5px;
          }
          .footer { 
            text-align: center; 
            margin-top: 15px;
            border-top: 1px dashed #000;
            padding-top: 10px;
            font-size: 10px;
          }
          @media print {
            body { 
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
            .invoice-container {
              width: 100%;
              margin: 0;
              padding: 5px;
            }
          }
        </style>
      </head>
      <body>
        <div class="invoice-container">
          <!-- Header -->
          <div class="header">
            <div class="company-name">${companyInfo.name}</div>
            <div class="company-info">${companyInfo.address}</div>
            <div class="company-info">Tel: ${companyInfo.phone}</div>
            <div class="company-info">${companyInfo.email}</div>
            <div class="company-info">RUC: ${companyInfo.ruc}</div>
          </div>

          <!-- Invoice Info -->
          <div class="invoice-info">
            <div><strong>FACTURA N°:</strong> ${invoiceNumber}</div>
            <div><strong>Fecha:</strong> ${format(currentDate, 'dd/MM/yyyy HH:mm', { locale: es })}</div>
            <div><strong>Cajero:</strong> ${JSON.parse(localStorage.getItem('user') || '{}').username || 'Usuario'}</div>
            <div><strong>Método de Pago:</strong> ${
              paymentMethodToShow === 'CASH' ? 'Efectivo' :
              paymentMethodToShow === 'CARD' ? 'Tarjeta' :
              paymentMethodToShow === 'TRANSFER' ? 'Transferencia' :
              paymentMethodToShow === 'CREDIT' ? 'Crédito' : paymentMethodToShow
            }</div>
          </div>

          <!-- Customer Info -->
          <div class="customer-info">
            <div><strong>Cliente:</strong> ${customerToShow}</div>
          </div>

          <!-- Items -->
          <div class="items-table">
            <div class="items-header">
              <div style="display: flex; justify-content: space-between;">
                <span>Producto</span>
                <span>Cant</span>
                <span>Precio</span>
                <span>Total</span>
              </div>
            </div>
            ${itemsToShow.map(item => `
              <div class="item-row">
                <div class="item-name">${item.product.name}</div>
                <div class="item-qty">${item.quantity}</div>
                <div class="item-price">${formatPrice(item.unitPrice)}</div>
                <div class="item-price">${formatPrice(item.subtotal)}</div>
              </div>
              ${item.product.sku ? `<div style="font-size: 10px; color: #666; margin-left: 5px;">SKU: ${item.product.sku}</div>` : ''}
            `).join('')}
          </div>

          <!-- Totals -->
          <div class="totals">
            <div class="total-row">
              <span>Subtotal:</span>
              <span>${formatPrice(subtotal)}</span>
            </div>
            ${discount > 0 ? `
            <div class="total-row">
              <span>Descuento:</span>
              <span>-${formatPrice(discount)}</span>
            </div>
            ` : ''}
            <div class="total-row">
              <span>IVA (${(tax / (subtotal - discount) * 100).toFixed(1)}%):</span>
              <span>${formatPrice(tax)}</span>
            </div>
            <div class="total-row total-final">
              <span><strong>TOTAL:</strong></span>
              <span><strong>${formatPrice(total)}</strong></span>
            </div>
          </div>

          <!-- Footer -->
          <div class="footer">
            <div>¡Gracias por su compra!</div>
            <div>Vuelva pronto</div>
            <div style="margin-top: 10px;">
              Factura generada el ${format(currentDate, 'dd/MM/yyyy HH:mm:ss', { locale: es })}
            </div>
          </div>
        </div>

        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
              window.close();
            }, 500);
          }
        </script>
      </body>
      </html>
    `;

    printWindow.document.write(invoiceHTML);
    printWindow.document.close();
  };

  const handleCompleteSale = async () => {
    if (!cartItems || cartItems.length === 0) {
      setError('No hay productos en el carrito');
      return;
    }

    try {
      setProcessingPayment(true);
      
      // Obtener usuario actual del contexto de autenticación
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      
      const saleData = {
        customerId: selectedCustomerId || undefined,
        number: `VENTA-${Date.now()}`, // Generar número único de venta
        invoiceType: 'FACTURA_B' as const, // Tipo de factura por defecto
        paymentMethod: paymentMethod as 'CASH' | 'CARD' | 'TRANSFER' | 'CREDIT' | 'CHECK',
        userId: user.id || '1', // ID del usuario actual
        discount: 0, // Sin descuento por defecto
        items: cartItems.map(item => ({
          productId: item.productId,
          quantity: item.quantity, // Cantidad en unidades para facturación
          unitPrice: item.unitPrice,
          discount: item.discount || 0,
          stockDeduction: calculateStockDeduction(item.product, item.quantity) // Cantidad real a descontar del stock
        })),
        notes: ''
      };
      
      console.log('📦 Datos de venta a enviar:', JSON.stringify(saleData, null, 2));
      
      // Verificar campos obligatorios
      if (!saleData.userId || saleData.userId === '1') {
        setError('Error: Debe iniciar sesión para realizar ventas');
        setProcessingPayment(false);
        return;
      }
      
      if (!saleData.items || saleData.items.length === 0) {
        setError('Error: No hay productos en el carrito');
        setProcessingPayment(false);
        return;
      }
      
      console.log('✅ Datos válidos, enviando venta al servidor...');
      await apiService.createSale(saleData);
      
      // Guardar datos de la venta para reimpresión
      const saleDataWithCart: LastSaleData = {
        ...saleData,
        cartItems: [...cartItems],
        customerName: customerName
      };
      setLastSaleData(saleDataWithCart);
      
      // Imprimir factura automáticamente
      printInvoice(saleData);
      
      // Limpiar carrito y mostrar mensaje de éxito
      setCartItems([]);
      setSelectedCustomerId('');
      setCustomerName('Cliente Mostrador');
      setPaymentMethod('CASH');
      setSuccessMessage('¡Venta registrada correctamente! La factura se está imprimiendo...');
      
      // Refrescar la lista de productos para mostrar stock actualizado
      setSuccessMessage('¡Venta registrada correctamente! Actualizando stock...');
      await loadProductsAndCategories();
      setSuccessMessage('¡Venta completada! Stock actualizado correctamente.');
      
      // Ocultar mensaje de éxito después de 3 segundos
      setTimeout(() => {
        setSuccessMessage('');
      }, 3000);
      
      setProcessingPayment(false);
    } catch (error) {
      console.error('Error al procesar la venta:', error);
      setError('Error al procesar la venta');
      setProcessingPayment(false);
    }
  };

  const { subtotal, discount, tax, total } = calculateTotals();

  return (
    <Container fluid className="py-4">
      {/* Header Moderno */}
      <div className="dashboard-header mb-4">
        <Row className="align-items-center">
          <Col>
            <h2 className="mb-1">
              <ShoppingCart className="me-3" size={32} />
              Punto de Venta
            </h2>
            <p className="mb-0">Sistema de facturación y ventas</p>
          </Col>
          <Col xs="auto">
            <div className="d-flex gap-2">
              <Button
                variant="outline-light"
                onClick={() => setViewMode(viewMode === 'grid' ? 'table' : 'grid')}
                className="d-flex align-items-center"
              >
                {viewMode === 'grid' ? <List size={20} /> : <Grid size={20} />}
                <span className="ms-2 d-none d-sm-inline">
                  {viewMode === 'grid' ? 'Vista Tabla' : 'Vista Tarjetas'}
                </span>
              </Button>
              <Button
                variant="outline-light"
                onClick={() => setShowFilters(!showFilters)}
                className="d-flex align-items-center"
              >
                <Filter size={20} />
                <span className="ms-2 d-none d-sm-inline">Filtros</span>
              </Button>
            </div>
          </Col>
        </Row>
      </div>

      {error && (
        <Alert variant="danger" onClose={() => setError('')} dismissible>
          {error}
        </Alert>
      )}
      
      {successMessage && (
        <Alert variant="success" onClose={() => setSuccessMessage('')} dismissible>
          {successMessage}
        </Alert>
      )}

      <Row>
        {/* Columna izquierda: Productos */}
        <Col lg={7}>
          <Card className="content-card border-0 shadow-sm mb-4">
            <Card.Header className="bg-white border-0 p-4">
              <div className="d-flex align-items-center justify-content-between mb-3">
                <div className="d-flex align-items-center">
                  <div className="content-header-icon bg-primary bg-opacity-10 p-2 rounded-3 me-3">
                    <Package className="text-primary" size={24} />
                  </div>
                  <div>
                    <h5 className="mb-0 fw-bold">Catálogo de Productos</h5>
                    <small className="text-muted">
                      {Array.isArray(filteredProducts) ? filteredProducts.length : 0} productos disponibles
                    </small>
                  </div>
                </div>
              </div>
              
              {/* Barra de búsqueda y filtros modernos */}
              <Row className="g-3">
                <Col md={6}>
                  <InputGroup>
                    <InputGroup.Text>
                      <Search size={16} />
                    </InputGroup.Text>
                    <Form.Control
                      type="search"
                      placeholder="Buscar por nombre, SKU o código..."
                      value={searchTerm}
                      onChange={handleSearch}
                      className="border-start-0"
                    />
                  </InputGroup>
                </Col>
                <Col md={4}>
                  <Form.Select 
                    value={selectedCategory} 
                    onChange={handleCategoryFilter}
                    className="form-select-modern"
                  >
                    <option value="">🏷️ Todas las categorías</option>
                    {Array.isArray(categories) && categories.map(category => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </Form.Select>
                </Col>
                <Col md={2}>
                  <Button
                    variant="outline-primary"
                    onClick={() => setViewMode(viewMode === 'grid' ? 'table' : 'grid')}
                    className="w-100"
                  >
                    {viewMode === 'grid' ? <List size={16} /> : <Grid size={16} />}
                  </Button>
                </Col>
              </Row>
            </Card.Header>
            
            <Card.Body className="p-0">
              {loading ? (
                <div className="text-center py-5">
                  <Spinner animation="border" />
                  <p className="mt-3 text-muted">Cargando productos...</p>
                </div>
              ) : viewMode === 'table' ? (
                /* Vista de Tabla Compacta */
                <div className="table-responsive" style={{ maxHeight: '500px', overflowY: 'auto' }}>
                  <Table className="table-modern mb-0" hover>
                    <thead className="sticky-top">
                      <tr>
                        <th className="border-0 ps-4">Producto</th>
                        <th className="border-0">SKU</th>
                        <th className="border-0">Stock</th>
                        <th className="border-0">Precio</th>
                        <th className="border-0 pe-4 text-center">Acción</th>
                      </tr>
                    </thead>
                    <tbody>
                      {Array.isArray(filteredProducts) && filteredProducts.length > 0 ? (
                        filteredProducts.map((product, index) => (
                          <tr 
                            key={product.id} 
                            className={`cursor-pointer ${index % 2 === 0 ? 'table-row-even' : ''}`}
                            onClick={() => handleAddToCart(product)}
                          >
                            <td className="ps-4 py-3">
                              <div className="d-flex align-items-center">
                                <div className="product-icon bg-primary bg-opacity-10 p-2 rounded me-3">
                                  <Package size={16} className="text-primary" />
                                </div>
                                <div>
                                  <div className="fw-medium text-dark">{product.name}</div>
                                  <small className="text-muted">{product.description || 'Sin descripción'}</small>
                                </div>
                              </div>
                            </td>
                            <td className="py-3">
                              <Badge className="bg-light text-dark border">{product.sku}</Badge>
                            </td>
                            <td className="py-3">
                              <span className={`fw-medium ${Number(product.currentStock) < Number(product.minStock) ? 'text-danger' : 'text-success'}`}>
                                {product.currentStock} {product.unit}
                              </span>
                              {(() => {
                                const dimensions = getProductDimensions(product);
                                if (dimensions) {
                                  const availableUnits = Math.floor(Number(product.currentStock) / dimensions.dimension);
                                  return (
                                    <div><small className="text-muted">({availableUnits} unidades de {dimensions.dimension}{product.unit})</small></div>
                                  );
                                }
                                return null;
                              })()}
                              {Number(product.currentStock) < Number(product.minStock) && (
                                <div><small className="text-danger">⚠️ Stock bajo</small></div>
                              )}
                            </td>
                            <td className="py-3">
                              <span className="fw-bold text-primary fs-6">
                                {formatPrice(product.retailPrice)}
                              </span>
                            </td>
                            <td className="pe-4 py-3 text-center">
                              <Button
                                size="sm"
                                variant="outline-primary"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleAddToCart(product);
                                }}
                                className="btn-add-product"
                              >
                                <Plus size={14} />
                              </Button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={5} className="text-center py-5">
                            <div className="empty-state">
                              <Package size={48} className="text-muted mb-3" />
                              <h6 className="text-muted">No se encontraron productos</h6>
                              <p className="text-muted mb-0">
                                Intenta ajustar los filtros de búsqueda
                              </p>
                            </div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </Table>
                </div>
              ) : (
                /* Vista de Tarjetas (Grid) */
                <div className="p-4">
                  <div className="row g-3">
                    {Array.isArray(filteredProducts) && filteredProducts.length > 0 ? (
                      filteredProducts.map(product => (
                        <div key={product.id} className="col-md-6 col-xl-4">
                          <Card 
                            className="h-100 product-card-grid border-0 shadow-sm"
                            onClick={() => handleAddToCart(product)}
                          >
                            <Card.Body className="p-3">
                              <div className="d-flex align-items-start justify-content-between mb-3">
                                <div className="product-icon bg-primary bg-opacity-10 p-2 rounded">
                                  <Package size={20} className="text-primary" />
                                </div>
                                <Badge className="bg-light text-dark border">{product.sku}</Badge>
                              </div>
                              
                              <h6 className="card-title mb-2 fw-bold">{product.name}</h6>
                              <p className="card-text text-muted small mb-3">
                                {product.description || 'Sin descripción'}
                              </p>
                              
                              <div className="d-flex justify-content-between align-items-center mb-3">
                                <div>
                                  <small className="text-muted d-block">Stock disponible</small>
                                  <span className={`fw-medium ${Number(product.currentStock) < Number(product.minStock) ? 'text-danger' : 'text-success'}`}>
                                    {product.currentStock} {product.unit}
                                  </span>
                                  {(() => {
                                    const dimensions = getProductDimensions(product);
                                    if (dimensions) {
                                      const availableUnits = Math.floor(Number(product.currentStock) / dimensions.dimension);
                                      return (
                                        <small className="text-muted d-block">
                                          ({availableUnits} unidades de {dimensions.dimension}{product.unit})
                                        </small>
                                      );
                                    }
                                    return null;
                                  })()}
                                </div>
                                <div className="text-end">
                                  <small className="text-muted d-block">Precio</small>
                                  <span className="fw-bold text-primary">
                                    {formatPrice(product.retailPrice)}
                                  </span>
                                </div>
                              </div>
                              
                              <Button
                                variant="outline-primary"
                                size="sm"
                                className="w-100"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleAddToCart(product);
                                }}
                              >
                                <Plus size={14} className="me-2" />
                                Agregar al carrito
                              </Button>
                            </Card.Body>
                          </Card>
                        </div>
                      ))
                    ) : (
                      <Col>
                        <div className="empty-state text-center py-5">
                          <Package size={64} className="text-muted mb-3" />
                          <h5 className="text-muted">No se encontraron productos</h5>
                          <p className="text-muted">
                            Intenta ajustar los filtros de búsqueda
                          </p>
                        </div>
                      </Col>
                    )}
                  </div>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
        
        {/* Columna derecha: Carrito */}
        <Col lg={5}>
          <Card className="content-card border-0 shadow-sm mb-4">
            <Card.Header className="bg-white border-0 p-4">
              <div className="d-flex align-items-center justify-content-between">
                <div className="d-flex align-items-center">
                  <div className="content-header-icon bg-success bg-opacity-10 p-2 rounded-3 me-3">
                    <ShoppingCart className="text-success" size={24} />
                  </div>
                  <div>
                    <h5 className="mb-0 fw-bold">Carrito de Compra</h5>
                    <small className="text-muted">
                      {cartItems.length} {cartItems.length === 1 ? 'producto' : 'productos'}
                    </small>
                  </div>
                </div>
                <Button
                  variant="outline-primary"
                  size="sm"
                  onClick={handleOpenCustomerModal}
                  className="btn-select-customer"
                >
                  <UserPlus size={16} className="me-2" />
                  {selectedCustomerId ? (
                    <span className="d-none d-sm-inline">{customerName}</span>
                  ) : (
                    <span>Cliente</span>
                  )}
                </Button>
              </div>
            </Card.Header>
            
            <Card.Body className="p-0">
              {cartItems.length > 0 ? (
                <>
                  {/* Lista de productos del carrito */}
                  <div className="cart-items" style={{ maxHeight: '300px', overflowY: 'auto' }}>
                    {cartItems.map((item, index) => (
                      <div key={item.productId} className="cart-item border-bottom p-3">
                        <div className="d-flex align-items-start">
                          <div className="product-icon bg-primary bg-opacity-10 p-2 rounded me-3">
                            <Package size={16} className="text-primary" />
                          </div>
                          
                          <div className="flex-grow-1">
                            <div className="d-flex justify-content-between align-items-start mb-2">
                              <div>
                                <h6 className="mb-1 fw-medium">{item.product.name}</h6>
                                <small className="text-muted d-block">{item.product.sku}</small>
                                {(() => {
                                  const dimensions = getProductDimensions(item.product);
                                  if (dimensions) {
                                    const totalStock = calculateStockDeduction(item.product, item.quantity);
                                    return (
                                      <small className="text-info d-block">
                                        📏 {item.quantity} unidad{item.quantity !== 1 ? 'es' : ''} = {totalStock} {item.product.unit}
                                      </small>
                                    );
                                  }
                                  return null;
                                })()}
                              </div>
                              <Button
                                variant="outline-danger"
                                size="sm"
                                onClick={() => handleRemoveCartItem(index)}
                                className="btn-remove"
                              >
                                <X size={14} />
                              </Button>
                            </div>
                            
                            <div className="d-flex justify-content-between align-items-center">
                              <div className="quantity-controls d-flex align-items-center">
                                <Button 
                                  variant="outline-secondary" 
                                  size="sm"
                                  onClick={() => handleUpdateCartItem(index, item.quantity - 1)}
                                  className="btn-quantity"
                                >
                                  <Minus size={12} />
                                </Button>
                                <span className="quantity-display mx-3 fw-medium">
                                  {item.quantity}
                                </span>
                                <Button 
                                  variant="outline-secondary" 
                                  size="sm"
                                  onClick={() => handleUpdateCartItem(index, item.quantity + 1)}
                                  className="btn-quantity"
                                >
                                  <Plus size={12} />
                                </Button>
                              </div>
                              
                              <div className="text-end">
                                <div className="price-per-unit text-muted small">
                                  {formatPrice(item.unitPrice)} c/u
                                </div>
                                <div className="subtotal fw-bold text-primary">
                                  {formatPrice(item.subtotal)}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  {/* Resumen de totales */}
                  <div className="cart-summary bg-light p-4">
                    <div className="summary-row d-flex justify-content-between mb-2">
                      <span className="text-muted">Subtotal:</span>
                      <span className="fw-medium">{formatPrice(subtotal)}</span>
                    </div>
                    
                    <div className="summary-row d-flex justify-content-between mb-2">
                      <span className="text-muted">Descuento:</span>
                      <span className="fw-medium text-success">-{formatPrice(discount)}</span>
                    </div>
                    
                    <div className="summary-row d-flex justify-content-between mb-3 pb-3 border-bottom">
                      <span className="text-muted">Impuestos:</span>
                      <span className="fw-medium">{formatPrice(tax)}</span>
                    </div>
                    
                    <div className="summary-total d-flex justify-content-between mb-4">
                      <span className="h5 fw-bold mb-0">Total:</span>
                      <span className="h4 fw-bold text-success mb-0">{formatPrice(total)}</span>
                    </div>
                  </div>
                  
                  {/* Métodos de pago */}
                  <div className="payment-section p-4 border-top">
                    <h6 className="fw-bold mb-3">Método de Pago</h6>
                    
                    <div className="payment-methods mb-4">
                      <Row className="g-2">
                        <Col xs={6}>
                          <Button
                            variant={paymentMethod === 'CASH' ? 'primary' : 'outline-primary'}
                            className="w-100 payment-btn"
                            onClick={() => setPaymentMethod('CASH')}
                          >
                            💵 Efectivo
                          </Button>
                        </Col>
                        <Col xs={6}>
                          <Button
                            variant={paymentMethod === 'CARD' ? 'primary' : 'outline-primary'}
                            className="w-100 payment-btn"
                            onClick={() => setPaymentMethod('CARD')}
                          >
                            💳 Tarjeta
                          </Button>
                        </Col>
                        <Col xs={6}>
                          <Button
                            variant={paymentMethod === 'TRANSFER' ? 'primary' : 'outline-primary'}
                            className="w-100 payment-btn"
                            onClick={() => setPaymentMethod('TRANSFER')}
                          >
                            🏦 Transferencia
                          </Button>
                        </Col>
                        <Col xs={6}>
                          <Button
                            variant={paymentMethod === 'CREDIT' ? 'primary' : 'outline-primary'}
                            className="w-100 payment-btn"
                            onClick={() => setPaymentMethod('CREDIT')}
                          >
                            📋 Crédito
                          </Button>
                        </Col>
                      </Row>
                    </div>
                    
                    <div className="d-grid">
                      <Button 
                        variant="success" 
                        size="lg"
                        onClick={handleCompleteSale}
                        disabled={processingPayment}
                        className="btn-complete-sale"
                      >
                        {processingPayment ? (
                          <>
                            <Spinner animation="border" size="sm" className="me-2" />
                            Procesando venta...
                          </>
                        ) : (
                          <>
                            <CreditCard className="me-2" size={20} />
                            Completar Venta - {formatPrice(total)}
                          </>
                        )}
                      </Button>
                    </div>
                    
                    {/* Botón para reimprimir factura si hay una venta exitosa reciente */}
                    {successMessage && lastSaleData && (
                      <div className="d-grid mt-2">
                        <Button 
                          variant="outline-primary" 
                          size="sm"
                          onClick={() => printInvoice(lastSaleData)}
                          className="btn-reprint"
                        >
                          <Printer className="me-2" size={16} />
                          Reimprimir Factura
                        </Button>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="text-center py-5">
                  <ShoppingCart size={48} className="text-muted mb-3" />
                  <p className="mb-0">El carrito está vacío</p>
                  <p className="text-muted">Seleccione productos del catálogo</p>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Modal para seleccionar cliente */}
      <Modal
        show={showCustomerModal}
        onHide={() => setShowCustomerModal(false)}
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title>Seleccionar Cliente</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {/* Buscador de clientes */}
          <Form.Group className="mb-3">
            <Form.Control
              type="text"
              placeholder="Buscar cliente por nombre, empresa o email..."
              value={customerSearchTerm}
              onChange={(e) => setCustomerSearchTerm(e.target.value)}
            />
          </Form.Group>

          {/* Cliente por defecto */}
          <div className="mb-3">
            <Button 
              variant="outline-secondary" 
              onClick={() => handleSelectCustomer('', 'Cliente Mostrador')}
              className="w-100"
            >
              <UserPlus size={16} className="me-2" />
              Cliente Mostrador (Venta sin registro)
            </Button>
          </div>

          {/* Lista de clientes */}
          {loadingCustomers ? (
            <div className="text-center py-3">
              <Spinner animation="border" size="sm" />
              <p className="mt-2 mb-0">Cargando clientes...</p>
            </div>
          ) : (
            <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
              {filteredCustomers.length > 0 ? (
                <Table hover>
                  <thead>
                    <tr>
                      <th>Cliente</th>
                      <th>Email</th>
                      <th>Acción</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCustomers.map((customer) => (
                      <tr key={customer.id}>
                        <td>
                          <div>
                            <strong>
                              {customer.businessName || `${customer.firstName} ${customer.lastName}`}
                            </strong>
                            {customer.businessName && (
                              <small className="d-block text-muted">
                                {customer.firstName} {customer.lastName}
                              </small>
                            )}
                          </div>
                        </td>
                        <td>
                          <small className="text-muted">{customer.email}</small>
                        </td>
                        <td>
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => handleSelectCustomer(
                              customer.id,
                              customer.businessName || `${customer.firstName} ${customer.lastName}`
                            )}
                          >
                            Seleccionar
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              ) : (
                <div className="text-center py-3">
                  <p className="mb-0">No se encontraron clientes</p>
                  <small className="text-muted">
                    {customerSearchTerm ? 'Intente con otros términos de búsqueda' : 'No hay clientes registrados'}
                  </small>
                </div>
              )}
            </div>
          )}
        </Modal.Body>
      </Modal>
      
      {/* Estilos adicionales se encuentran en el archivo CSS */}
    </Container>
  );
};

export default POS;
