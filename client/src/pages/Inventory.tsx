import React, { useState, useEffect, useCallback } from 'react';
import { Container, Row, Col, Card, Table, Button, Form, Spinner, Alert, Modal, Badge, InputGroup } from 'react-bootstrap';
import { Package, Plus, Edit, Trash2, Search, Filter, Grid, List, BarChart3, AlertTriangle, TrendingUp } from 'lucide-react';
import apiService from '../services/api';
import type { Product, Category } from '../types/api';
import ProductUploadForm from '../components/forms/ProductUploadForm';
import { formatPrice } from '../utils/currency';

const Inventory: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [showProductModal, setShowProductModal] = useState(false);
  const [currentProduct, setCurrentProduct] = useState<Product | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('table');
  const [showFilters, setShowFilters] = useState(false);
  const itemsPerPage = 10;

  // Cargar datos iniciales
  const loadProducts = useCallback(async () => {
    try {
      setLoading(true);
      console.log('🔍 Cargando productos...');
      const response = await apiService.getProducts({
        page,
        limit: itemsPerPage,
        search: searchTerm,
        categoryId: selectedCategory || undefined
      });
      
      console.log('📦 Respuesta recibida:', response);
      setProducts(response.data);
      setTotalPages(response.meta.totalPages);
      setTotalItems(response.meta.total);
      setLoading(false);
    } catch (error) {
      console.error('❌ Error al cargar productos:', error);
      setProducts([]);
      setTotalPages(0);
      setTotalItems(0);
      setError('Error al cargar productos');
      setLoading(false);
    }
  }, [page, searchTerm, selectedCategory]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const data = await apiService.getCategories();
      setCategories(data || []);
    } catch (error) {
      console.error('Error al cargar categorías:', error);
      setCategories([]);
    }
  };

  const handleAddProduct = () => {
    setCurrentProduct(null);
    setShowProductModal(true);
  };

  const handleEditProduct = (product: Product) => {
    setCurrentProduct(product);
    setShowProductModal(true);
  };

  const handleDeleteProduct = async (id: string) => {
    if (window.confirm('¿Está seguro que desea eliminar este producto?')) {
      try {
        await apiService.deleteProduct(id);
        loadProducts();
      } catch (error) {
        console.error('Error al eliminar el producto:', error);
        setError('Error al eliminar el producto');
      }
    }
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setPage(1); // Reiniciar paginación
  };

  const handleCategoryFilter = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedCategory(e.target.value);
    setPage(1); // Reiniciar paginación
  };

  const handlePreviousPage = () => {
    if (page > 1) {
      setPage(page - 1);
    }
  };

  const handleNextPage = () => {
    if (page < totalPages) {
      setPage(page + 1);
    }
  };

  return (
    <Container fluid className="py-4">
      {/* Header Moderno */}
      <div className="dashboard-header mb-4">
        <Row className="align-items-center">
          <Col>
            <h2 className="mb-1">
              <Package className="me-3" size={32} />
              Gestión de Inventario
            </h2>
            <p className="mb-0">Administra tu catálogo de productos y stock</p>
          </Col>
          <Col xs="auto">
            <div className="d-flex gap-2">
              <Button 
                variant="outline-primary" 
                size="sm"
                onClick={() => setViewMode(viewMode === 'grid' ? 'table' : 'grid')}
                className="modern-btn"
              >
                {viewMode === 'grid' ? <List size={16} /> : <Grid size={16} />}
              </Button>
              <Button 
                variant="outline-secondary" 
                size="sm"
                onClick={() => setShowFilters(!showFilters)}
                className="modern-btn"
              >
                <Filter size={16} />
              </Button>
              <Button 
                variant="primary" 
                onClick={handleAddProduct}
                className="modern-btn-primary"
              >
                <Plus size={16} className="me-1" /> Nuevo Producto
              </Button>
            </div>
          </Col>
        </Row>
      </div>

      {/* KPI Cards */}
      <Row className="g-4 mb-4">
        <Col md={6} lg={3}>
          <Card className="stat-card stat-card-primary h-100">
            <Card.Body className="d-flex align-items-center">
              <div className="stat-icon me-3">
                <Package size={24} />
              </div>
              <div className="flex-grow-1">
                <div className="stat-label">Total Productos</div>
                <div className="stat-value">{totalItems}</div>
                <div className="stat-change text-info">
                  <BarChart3 size={14} className="me-1" />
                  En catálogo
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={6} lg={3}>
          <Card className="stat-card stat-card-warning h-100">
            <Card.Body className="d-flex align-items-center">
              <div className="stat-icon me-3">
                <AlertTriangle size={24} />
              </div>
              <div className="flex-grow-1">
                <div className="stat-label">Stock Bajo</div>
                <div className="stat-value">{products.filter(p => Number(p.currentStock) < Number(p.minStock)).length}</div>
                <div className="stat-change text-warning">
                  <AlertTriangle size={14} className="me-1" />
                  Requiere atención
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col md={6} lg={3}>
          <Card className="stat-card stat-card-success h-100">
            <Card.Body className="d-flex align-items-center">
              <div className="stat-icon me-3">
                <TrendingUp size={24} />
              </div>
              <div className="flex-grow-1">
                <div className="stat-label">Valor Total</div>
                <div className="stat-value">
                  {formatPrice(products.reduce((sum, p) => sum + (p.currentStock * p.costPrice), 0))}
                </div>
                <div className="stat-change text-success">
                  <TrendingUp size={14} className="me-1" />
                  Inventario valorizado
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col md={6} lg={3}>
          <Card className="stat-card stat-card-info h-100">
            <Card.Body className="d-flex align-items-center">
              <div className="stat-icon me-3">
                <Package size={24} />
              </div>
              <div className="flex-grow-1">
                <div className="stat-label">Categorías</div>
                <div className="stat-value">{categories.length}</div>
                <div className="stat-change text-info">
                  <BarChart3 size={14} className="me-1" />
                  Organizadas
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {error && (
        <Alert variant="danger" onClose={() => setError('')} dismissible>
          {error}
        </Alert>
      )}

      {/* Filtros y Búsqueda */}
      {showFilters && (
        <Card className="content-card mb-4">
          <Card.Header>
            <h5 className="card-title mb-0">
              <Filter size={20} className="me-2" />
              Filtros de Búsqueda
            </h5>
          </Card.Header>
          <Card.Body>
            <Row className="g-3">
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Categoría</Form.Label>
                  <Form.Select 
                    value={selectedCategory} 
                    onChange={handleCategoryFilter}
                    className="modern-select"
                  >
                    <option value="">Todas las categorías</option>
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
                  <Form.Label>Buscar productos</Form.Label>
                  <InputGroup>
                    <InputGroup.Text>
                      <Search size={16} />
                    </InputGroup.Text>
                    <Form.Control
                      type="search"
                      placeholder="Buscar por nombre, SKU o código..."
                      value={searchTerm}
                      onChange={handleSearch}
                      className="modern-input"
                    />
                  </InputGroup>
                </Form.Group>
              </Col>
            </Row>
          </Card.Body>
        </Card>
      )}

      <Card className="content-card">
        <Card.Header className="d-flex justify-content-between align-items-center">
          <div>
            <h5 className="card-title mb-1">
              <Package size={20} className="me-2" />
              Lista de Productos
            </h5>
            <p className="card-subtitle">
              {totalItems} productos encontrados {searchTerm && `para "${searchTerm}"`}
            </p>
          </div>
          <div className="d-flex gap-2">
            <Badge bg="primary" className="fs-6">
              Página {page} de {totalPages}
            </Badge>
          </div>
        </Card.Header>
        <Card.Body>
          {loading ? (
            <div className="text-center py-5">
              <Spinner animation="border" variant="primary" />
              <p className="mt-3 text-muted">Cargando productos...</p>
            </div>
          ) : (
            <>
              {viewMode === 'table' ? (
                <div className="table-responsive">
                  <Table className="modern-table" hover>
                    <thead className="table-header">
                      <tr>
                        <th>SKU</th>
                        <th>Producto</th>
                        <th>Categoría</th>
                        <th>Stock</th>
                        <th>Precio Costo</th>
                        <th>Precio Venta</th>
                        <th>Estado</th>
                        <th>Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products && products.length > 0 ? (
                        products.map(product => (
                          <tr key={product.id} className="table-row">
                            <td>
                              <code className="sku-code">{product.sku || 'N/A'}</code>
                            </td>
                            <td>
                              <div className="product-info">
                                <div className="product-name">{product.name}</div>
                                {product.description && (
                                  <small className="text-muted">{product.description.substring(0, 50)}...</small>
                                )}
                              </div>
                            </td>
                            <td>
                              <Badge bg="light" text="dark" className="category-badge">
                                {product.category?.name || 'Sin categoría'}
                              </Badge>
                            </td>
                            <td>
                              <div className="stock-info">
                                <span className={`stock-value ${Number(product.currentStock) < Number(product.minStock) ? 'text-danger' : 'text-success'}`}>
                                  {product.currentStock}
                                </span>
                                <small className="text-muted d-block">Min: {product.minStock}</small>
                              </div>
                            </td>
                            <td>
                              <span className="price-cost">{formatPrice(product.costPrice)}</span>
                            </td>
                            <td>
                              <span className="price-retail">{formatPrice(product.retailPrice)}</span>
                            </td>
                            <td>
                              <Badge 
                                bg={Number(product.currentStock) < Number(product.minStock) ? 'warning' : 
                                    Number(product.currentStock) === 0 ? 'danger' : 'success'}
                                className="status-badge"
                              >
                                {Number(product.currentStock) === 0 ? 'Sin Stock' :
                                 Number(product.currentStock) < Number(product.minStock) ? 'Stock Bajo' : 'En Stock'}
                              </Badge>
                            </td>
                            <td>
                              <div className="action-buttons">
                                <Button
                                  variant="outline-primary"
                                  size="sm"
                                  onClick={() => handleEditProduct(product)}
                                  className="me-1"
                                >
                                  <Edit size={14} />
                                </Button>
                                <Button
                                  variant="outline-danger"
                                  size="sm"
                                  onClick={() => handleDeleteProduct(product.id)}
                                >
                                  <Trash2 size={14} />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={8} className="text-center py-5">
                            <Package size={48} className="text-muted mb-3" />
                            <p className="text-muted mb-0">No se encontraron productos</p>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </Table>
                </div>
              ) : (
                <Row className="g-4">
                  {products && products.length > 0 ? (
                    products.map(product => (
                      <Col key={product.id} md={6} lg={4} xl={3}>
                        <Card className="product-card h-100">
                          <Card.Body>
                            <div className="d-flex justify-content-between align-items-start mb-2">
                              <Badge bg="light" text="dark" className="category-badge">
                                {product.category?.name || 'Sin categoría'}
                              </Badge>
                              <Badge 
                                bg={Number(product.currentStock) < Number(product.minStock) ? 'warning' : 
                                    Number(product.currentStock) === 0 ? 'danger' : 'success'}
                                className="status-badge"
                              >
                                {Number(product.currentStock) === 0 ? 'Sin Stock' :
                                 Number(product.currentStock) < Number(product.minStock) ? 'Stock Bajo' : 'En Stock'}
                              </Badge>
                            </div>
                            
                            <h6 className="product-name mb-2">{product.name}</h6>
                            
                            {product.description && (
                              <p className="product-description text-muted small mb-2">
                                {product.description.substring(0, 80)}...
                              </p>
                            )}
                            
                            <div className="product-details mb-3">
                              <div className="detail-row">
                                <span className="detail-label">SKU:</span>
                                <code className="sku-code">{product.sku || 'N/A'}</code>
                              </div>
                              <div className="detail-row">
                                <span className="detail-label">Stock:</span>
                                <span className={`stock-value ${Number(product.currentStock) < Number(product.minStock) ? 'text-danger' : 'text-success'}`}>
                                  {product.currentStock} / {product.minStock}
                                </span>
                              </div>
                              <div className="detail-row">
                                <span className="detail-label">Precio:</span>
                                <span className="price-retail">{formatPrice(product.retailPrice)}</span>
                              </div>
                            </div>
                            
                            <div className="action-buttons d-flex gap-2">
                              <Button
                                variant="outline-primary"
                                size="sm"
                                onClick={() => handleEditProduct(product)}
                                className="flex-grow-1"
                              >
                                <Edit size={14} className="me-1" />
                                Editar
                              </Button>
                              <Button
                                variant="outline-danger"
                                size="sm"
                                onClick={() => handleDeleteProduct(product.id)}
                              >
                                <Trash2 size={14} />
                              </Button>
                            </div>
                          </Card.Body>
                        </Card>
                      </Col>
                    ))
                  ) : (
                    <Col xs={12}>
                      <div className="text-center py-5">
                        <Package size={48} className="text-muted mb-3" />
                        <p className="text-muted mb-0">No se encontraron productos</p>
                      </div>
                    </Col>
                  )}
                </Row>
              )}
              
              {/* Paginación */}
              <div className="d-flex justify-content-between align-items-center mt-4">
                <div className="pagination-info">
                  Mostrando {products?.length || 0} de {totalItems} productos
                </div>
                <div className="pagination-controls">
                  <Button
                    variant="outline-primary"
                    size="sm"
                    onClick={handlePreviousPage}
                    disabled={page <= 1}
                    className="me-2"
                  >
                    Anterior
                  </Button>
                  <span className="pagination-current">
                    Página {page} de {totalPages}
                  </span>
                  <Button
                    variant="outline-primary"
                    size="sm"
                    onClick={handleNextPage}
                    disabled={page >= totalPages}
                    className="ms-2"
                  >
                    Siguiente
                  </Button>
                </div>
              </div>
            </>
          )}
        </Card.Body>
      </Card>

      {/* Modal para añadir/editar producto */}
      <Modal
        show={showProductModal}
        onHide={() => setShowProductModal(false)}
        size="xl"
        backdrop="static"
        dialogClassName="modal-90w"
      >
        <Modal.Header closeButton>
          <Modal.Title>
            {currentProduct ? 'Editar Producto' : 'Nuevo Producto'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <ProductUploadForm 
            initialData={currentProduct || undefined}
            onSuccess={() => {
              setShowProductModal(false);
              loadProducts();
            }}
            onCancel={() => setShowProductModal(false)}
          />
        </Modal.Body>
      </Modal>
    </Container>
  );
};

export default Inventory;
