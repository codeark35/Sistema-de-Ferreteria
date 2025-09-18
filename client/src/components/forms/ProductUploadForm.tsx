import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Form, Button, Card, Tabs, Tab, Spinner, Alert } from 'react-bootstrap';
import { ArrowLeft, Save } from 'lucide-react';
import api from '../../services/api';
import type { Product, Category, Brand, Location } from '../../types/api';
import { formatPrice } from '../../utils/currency';

// Interfaz para el formulario de carga de producto
interface ProductUploadFormProps {
  onSuccess?: (product: Product) => void;
  onCancel?: () => void;
  initialData?: Partial<Product>;
}

// Componente principal para el formulario de carga de productos
const ProductUploadForm: React.FC<ProductUploadFormProps> = ({ 
  onSuccess, 
  onCancel,
  initialData 
}) => {
  // Función para normalizar datos del backend
  const normalizeProductData = (data?: Partial<Product>) => {
    if (!data) return {};
    
    return {
      ...data,
      costPrice: data.costPrice ? Number(data.costPrice) : undefined,
      retailPrice: data.retailPrice ? Number(data.retailPrice) : undefined,
      wholesalePrice: data.wholesalePrice ? Number(data.wholesalePrice) : undefined,
      currentStock: data.currentStock ? Number(data.currentStock) : undefined,
      minStock: data.minStock ? Number(data.minStock) : undefined,
      maxStock: data.maxStock ? Number(data.maxStock) : undefined,
      taxRate: data.taxRate ? Number(data.taxRate) : undefined,
      weight: data.weight ? Number(data.weight) : undefined,
    };
  };

  // Estados para datos del formulario
  const [formData, setFormData] = useState<Partial<Product>>({
    sku: '',
    barcode: '',
    name: '',
    description: '',
    manufacturerCode: '',
    type: 'UNIT',
    unit: 'UN',
    costPrice: 0,
    retailPrice: 0,
    wholesalePrice: 0,
    currentStock: 0,
    minStock: 5,
    maxStock: 50,
    isActive: true,
    isTaxable: true,
    taxRate: 10,
    weight: undefined,
    categoryId: '',
    brandId: '',
    locationId: '',
    ...normalizeProductData(initialData)
  });

  // Estados para datos relacionados
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [activeTab, setActiveTab] = useState('basic');
  
  // Estados para UI
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  
  // Cargar datos relacionados cuando el componente se monta
  useEffect(() => {
    loadRelatedData();
  }, []);

  // Función para cargar categorías, marcas y ubicaciones
  const loadRelatedData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const [categoriesResponse, brandsResponse, locationsResponse] = await Promise.all([
        api.getCategories(),
        api.getBrands(),
        api.getLocations()
      ]);
      
      setCategories(categoriesResponse);
      setBrands(brandsResponse);
      setLocations(locationsResponse);
    } catch (err) {
      console.error('Error cargando datos relacionados:', err);
      setError('Error al cargar datos relacionados. Por favor, recargue la página.');
    } finally {
      setLoading(false);
    }
  };

  const getUnitOptions = (type: string) => {
    switch (type) {
      case 'UNIT':
        return [
          { value: 'UN', label: 'UN - Unidad' },
          { value: 'PZA', label: 'PZA - Pieza' },
          { value: 'PAR', label: 'PAR - Par' },
     /*      { value: '2M', label: '2M - 2 Metros' },
          { value: '3M', label: '3M - 3 Metros' },
          { value: '4M', label: '4M - 4 Metros' },
          { value: '6M', label: '6M - 6 Metros' },
          { value: '12M', label: '12M - 12 Metros' } ,*/
        ];
      case 'WEIGHT':
        return [
          { value: 'KG', label: 'KG - Kilogramo' },
          { value: 'G', label: 'G - Gramo' },
          { value: 'LB', label: 'LB - Libra' },
          { value: 'OZ', label: 'OZ - Onza' },
          { value: 'TON', label: 'TON - Tonelada' },
        ];
      case 'LENGTH':
        return [
          { value: 'M', label: 'M - Metro' },
          { value: 'CM', label: 'CM - Centímetro' },
          { value: 'MM', label: 'MM - Milímetro' },
          { value: 'IN', label: 'IN - Pulgada' },
          { value: 'FT', label: 'FT - Pie' },
        ];
      case 'AREA':
        return [
          { value: 'M2', label: 'M² - Metro cuadrado' },
          { value: 'CM2', label: 'CM² - Centímetro cuadrado' },
          { value: 'FT2', label: 'FT² - Pie cuadrado' },
        ];
      case 'VOLUME':
        return [
          { value: 'L', label: 'L - Litro' },
          { value: 'ML', label: 'ML - Mililitro' },
          { value: 'M3', label: 'M³ - Metro cúbico' },
          { value: 'GAL', label: 'GAL - Galón' },
        ];
      case 'KIT':
        return [
          { value: 'KIT', label: 'KIT - Kit/Conjunto' },
          { value: 'SET', label: 'SET - Juego' },
          { value: 'PACK', label: 'PACK - Paquete' },
        ];
      default:
        return [
          { value: 'UN', label: 'UN - Unidad' },
        ];
    }
  };

  // Manejar cambios en el formulario
  const handleChange = (field: keyof Product, value: unknown) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Limpiar error del campo cuando cambia
    if (formErrors[field]) {
      setFormErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  // Validar el formulario antes de enviar
  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};
    
    // Validaciones básicas
    if (!formData.name?.trim()) {
      errors.name = 'El nombre del producto es obligatorio';
    }
    
    // SKU es opcional - se generará automáticamente si no se proporciona
    
    if (!formData.categoryId) {
      errors.categoryId = 'Debe seleccionar una categoría';
    }
    
    if (formData.retailPrice === undefined || formData.retailPrice <= 0) {
      errors.retailPrice = 'El precio de venta debe ser mayor que cero';
    }
    
    if (formData.costPrice === undefined || formData.costPrice <= 0) {
      errors.costPrice = 'El precio de costo debe ser mayor que cero';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Manejar envío del formulario
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      // Si hay errores, cambiar a la primera pestaña con errores
      const fieldsInBasicTab = ['name', 'sku', 'barcode', 'description', 'categoryId', 'brandId', 'type', 'unit'];
      const fieldsInPricingTab = ['retailPrice', 'costPrice', 'wholesalePrice', 'taxRate'];
      const fieldsInInventoryTab = ['currentStock', 'minStock', 'maxStock', 'locationId'];
      
      const errorFields = Object.keys(formErrors);
      
      if (errorFields.some(field => fieldsInBasicTab.includes(field))) {
        setActiveTab('basic');
      } else if (errorFields.some(field => fieldsInPricingTab.includes(field))) {
        setActiveTab('pricing');
      } else if (errorFields.some(field => fieldsInInventoryTab.includes(field))) {
        setActiveTab('inventory');
      }
      
      return;
    }
    
    setSubmitting(true);
    setError(null);
    
    try {
      let product: Product;
      
      // Asegurarse de que los campos requeridos estén presentes
      const productData = {
        ...(formData.sku?.trim() && { sku: formData.sku.trim() }), // Solo enviar SKU si tiene valor
        barcode: formData.barcode || undefined,
        name: formData.name || '',
        description: formData.description || undefined,
        manufacturerCode: formData.manufacturerCode || undefined,
        type: formData.type || 'UNIT' as const,
        unit: formData.unit || 'UN',
        costPrice: (formData.costPrice || 0).toString(),
        retailPrice: (formData.retailPrice || 0).toString(),
        wholesalePrice: (formData.wholesalePrice || 0).toString(),
        currentStock: (formData.currentStock || 0).toString(),
        minStock: (formData.minStock || 0).toString(),
        maxStock: formData.maxStock ? formData.maxStock.toString() : undefined,
        isActive: formData.isActive ?? true,
        isTaxable: formData.isTaxable ?? true,
        taxRate: (formData.taxRate || 21).toString(),
        weight: formData.weight ? formData.weight.toString() : undefined,
        categoryId: formData.categoryId || '',
        brandId: formData.brandId || undefined,
        locationId: formData.locationId || undefined
      };
      
      if (initialData?.id) {
        // Actualizar producto existente
        product = await api.updateProduct(initialData.id, productData);
      } else {
        // Crear nuevo producto
        product = await api.createProduct(productData);
      }
      
      if (onSuccess) {
        onSuccess(product);
      }
    } catch (err) {
      console.error('Error al guardar el producto:', err);
      const errorMsg = err instanceof Error
        ? err.message
        : 'Error al guardar el producto. Verifique los datos e intente nuevamente.';
      setError(errorMsg);
    } finally {
      setSubmitting(false);
    }
  };

  // Si está cargando datos relacionados
  if (loading) {
    return (
      <div className="text-center my-5">
        <Spinner animation="border" />
        <p className="mt-3">Cargando datos...</p>
      </div>
    );
  }

  return (
    <Container fluid>
      <Form onSubmit={handleSubmit}>
        <Row className="mb-4">
          <Col>
            <div className="d-flex justify-content-between align-items-center">
              <h2>{initialData?.id ? 'Editar Producto' : 'Nuevo Producto'}</h2>
              <div>
                <Button 
                  variant="outline-secondary" 
                  className="me-2" 
                  onClick={onCancel}
                  disabled={submitting}
                >
                  <ArrowLeft size={18} className="me-1" /> Cancelar
                </Button>
                <Button 
                  variant="primary" 
                  type="submit"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <Spinner animation="border" size="sm" className="me-2" />
                      Guardando...
                    </>
                  ) : (
                    <>
                      <Save size={18} className="me-1" /> Guardar Producto
                    </>
                  )}
                </Button>
              </div>
            </div>
            
            {error && (
              <Alert variant="danger" className="mt-3">
                {error}
              </Alert>
            )}
          </Col>
        </Row>
        
        <Card>
          <Card.Body>
            <Tabs
              activeKey={activeTab}
              onSelect={(k) => k && setActiveTab(k)}
              className="mb-4"
            >
              {/* Pestaña de Información Básica */}
              <Tab eventKey="basic" title="Información Básica">
                <Row>
                  <Col md={8}>
                    <Form.Group className="mb-3">
                      <Form.Label>Nombre del Producto *</Form.Label>
                      <Form.Control
                        type="text"
                        value={formData.name || ''}
                        onChange={(e) => handleChange('name', e.target.value)}
                        isInvalid={!!formErrors.name}
                      />
                      <Form.Control.Feedback type="invalid">
                        {formErrors.name}
                      </Form.Control.Feedback>
                    </Form.Group>

                    <Row>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>SKU (Opcional)</Form.Label>
                          <Form.Control
                            type="text"
                            value={formData.sku || ''}
                            onChange={(e) => handleChange('sku', e.target.value)}
                            placeholder="Ej: HER-001"
                            isInvalid={!!formErrors.sku}
                          />
                          <Form.Text className="text-muted">
                            Si se deja vacío, se generará automáticamente basado en la categoría
                          </Form.Text>
                          <Form.Control.Feedback type="invalid">
                            {formErrors.sku}
                          </Form.Control.Feedback>
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Código de Barras</Form.Label>
                          <Form.Control
                            type="text"
                            value={formData.barcode || ''}
                            onChange={(e) => handleChange('barcode', e.target.value)}
                          />
                          <Form.Text className="text-muted">
                            Código de barras (opcional)
                          </Form.Text>
                        </Form.Group>
                      </Col>
                    </Row>

                    <Form.Group className="mb-3">
                      <Form.Label>Descripción</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={3}
                        value={formData.description || ''}
                        onChange={(e) => handleChange('description', e.target.value)}
                      />
                    </Form.Group>

                    <Row>
                      <Col md={4}>
                        <Form.Group className="mb-3">
                          <Form.Label>Categoría *</Form.Label>
                          <Form.Select
                            value={formData.categoryId || ''}
                            onChange={(e) => handleChange('categoryId', e.target.value)}
                            isInvalid={!!formErrors.categoryId}
                          >
                            <option value="">Seleccionar categoría</option>
                            {categories.map(category => (
                              <option key={category.id} value={category.id}>
                                {category.name}
                              </option>
                            ))}
                          </Form.Select>
                          <Form.Control.Feedback type="invalid">
                            {formErrors.categoryId}
                          </Form.Control.Feedback>
                        </Form.Group>
                      </Col>
                      <Col md={4}>
                        <Form.Group className="mb-3">
                          <Form.Label>Marca</Form.Label>
                          <Form.Select
                            value={formData.brandId || ''}
                            onChange={(e) => handleChange('brandId', e.target.value || undefined)}
                          >
                            <option value="">Seleccionar marca</option>
                            {brands.map(brand => (
                              <option key={brand.id} value={brand.id}>
                                {brand.name}
                              </option>
                            ))}
                          </Form.Select>
                        </Form.Group>
                      </Col>
                      <Col md={4}>
                        <Form.Group className="mb-3">
                          <Form.Label>Tipo de Producto</Form.Label>
                          <Form.Select
                            value={formData.type || 'UNIT'}
                            onChange={(e) => handleChange('type', e.target.value)}
                          >
                            <option value="UNIT">Por Unidad</option>
                            <option value="WEIGHT">Por Peso</option>
                            <option value="LENGTH">Por Longitud</option>
                            <option value="AREA">Por Área</option>
                            <option value="VOLUME">Por Volumen</option>
                            <option value="KIT">Kit/Conjunto</option>
                          </Form.Select>
                        </Form.Group>
                      </Col>
                      <Col md={4}>
                        <Form.Group className="mb-3">
                          <Form.Label>Unidad de Medida</Form.Label>
                          <Form.Select
                            value={formData.unit || 'UN'}
                            onChange={(e) => handleChange('unit', e.target.value)}
                          >
                            {getUnitOptions(formData.type || 'UNIT').map(option => (
                              <option key={option.value} value={option.value}>
                                {option.label}
                              </option>
                            ))}
                          </Form.Select>
                          <Form.Text className="text-muted">
                            Selecciona la unidad de medida más apropiada
                          </Form.Text>
                        </Form.Group>
                      </Col>
                    </Row>
                  </Col>
                  <Col md={4}>
                    {/* Imagen del producto - Comentado hasta implementar carga de imágenes */}
                    {/*
                    
                    
                    <Card className="mb-3">
                      <Card.Header>Imagen del Producto</Card.Header>
                      <Card.Body>
                        <div className="text-center mb-3">
                          <div 
                            className="image-placeholder" 
                            style={{ 
                              height: '200px', 
                              display: 'flex', 
                              alignItems: 'center', 
                              justifyContent: 'center',
                              border: '1px dashed #ccc',
                              borderRadius: '4px',
                              backgroundColor: '#f8f9fa',
                              overflow: 'hidden'
                            }}
                          >
                            <div className="text-center text-muted">
                              <ImageIcon size={48} />
                              <p className="mt-2 mb-0">Sin imagen</p>
                            </div>
                          </div>
                        </div>
                        <div className="d-grid gap-2">
                          <Button 
                            variant="outline-primary" 
                            onClick={handleImageUpload}
                            disabled={submitting}
                          >
                            Subir imagen
                          </Button>
                        </div>
                      </Card.Body>
                    </Card>
                    }*/}

                    <Form.Group className="mb-3">
                      <Form.Label>Estado</Form.Label>
                      <Form.Check
                        type="switch"
                        id="isActive-switch"
                        label={formData.isActive ? "Activo" : "Inactivo"}
                        checked={formData.isActive || false}
                        onChange={(e) => handleChange('isActive', e.target.checked)}
                      />
                    </Form.Group>

                    <Form.Group className="mb-3">
                      <Form.Label>Gravado con impuestos</Form.Label>
                      <Form.Check
                        type="switch"
                        id="isTaxable-switch"
                        label={formData.isTaxable ? "Sí" : "No"}
                        checked={formData.isTaxable || false}
                        onChange={(e) => handleChange('isTaxable', e.target.checked)}
                      />
                    </Form.Group>
                  </Col>
                </Row>
              </Tab>

              {/* Pestaña de Precios */}
              <Tab eventKey="pricing" title="Precios y Costos">
                <Row>
                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Label>Precio de Venta *</Form.Label>
                      <Form.Control
                        type="number"
                        step="0.01"
                        min="0"
                        value={formData.retailPrice || 0}
                        onChange={(e) => handleChange('retailPrice', parseFloat(e.target.value) || 0)}
                        isInvalid={!!formErrors.retailPrice}
                      />
                      <Form.Control.Feedback type="invalid">
                        {formErrors.retailPrice}
                      </Form.Control.Feedback>
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Label>Precio de Costo *</Form.Label>
                      <Form.Control
                        type="number"
                        step="0.01"
                        min="0"
                        value={formData.costPrice || 0}
                        onChange={(e) => handleChange('costPrice', parseFloat(e.target.value) || 0)}
                        isInvalid={!!formErrors.costPrice}
                      />
                      <Form.Control.Feedback type="invalid">
                        {formErrors.costPrice}
                      </Form.Control.Feedback>
                      <Form.Text className="text-muted">
                        Costo de adquisición
                      </Form.Text>
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Label>Precio Mayorista</Form.Label>
                      <Form.Control
                        type="number"
                        step="0.01"
                        min="0"
                        value={formData.wholesalePrice || 0}
                        onChange={(e) => handleChange('wholesalePrice', parseFloat(e.target.value) || 0)}
                      />
                      <Form.Text className="text-muted">
                        Precio para ventas al por mayor
                      </Form.Text>
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Label>Tasa de Impuesto (%)</Form.Label>
                      <Form.Control
                        type="number"
                        step="0.01"
                        min="0"
                        max="100"
                        value={formData.taxRate || 21}
                        onChange={(e) => handleChange('taxRate', parseFloat(e.target.value) || 0)}
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Card className="mt-4">
                  <Card.Header>Análisis de Rentabilidad</Card.Header>
                  <Card.Body>
                    <Row>
                      <Col md={6}>
                        <div className="mb-2 d-flex justify-content-between">
                          <strong>Costo:</strong>
                          <span>{formatPrice(formData.costPrice || 0)}</span>
                        </div>
                        <div className="mb-2 d-flex justify-content-between">
                          <strong>Precio de venta:</strong>
                          <span>{formatPrice(formData.retailPrice || 0)}</span>
                        </div>
                        <div className="mb-2 d-flex justify-content-between">
                          <strong>Precio mayorista:</strong>
                          <span>{formatPrice(formData.wholesalePrice || 0)}</span>
                        </div>
                        <div className="mb-2 d-flex justify-content-between">
                          <strong>Impuesto ({(Number(formData.taxRate) || 21).toFixed(1)}%):</strong>
                          <span>{formatPrice(((Number(formData.retailPrice) || 0) * (Number(formData.taxRate) || 21)) / 100)}</span>
                        </div>
                      </Col>
                      <Col md={6}>
                        {Number(formData.costPrice) && Number(formData.retailPrice) ? (
                          <>
                            <div className="mb-2 d-flex justify-content-between">
                              <strong>Ganancia bruta:</strong>
                              <span>{formatPrice((Number(formData.retailPrice) || 0) - (Number(formData.costPrice) || 0))}</span>
                            </div>
                            <div className="mb-2 d-flex justify-content-between">
                              <strong>Margen de ganancia:</strong>
                              <span>{(((Number(formData.retailPrice) - (Number(formData.costPrice) || 0)) / (Number(formData.costPrice) || 1)) * 100).toFixed(2)}%</span>
                            </div>
                          </>
                        ) : (
                          <Alert variant="warning">
                            Complete el costo y precio para ver el análisis de rentabilidad
                          </Alert>
                        )}
                      </Col>
                    </Row>
                  </Card.Body>
                </Card>
              </Tab>

              {/* Pestaña de Inventario */}
              <Tab eventKey="inventory" title="Inventario">
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Ubicación</Form.Label>
                      <Form.Select
                        value={formData.locationId || ''}
                        onChange={(e) => handleChange('locationId', e.target.value || undefined)}
                      >
                        <option value="">Seleccionar ubicación</option>
                        {locations.map(location => (
                          <option key={location.id} value={location.id}>
                            {location.name} - {location.warehouse} 
                            {location.aisle ? `, Pasillo ${location.aisle}` : ''} 
                            {location.shelf ? `, Estante ${location.shelf}` : ''}
                            {location.level ? `, Nivel ${location.level}` : ''}
                          </option>
                        ))}
                      </Form.Select>
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Existencias Actuales</Form.Label>
                      <Form.Control
                        type="number"
                        step="1"
                        min="0"
                        value={formData.currentStock || 0}
                        onChange={(e) => handleChange('currentStock', parseInt(e.target.value) || 0)}
                      />
                    </Form.Group>
                  </Col>
                </Row>
                
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Stock Mínimo</Form.Label>
                      <Form.Control
                        type="number"
                        step="1"
                        min="0"
                        value={formData.minStock || 0}
                        onChange={(e) => handleChange('minStock', parseInt(e.target.value) || 0)}
                      />
                      <Form.Text className="text-muted">
                        Cantidad mínima antes de alertar bajo stock
                      </Form.Text>
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Stock Máximo</Form.Label>
                      <Form.Control
                        type="number"
                        step="1"
                        min="0"
                        value={formData.maxStock || 0}
                        onChange={(e) => handleChange('maxStock', parseInt(e.target.value) || 0)}
                      />
                      <Form.Text className="text-muted">
                        Capacidad máxima recomendada
                      </Form.Text>
                    </Form.Group>
                  </Col>
                </Row>

                <Card className="mt-4 bg-light">
                  <Card.Body>
                    <Card.Title>Información Adicional</Card.Title>
                    <p className="mb-0">
                      Puedes realizar ajustes de inventario y ver el historial de movimientos una vez creado el producto.
                    </p>
                  </Card.Body>
                </Card>
              </Tab>
            </Tabs>
          </Card.Body>
        </Card>

        <Row className="mt-4">
          <Col className="d-flex justify-content-between">
            <Button
              variant="outline-secondary"
              onClick={onCancel}
              disabled={submitting}
            >
              Cancelar
            </Button>
            <Button
              variant="primary"
              type="submit"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <Spinner animation="border" size="sm" className="me-2" />
                  Guardando...
                </>
              ) : (
                <>
                  <Save size={18} className="me-1" /> Guardar Producto
                </>
              )}
            </Button>
          </Col>
        </Row>
      </Form>
    </Container>
  );
};

export default ProductUploadForm;
