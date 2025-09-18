import React, { memo } from 'react';
import { Card, Badge, Button } from 'react-bootstrap';
import { Package, AlertTriangle } from 'lucide-react';

interface ProductCardProps {
  product: {
    id: string;
    name: string;
    sku: string;
    currentStock: number;
    minStock: number;
    retailPrice: number;
    isActive: boolean;
  };
  onEdit?: (productId: string) => void;
  onDelete?: (productId: string) => void;
}

const ProductCard: React.FC<ProductCardProps> = memo(({ product, onEdit, onDelete }) => {
  const isLowStock = product.currentStock <= product.minStock;
  const stockPercentage = (product.currentStock / product.minStock) * 100;

  return (
    <Card className="h-100 border-0 shadow-sm product-card">
      <Card.Body>
        <div className="d-flex align-items-start justify-content-between mb-2">
          <div className="product-icon bg-primary bg-opacity-10 p-2 rounded">
            <Package size={20} className="text-primary" />
          </div>
          <div className="d-flex gap-1">
            {!product.isActive && (
              <Badge bg="secondary">Inactivo</Badge>
            )}
            {isLowStock && (
              <Badge bg="warning" className="d-flex align-items-center gap-1">
                <AlertTriangle size={12} />
                Stock Bajo
              </Badge>
            )}
          </div>
        </div>

        <h6 className="card-title fw-bold text-truncate mb-1">
          {product.name}
        </h6>
        
        <p className="text-muted small mb-2">SKU: {product.sku}</p>

        <div className="mb-3">
          <div className="d-flex justify-content-between align-items-center mb-1">
            <small className="text-muted">Stock</small>
            <small className={`fw-bold ${isLowStock ? 'text-warning' : 'text-success'}`}>
              {product.currentStock} / {product.minStock}
            </small>
          </div>
          <div className="progress" style={{ height: '4px' }}>
            <div 
              className={`progress-bar ${isLowStock ? 'bg-warning' : 'bg-success'}`}
              style={{ width: `${Math.min(stockPercentage, 100)}%` }}
            />
          </div>
        </div>

        <div className="d-flex align-items-center justify-content-between">
          <div>
            <div className="h6 mb-0 text-success">
              ${product.retailPrice.toLocaleString()}
            </div>
            <small className="text-muted">Precio venta</small>
          </div>
          
          <div className="d-flex gap-1">
            {onEdit && (
              <Button
                size="sm"
                variant="outline-primary"
                onClick={() => onEdit(product.id)}
              >
                Editar
              </Button>
            )}
            {onDelete && (
              <Button
                size="sm"
                variant="outline-danger"
                onClick={() => onDelete(product.id)}
              >
                Eliminar
              </Button>
            )}
          </div>
        </div>
      </Card.Body>
    </Card>
  );
}, (prevProps, nextProps) => {
  // Comparación personalizada para evitar re-renders innecesarios
  return (
    prevProps.product.id === nextProps.product.id &&
    prevProps.product.currentStock === nextProps.product.currentStock &&
    prevProps.product.retailPrice === nextProps.product.retailPrice &&
    prevProps.product.isActive === nextProps.product.isActive &&
    prevProps.onEdit === nextProps.onEdit &&
    prevProps.onDelete === nextProps.onDelete
  );
});

ProductCard.displayName = 'ProductCard';

export default ProductCard;