import React, { useState, useEffect } from 'react';
import { Form, Button, Card, Row, Col, Spinner, Alert, Tabs, Tab } from 'react-bootstrap';
import apiService from '../../services/api';
import type { Product, Category, Brand, Location } from '../../types/api';

interface ProductFormProps {
  initialData?: Partial<Product>;
  onSuccess: (product: Product) => void;
  onCancel: () => void;
}

const ProductForm: React.FC<ProductFormProps> = ({ initialData, onSuccess, onCancel }) => {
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
    minStock: 0,
    maxStock: 0,
    isActive: true,
    isTaxable: true,
    taxRate: 21,
    weight: 0,
    length: 0,
    width: 0,
    height: 0,
    categoryId: '',
    brandId: '',
    locationId: '',
    ...initialData
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);

  useEffect(() => {
    const loadRelatedData = async () => {
      try {
        const [categoriesData, brandsData, locationsData] = await Promise.all([
          apiService.getCategories(),
          apiService.getBrands(),
          apiService.getLocations()
        ]);
        
        if (Array.isArray(categoriesData)) setCategories(categoriesData);
        if (Array.isArray(brandsData)) setBrands(brandsData);
        if (Array.isArray(locationsData)) setLocations(locationsData);
      } catch (error) {
        console.error('Error al cargar datos relacionados:', error);
      }
    };

    loadRelatedData();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    
    let processedValue: string | number | boolean = value;
    
    // Convertir valores numéricos
    if (type === 'number') {
      processedValue = value === '' ? 0 : Number(value);
    } 
    // Convertir checkbox
    else if (type === 'checkbox') {
      const checkbox = e.target as HTMLInputElement;
      processedValue = checkbox.checked;
    }
    
    setFormData(prev => ({ ...prev, [name]: processedValue }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError('');
      
      // Convertir números a strings para la API
      const apiData = {
        sku: formData.sku || '',
        name: formData.name || '',
        description: formData.description || undefined,
        barcode: formData.barcode || undefined,
        manufacturerCode: formData.manufacturerCode || undefined,
        type: formData.type || 'UNIT',
        unit: formData.unit || '',
        costPrice: formData.costPrice?.toString() || '0',
        retailPrice: formData.retailPrice?.toString() || '0',
        wholesalePrice: formData.wholesalePrice?.toString() || '0',
        currentStock: formData.currentStock?.toString() || '0',
        minStock: formData.minStock?.toString() || '0',
        maxStock: formData.maxStock?.toString(),
        isActive: formData.isActive ?? true,
        isTaxable: formData.isTaxable ?? false,
        taxRate: formData.taxRate?.toString() || '0',
        weight: formData.weight?.toString(),
        length: formData.length?.toString(),
        width: formData.width?.toString(),
        height: formData.height?.toString(),
        categoryId: formData.categoryId || '',
        brandId: formData.brandId || '',
        locationId: formData.locationId || '',
        entityId: formData.entityId || ''
      };

      let result;
      if (initialData?.id) {
        // Actualizar producto existente
        result = await apiService.updateProduct(initialData.id, apiData);
      } else {
        // Crear nuevo producto
        result = await apiService.createProduct(apiData);
      }
      
      setLoading(false);
      onSuccess(result);
    } catch (error) {
      setLoading(false);
      console.error('Error al guardar producto:', error);
      setError('Error al guardar el producto');
    }
  };

  return (
    <Card className="shadow mb-4">
      <Card.Header className="py-3">
        <h6 className="m-0 font-weight-bold">
          {initialData?.id ? 'Editar Producto' : 'Nuevo Producto'}
        </h6>
      </Card.Header>
      <Card.Body>
        {error && (
          <Alert variant="danger" onClose={() => setError('')} dismissible>
            {error}
          </Alert>
        )}

        <Form onSubmit={handleSubmit}>
          <Tabs defaultActiveKey="general" className="mb-4">
            <Tab eventKey="general" title="Información General">
              <Row className="mb-3">
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>SKU <span className="text-danger">*</span></Form.Label>
                    <Form.Control
                      type="text"
                      name="sku"
                      value={formData.sku || ''}
                      onChange={handleChange}
                      required
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Código de Barras</Form.Label>
                    <Form.Control
                      type="text"
                      name="barcode"
                      value={formData.barcode || ''}
                      onChange={handleChange}
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Form.Group className="mb-3">
                <Form.Label>Nombre <span className="text-danger">*</span></Form.Label>
                <Form.Control
                  type="text"
                  name="name"
                  value={formData.name || ''}
                  onChange={handleChange}
                  required
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Descripción</Form.Label>
                <Form.Control
                  as="textarea"
                  name="description"
                  value={formData.description || ''}
                  onChange={handleChange}
                  rows={3}
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Código del Fabricante</Form.Label>
                <Form.Control
                  type="text"
                  name="manufacturerCode"
                  value={formData.manufacturerCode || ''}
                  onChange={handleChange}
                />
              </Form.Group>

              <Row className="mb-3">
                <Col md={6}>
                  <Form.Group>
                    <Form.Label>Tipo de Producto</Form.Label>
                    <Form.Select
                      name="type"
                      value={formData.type || 'UNIT'}
                      onChange={handleChange}
                    >
                      <option value="UNIT">Por Unidad</option>
                      <option value="WEIGHT">Por Peso</option>
                      <option value="LENGTH">Por Longitud/Metro</option>
                      <option value="AREA">Por Área/m²</option>
                      <option value="VOLUME">Por Volumen/m³</option>
                      <option value="KIT">Kit/Combo</option>
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group>
                    <Form.Label>Unidad de Medida</Form.Label>
                    <Form.Control
                      type="text"
                      name="unit"
                      value={formData.unit || 'UN'}
                      onChange={handleChange}
                    />
                    <Form.Text className="text-muted">
                      UN (unidad), KG (kilogramo), M (metro), etc.
                    </Form.Text>
                  </Form.Group>
                </Col>
              </Row>

              <Form.Group className="mb-3">
                <Form.Check
                  type="checkbox"
                  name="isActive"
                  label="Activo"
                  checked={formData.isActive === true}
                  onChange={handleChange}
                />
              </Form.Group>
            </Tab>
            <Tab eventKey="pricing" title="Precios e Impuestos">
              <Row className="mb-3">
                <Col md={4}>
                  <Form.Group>
                    <Form.Label>Precio de Costo</Form.Label>
                    <Form.Control
                      type="number"
                      name="costPrice"
                      value={formData.costPrice || 0}
                      onChange={handleChange}
                      min="0"
                      step="0.01"
                    />
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group>
                    <Form.Label>Precio Minorista</Form.Label>
                    <Form.Control
                      type="number"
                      name="retailPrice"
                      value={formData.retailPrice || 0}
                      onChange={handleChange}
                      min="0"
                      step="0.01"
                    />
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group>
                    <Form.Label>Precio Mayorista</Form.Label>
                    <Form.Control
                      type="number"
                      name="wholesalePrice"
                      value={formData.wholesalePrice || 0}
                      onChange={handleChange}
                      min="0"
                      step="0.01"
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Form.Group className="mb-3">
                <Form.Check
                  type="checkbox"
                  name="isTaxable"
                  label="Aplicar Impuestos"
                  checked={formData.isTaxable === true}
                  onChange={handleChange}
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Tasa de Impuesto (%)</Form.Label>
                <Form.Control
                  type="number"
                  name="taxRate"
                  value={formData.taxRate || 21}
                  onChange={handleChange}
                  min="0"
                  max="100"
                  step="0.01"
                  disabled={!formData.isTaxable}
                />
              </Form.Group>
            </Tab>
            <Tab eventKey="inventory" title="Inventario">
              <Row className="mb-3">
                <Col md={4}>
                  <Form.Group>
                    <Form.Label>Stock Actual</Form.Label>
                    <Form.Control
                      type="number"
                      name="currentStock"
                      value={formData.currentStock || 0}
                      onChange={handleChange}
                      min="0"
                      step="0.001"
                    />
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group>
                    <Form.Label>Stock Mínimo</Form.Label>
                    <Form.Control
                      type="number"
                      name="minStock"
                      value={formData.minStock || 0}
                      onChange={handleChange}
                      min="0"
                      step="0.001"
                    />
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group>
                    <Form.Label>Stock Máximo</Form.Label>
                    <Form.Control
                      type="number"
                      name="maxStock"
                      value={formData.maxStock || 0}
                      onChange={handleChange}
                      min="0"
                      step="0.001"
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Form.Group className="mb-3">
                <Form.Label>Ubicación</Form.Label>
                <Form.Select
                  name="locationId"
                  value={formData.locationId || ''}
                  onChange={handleChange}
                >
                  <option value="">Sin ubicación asignada</option>
                  {locations.map(location => (
                    <option key={location.id} value={location.id}>
                      {location.name} {location.aisle ? `(Pasillo: ${location.aisle})` : ''}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Tab>
            <Tab eventKey="attributes" title="Atributos">
              <Row className="mb-3">
                <Col md={6}>
                  <Form.Group>
                    <Form.Label>Categoría <span className="text-danger">*</span></Form.Label>
                    <Form.Select
                      name="categoryId"
                      value={formData.categoryId || ''}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Seleccione una categoría</option>
                      {categories.map(category => (
                        <option key={category.id} value={category.id}>
                          {category.name}
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group>
                    <Form.Label>Marca</Form.Label>
                    <Form.Select
                      name="brandId"
                      value={formData.brandId || ''}
                      onChange={handleChange}
                    >
                      <option value="">Sin marca</option>
                      {brands.map(brand => (
                        <option key={brand.id} value={brand.id}>
                          {brand.name}
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
              </Row>

              <Row className="mb-3">
                <Col md={3}>
                  <Form.Group>
                    <Form.Label>Peso (kg)</Form.Label>
                    <Form.Control
                      type="number"
                      name="weight"
                      value={formData.weight || 0}
                      onChange={handleChange}
                      min="0"
                      step="0.001"
                    />
                  </Form.Group>
                </Col>
                <Col md={3}>
                  <Form.Group>
                    <Form.Label>Largo (cm)</Form.Label>
                    <Form.Control
                      type="number"
                      name="length"
                      value={formData.length || 0}
                      onChange={handleChange}
                      min="0"
                      step="0.001"
                    />
                  </Form.Group>
                </Col>
                <Col md={3}>
                  <Form.Group>
                    <Form.Label>Ancho (cm)</Form.Label>
                    <Form.Control
                      type="number"
                      name="width"
                      value={formData.width || 0}
                      onChange={handleChange}
                      min="0"
                      step="0.001"
                    />
                  </Form.Group>
                </Col>
                <Col md={3}>
                  <Form.Group>
                    <Form.Label>Alto (cm)</Form.Label>
                    <Form.Control
                      type="number"
                      name="height"
                      value={formData.height || 0}
                      onChange={handleChange}
                      min="0"
                      step="0.001"
                    />
                  </Form.Group>
                </Col>
              </Row>
            </Tab>
          </Tabs>

          <div className="d-flex justify-content-end mt-4">
            <Button 
              variant="outline-secondary" 
              onClick={onCancel} 
              className="me-2"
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
                  <Spinner animation="border" size="sm" className="me-2" />
                  Guardando...
                </>
              ) : (
                'Guardar Producto'
              )}
            </Button>
          </div>
        </Form>
      </Card.Body>
    </Card>
  );
};

export default ProductForm;
