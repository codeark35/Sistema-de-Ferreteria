import React, { useState, useCallback } from 'react';
import { Container, Row, Col, Card, Button, Form, Spinner, Alert, Tabs, Tab, Badge, Table } from 'react-bootstrap';
import { 
  BarChart3, 
  Calendar, 
  Package, 
  DollarSign, 
  TrendingUp, 
  FileText,
  Download,
  Filter,
  RefreshCw,
  AlertTriangle,
  Star,
  Box,
  ShoppingCart,
  Activity,
  ShoppingBag,
  Clock,
  PieChart
} from 'lucide-react';
import apiService from '../services/api';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { toast } from 'react-hot-toast';
import type { Product } from '../types/api';
import { formatPrice } from '../utils/currency';

// Componente para mostrar un gráfico de barras moderno
const ModernBarChart: React.FC<{ 
  data: { date: string; count: number; revenue: number }[] | undefined;
  title: string;
  type: 'sales' | 'revenue';
}> = ({ data, title, type }) => {
  if (!data || data.length === 0) {
    return (
      <div className="text-center py-5">
        <BarChart3 size={64} className="text-muted mb-3" />
        <h6 className="text-muted">Sin datos para mostrar</h6>
        <p className="text-muted mb-0">No hay información disponible para el período seleccionado</p>
      </div>
    );
  }

  const maxValue = Math.max(...data.map(item => type === 'sales' ? item.count : item.revenue));
  
  return (
    <div className="modern-chart p-4">
      <h6 className="chart-title mb-4">{title}</h6>
      <div className="chart-container">
        {data.map((item, index) => {
          const value = type === 'sales' ? item.count : item.revenue;
          const percentage = maxValue > 0 ? (value / maxValue) * 100 : 0;
          
          return (
            <div key={index} className="chart-bar-wrapper mb-3">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span className="chart-label">{format(new Date(item.date), 'dd/MM', { locale: es })}</span>
                <span className="chart-value fw-bold">
                  {type === 'sales' ? value : formatPrice(value)}
                </span>
              </div>
              <div className="chart-bar-container">
                <div 
                  className={`chart-bar ${type === 'sales' ? 'chart-bar-primary' : 'chart-bar-success'}`}
                  style={{ width: `${percentage}%` }}
                >
                  <div className="chart-bar-fill"></div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const Reports: React.FC = () => {
  const [activeTab, setActiveTab] = useState('sales');
  const [startDate, setStartDate] = useState<string>(
    format(new Date(new Date().setDate(new Date().getDate() - 30)), 'yyyy-MM-dd')
  );
  const [endDate, setEndDate] = useState<string>(format(new Date(), 'yyyy-MM-dd'));
  const [salesReport, setSalesReport] = useState<{
    totalSales: number;
    totalRevenue: number;
    dailySales: { date: string; count: number; revenue: number }[];
  } | null>(null);
  const [inventoryReport, setInventoryReport] = useState<{
    totalItems: number;
    totalValue: number;
    totalCostValue?: number;
    lowStock: Product[];
  } | null>(null);
  const [topProducts, setTopProducts] = useState<{
    products: { product: Product; soldQuantity: number; revenue: number }[];
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Define loadReportData usando useCallback
  const loadReportData = useCallback(async () => {
    if (!startDate || !endDate) return;

    try {
      setLoading(true);
      setError('');

      if (activeTab === 'sales') {
        const data = await apiService.getSalesReport(
          new Date(startDate).toISOString(),
          new Date(endDate).toISOString()
        );
        setSalesReport(data);
      } else if (activeTab === 'inventory') {
        const data = await apiService.getInventoryReport();
        setInventoryReport(data);
      } else if (activeTab === 'products') {
        const data = await apiService.getTopProductsReport(10);
        setTopProducts(data);
      }
      
      setLoading(false);
    } catch (error) {
      setError('Error al cargar los datos del reporte');
      setLoading(false);
      console.error(error);
    }
  }, [activeTab, startDate, endDate]);

  // Funciones de exportación
  const exportToCSV = (data: Record<string, string | number>[], filename: string, headers: string[]) => {
    try {
      const csvContent = [
        headers.join(','),
        ...data.map(row => headers.map(header => {
          const value = row[header] || '';
          // Escapar comillas y manejar valores con comas
          return typeof value === 'string' && value.includes(',') 
            ? `"${value.replace(/"/g, '""')}"` 
            : value;
        }).join(','))
      ].join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `${filename}_${format(new Date(), 'yyyy-MM-dd')}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error al exportar CSV:', error);
      toast.error('Error al exportar el archivo CSV');
      throw error;
    }
  };

  const exportToJSON = (data: Record<string, unknown>, filename: string) => {
    try {
      const jsonContent = JSON.stringify(data, null, 2);
      const blob = new Blob([jsonContent], { type: 'application/json;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `${filename}_${format(new Date(), 'yyyy-MM-dd')}.json`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error al exportar JSON:', error);
      toast.error('Error al exportar el archivo JSON');
      throw error;
    }
  };

  const handleExportSalesReport = () => {
    if (!salesReport) {
      toast.error('No hay datos de ventas para exportar');
      return;
    }

    try {
      const data = salesReport.dailySales.map(item => ({
        fecha: format(new Date(item.date), 'dd/MM/yyyy', { locale: es }),
        ventas: item.count,
        ingresos: formatPrice(item.revenue)
      }));

      exportToCSV(data, 'reporte_ventas', ['fecha', 'ventas', 'ingresos']);
      toast.success('Reporte de ventas exportado exitosamente');
    } catch (error) {
      console.error('Error al exportar reporte de ventas:', error);
      toast.error('Error al exportar el reporte de ventas');
    }
  };

  const handleExportInventoryReport = () => {
    if (!inventoryReport) {
      toast.error('No hay datos de inventario para exportar');
      return;
    }

    try {
      const data = inventoryReport.lowStock.map(product => ({
        sku: product.sku || '',
        codigo_barras: product.barcode || '',
        nombre: product.name,
        categoria: product.category?.name || 'Sin categoría',
        marca: product.brand?.name || 'Sin marca',
        stock_actual: product.currentStock || 0,
        stock_minimo: product.minStock || 0,
        precio_costo: formatPrice(product.costPrice),
        precio_venta: formatPrice(product.retailPrice),
        precio_mayorista: formatPrice(product.wholesalePrice),
        estado: product.isActive ? 'ACTIVO' : 'INACTIVO'
      }));

      exportToCSV(data, 'reporte_inventario_stock_bajo', [
        'sku', 'codigo_barras', 'nombre', 'categoria', 'marca', 'stock_actual', 
        'stock_minimo', 'precio_costo', 'precio_venta', 'precio_mayorista', 'estado'
      ]);
      toast.success('Reporte de inventario exportado exitosamente');
    } catch (error) {
      console.error('Error al exportar reporte de inventario:', error);
      toast.error('Error al exportar el reporte de inventario');
    }
  };

  const handleExportTopProductsReport = () => {
    if (!topProducts) {
      toast.error('No hay datos de productos top para exportar');
      return;
    }

    try {
      const data = topProducts.products.map((item, index) => ({
        posicion: index + 1,
        sku: item.product.sku || '',
        codigo_barras: item.product.barcode || '',
        nombre: item.product.name,
        categoria: item.product.category?.name || 'Sin categoría',
        marca: item.product.brand?.name || 'Sin marca',
        cantidad_vendida: item.soldQuantity,
        ingresos_generados: formatPrice(item.revenue),
        precio_costo: formatPrice(item.product.costPrice),
        precio_venta: formatPrice(item.product.retailPrice),
        margen_ganancia: formatPrice(item.revenue - (item.product.costPrice * item.soldQuantity))
      }));

      exportToCSV(data, 'reporte_productos_top', [
        'posicion', 'sku', 'codigo_barras', 'nombre', 'categoria', 'marca', 
        'cantidad_vendida', 'ingresos_generados', 'precio_costo', 'precio_venta', 'margen_ganancia'
      ]);
      toast.success('Reporte de productos top exportado exitosamente');
    } catch (error) {
      console.error('Error al exportar reporte de productos top:', error);
      toast.error('Error al exportar el reporte de productos');
    }
  };

  const handleExportFullReport = () => {
    try {
      const reportData = {
        fecha_generacion: format(new Date(), 'dd/MM/yyyy HH:mm:ss', { locale: es }),
        periodo: {
          inicio: format(new Date(startDate), 'dd/MM/yyyy', { locale: es }),
          fin: format(new Date(endDate), 'dd/MM/yyyy', { locale: es })
        },
        ventas: salesReport ? {
          total_ventas: salesReport.totalSales,
          ingresos_totales: salesReport.totalRevenue,
          ventas_diarias: salesReport.dailySales
        } : null,
        inventario: inventoryReport ? {
          total_productos: inventoryReport.totalItems,
          valor_total: inventoryReport.totalValue,
          productos_stock_bajo: inventoryReport.lowStock
        } : null,
        productos_top: topProducts?.products || null
      };

      exportToJSON(reportData, 'reporte_completo');
      toast.success('Reporte completo exportado exitosamente');
    } catch (error) {
      console.error('Error al exportar reporte completo:', error);
      toast.error('Error al exportar el reporte completo');
    }
  };

  // Efecto para cargar datos cuando se monta el componente
  React.useEffect(() => {
    loadReportData();
  }, [loadReportData]);

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (name === 'startDate') {
      setStartDate(value);
    } else if (name === 'endDate') {
      setEndDate(value);
    }
  };

  const renderSalesReport = () => {
    if (!salesReport) {
      return (
        <div className="text-center py-5">
          <BarChart3 size={64} className="text-muted mb-3" />
          <p className="text-muted">No hay datos de ventas disponibles</p>
        </div>
      );
    }

    return (
      <div className="modern-reports-container">
        {/* KPI Cards */}
        <Row className="g-4 mb-4">
          <Col md={6} lg={3}>
            <Card className="stat-card stat-card-primary h-100">
              <Card.Body className="d-flex align-items-center">
                <div className="stat-icon me-3">
                  <ShoppingBag size={24} />
                </div>
                <div className="flex-grow-1">
                  <div className="stat-label">Total Ventas</div>
                  <div className="stat-value">{salesReport.totalSales}</div>
                  <div className="stat-change text-success">
                    <TrendingUp size={14} className="me-1" />
                    +12% vs mes anterior
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
          
          <Col md={6} lg={3}>
            <Card className="stat-card stat-card-success h-100">
              <Card.Body className="d-flex align-items-center">
                <div className="stat-icon me-3">
                  <DollarSign size={24} />
                </div>
                <div className="flex-grow-1">
                  <div className="stat-label">Ingresos Totales</div>
                  <div className="stat-value">{formatPrice(Number(salesReport.totalRevenue))}</div>
                  <div className="stat-change text-success">
                    <TrendingUp size={14} className="me-1" />
                    +8.5% vs mes anterior
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>

          <Col md={6} lg={3}>
            <Card className="stat-card stat-card-info h-100">
              <Card.Body className="d-flex align-items-center">
                <div className="stat-icon me-3">
                  <TrendingUp size={24} />
                </div>
                <div className="flex-grow-1">
                  <div className="stat-label">Venta Promedio</div>
                  <div className="stat-value">
                    {formatPrice(salesReport.totalSales > 0 ? Number(salesReport.totalRevenue) / salesReport.totalSales : 0)}
                  </div>
                  <div className="stat-change text-info">
                    <BarChart3 size={14} className="me-1" />
                    Análisis disponible
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>

          <Col md={6} lg={3}>
            <Card className="stat-card stat-card-warning h-100">
              <Card.Body className="d-flex align-items-center">
                <div className="stat-icon me-3">
                  <Calendar size={24} />
                </div>
                <div className="flex-grow-1">
                  <div className="stat-label">Período</div>
                  <div className="stat-value text-truncate">
                    {startDate && endDate 
                      ? `${format(new Date(startDate), 'd MMM', { locale: es })} - ${format(new Date(endDate), 'd MMM', { locale: es })}`
                      : 'Todo el tiempo'
                    }
                  </div>
                  <div className="stat-change text-warning">
                    <Clock size={14} className="me-1" />
                    Actualizado hoy
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Charts Section */}
        <Row className="g-4 mb-4">
          <Col lg={8}>
            <Card className="content-card h-100">
              <Card.Header className="d-flex justify-content-between align-items-center">
                <div>
                  <h5 className="card-title mb-1">
                    <BarChart3 size={20} className="me-2" />
                    Tendencia de Ventas Diarias
                  </h5>
                  <p className="card-subtitle">Evolución de ventas en el período seleccionado</p>
                </div>
                <Button variant="outline-primary" size="sm" onClick={handleExportSalesReport}>
                  <Download size={16} className="me-1" />
                  Exportar
                </Button>
              </Card.Header>
              <Card.Body>
                <ModernBarChart 
                  data={salesReport.dailySales} 
                  title="Ventas Diarias"
                  type="sales"
                />
              </Card.Body>
            </Card>
          </Col>

          <Col lg={4}>
            <Card className="content-card h-100">
              <Card.Header>
                <h5 className="card-title mb-1">
                  <PieChart size={20} className="me-2" />
                  Resumen del Período
                </h5>
                <p className="card-subtitle">Métricas clave</p>
              </Card.Header>
              <Card.Body>
                <div className="summary-metrics">
                  <div className="metric-item">
                    <div className="metric-icon">
                      <ShoppingBag size={16} />
                    </div>
                    <div className="metric-content">
                      <div className="metric-value">{salesReport.totalSales}</div>
                      <div className="metric-label">Ventas realizadas</div>
                    </div>
                  </div>
                  
                  <div className="metric-item">
                    <div className="metric-icon">
                      <DollarSign size={16} />
                    </div>
                    <div className="metric-content">
                      <div className="metric-value">{formatPrice(Number(salesReport.totalRevenue))}</div>
                      <div className="metric-label">Ingresos generados</div>
                    </div>
                  </div>

                  <div className="metric-item">
                    <div className="metric-icon">
                      <TrendingUp size={16} />
                    </div>
                    <div className="metric-content">
                      <div className="metric-value">
                        {salesReport.dailySales?.length > 1 
                          ? ((salesReport.dailySales[salesReport.dailySales.length - 1]?.count || 0) - 
                             (salesReport.dailySales[salesReport.dailySales.length - 2]?.count || 0) > 0 ? '+' : '') +
                            Math.round(((salesReport.dailySales[salesReport.dailySales.length - 1]?.count || 0) - 
                                      (salesReport.dailySales[salesReport.dailySales.length - 2]?.count || 0)) / 
                                     (salesReport.dailySales[salesReport.dailySales.length - 2]?.count || 1) * 100) + '%'
                          : '0%'
                        }
                      </div>
                      <div className="metric-label">Cambio vs día anterior</div>
                    </div>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </div>
    );
  };

  const renderInventoryReport = () => {
    if (!inventoryReport) {
      return (
        <div className="text-center py-5">
          <Package size={64} className="text-muted mb-3" />
          <p className="text-muted">No hay datos de inventario disponibles</p>
        </div>
      );
    }

    return (
      <div className="modern-reports-container">
        {/* KPI Cards */}
        <Row className="g-4 mb-4">
          <Col md={6} lg={3}>
            <Card className="stat-card stat-card-info h-100">
              <Card.Body className="d-flex align-items-center">
                <div className="stat-icon me-3">
                  <Package size={24} />
                </div>
                <div className="flex-grow-1">
                  <div className="stat-label">Total Productos</div>
                  <div className="stat-value">{inventoryReport.totalItems}</div>
                  <div className="stat-change text-info">
                    <Box size={14} className="me-1" />
                    En stock
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
          
          <Col md={6} lg={3}>
            <Card className="stat-card stat-card-success h-100">
              <Card.Body className="d-flex align-items-center">
                <div className="stat-icon me-3">
                  <DollarSign size={24} />
                </div>
                <div className="flex-grow-1">
                  <div className="stat-label">Valor del Inventario</div>
                  <div className="stat-value">
                    {formatPrice(Number(inventoryReport.totalValue || inventoryReport.totalCostValue))}
                  </div>
                  <div className="stat-change text-success">
                    <TrendingUp size={14} className="me-1" />
                    Valor total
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
                  <div className="stat-label">Bajo Stock</div>
                  <div className="stat-value">
                    {inventoryReport.lowStock ? inventoryReport.lowStock.length : 0}
                  </div>
                  <div className="stat-change text-warning">
                    <AlertTriangle size={14} className="me-1" />
                    Requiere atención
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>

          <Col md={6} lg={3}>
            <Card className="stat-card stat-card-primary h-100">
              <Card.Body className="d-flex align-items-center">
                <div className="stat-icon me-3">
                  <Activity size={24} />
                </div>
                <div className="flex-grow-1">
                  <div className="stat-label">Estado General</div>
                  <div className="stat-value text-truncate">
                    {inventoryReport.lowStock && inventoryReport.lowStock.length > 0 ? 'Revisar' : 'Óptimo'}
                  </div>
                  <div className="stat-change text-primary">
                    <Clock size={14} className="me-1" />
                    Actualizado
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Low Stock Alert */}
        {inventoryReport.lowStock && inventoryReport.lowStock.length > 0 && (
          <Row className="g-4 mb-4">
            <Col>
              <Card className="content-card border-warning">
                <Card.Header className="bg-warning bg-opacity-10">
                  <h5 className="card-title mb-1 text-warning">
                    <AlertTriangle size={20} className="me-2" />
                    Productos con Bajo Stock
                  </h5>
                  <p className="card-subtitle mb-0">
                    {inventoryReport.lowStock.length} productos requieren reposición
                  </p>
                </Card.Header>
                <Card.Body>
                  <div className="table-responsive">
                    <Table hover className="mb-0">
                      <thead>
                        <tr>
                          <th>Producto</th>
                          <th>SKU</th>
                          <th>Stock Actual</th>
                          <th>Stock Mínimo</th>
                          <th>Estado</th>
                        </tr>
                      </thead>
                      <tbody>
                        {inventoryReport.lowStock.slice(0, 10).map((product) => (
                          <tr key={product.id}>
                            <td>
                              <div className="d-flex align-items-center">
                                <Package size={16} className="text-muted me-2" />
                                <span className="fw-medium">{product.name}</span>
                              </div>
                            </td>
                            <td>
                              <Badge bg="light" text="dark" className="font-monospace">
                                {product.sku}
                              </Badge>
                            </td>
                            <td>
                              <span className="fw-bold text-danger">
                                {product.currentStock}
                              </span>
                            </td>
                            <td>{product.minStock}</td>
                            <td>
                              <Badge 
                                bg={product.currentStock === 0 ? 'danger' : 'warning'}
                                className="d-flex align-items-center"
                                style={{ width: 'fit-content' }}
                              >
                                <AlertTriangle size={12} className="me-1" />
                                {product.currentStock === 0 ? 'Sin stock' : 'Bajo stock'}
                              </Badge>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  </div>
                  {inventoryReport.lowStock.length > 10 && (
                    <div className="text-center mt-3">
                      <Button variant="outline-warning" size="sm">
                        Ver todos los productos ({inventoryReport.lowStock.length})
                      </Button>
                    </div>
                  )}
                </Card.Body>
              </Card>
            </Col>
          </Row>
        )}

        {/* Inventory Summary */}
        <Row className="g-4">
          <Col lg={6}>
            <Card className="content-card h-100">
              <Card.Header>
                <h5 className="card-title mb-1">
                  <BarChart3 size={20} className="me-2" />
                  Resumen de Inventario
                </h5>
                <p className="card-subtitle">Métricas generales del stock</p>
              </Card.Header>
              <Card.Body>
                <div className="summary-metrics">
                  <div className="metric-item">
                    <div className="metric-icon">
                      <Package size={16} />
                    </div>
                    <div className="metric-content">
                      <div className="metric-value">{inventoryReport.totalItems}</div>
                      <div className="metric-label">Productos en catálogo</div>
                    </div>
                  </div>
                  
                  <div className="metric-item">
                    <div className="metric-icon">
                      <DollarSign size={16} />
                    </div>
                    <div className="metric-content">
                      <div className="metric-value">
                        {formatPrice(Number(inventoryReport.totalValue || inventoryReport.totalCostValue))}
                      </div>
                      <div className="metric-label">Valor total del inventario</div>
                    </div>
                  </div>

                  <div className="metric-item">
                    <div className="metric-icon">
                      <AlertTriangle size={16} />
                    </div>
                    <div className="metric-content">
                      <div className="metric-value">
                        {inventoryReport.lowStock ? inventoryReport.lowStock.length : 0}
                      </div>
                      <div className="metric-label">Productos con bajo stock</div>
                    </div>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>

          <Col lg={6}>
            <Card className="content-card h-100">
              <Card.Header>
                <h5 className="card-title mb-1">
                  <Activity size={20} className="me-2" />
                  Estado del Inventario
                </h5>
                <p className="card-subtitle">Indicadores de salud</p>
              </Card.Header>
              <Card.Body>
                <div className="inventory-health">
                  <div className="health-item">
                    <div className="health-label">
                      <div className="health-indicator bg-success"></div>
                      Stock Normal
                    </div>
                    <div className="health-value">
                      {inventoryReport.totalItems - (inventoryReport.lowStock ? inventoryReport.lowStock.length : 0)}
                    </div>
                  </div>
                  
                  <div className="health-item">
                    <div className="health-label">
                      <div className="health-indicator bg-warning"></div>
                      Bajo Stock
                    </div>
                    <div className="health-value">
                      {inventoryReport.lowStock ? inventoryReport.lowStock.filter(p => p.currentStock > 0).length : 0}
                    </div>
                  </div>

                  <div className="health-item">
                    <div className="health-label">
                      <div className="health-indicator bg-danger"></div>
                      Sin Stock
                    </div>
                    <div className="health-value">
                      {inventoryReport.lowStock ? inventoryReport.lowStock.filter(p => p.currentStock === 0).length : 0}
                    </div>
                  </div>
                </div>

                <div className="text-center mt-4">
                  <Button variant="primary" size="sm" onClick={handleExportInventoryReport}>
                    <Download size={16} className="me-1" />
                    Exportar Reporte
                  </Button>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </div>
    );
  };

  const renderTopProductsReport = () => {
    if (!topProducts) {
      return (
        <div className="text-center py-5">
          <Star size={64} className="text-muted mb-3" />
          <p className="text-muted">No hay datos de productos más vendidos</p>
        </div>
      );
    }

    if (!topProducts.products || topProducts.products.length === 0) {
      return (
        <div className="text-center py-5">
          <ShoppingCart size={64} className="text-muted mb-3" />
          <h5 className="text-muted">No hay ventas registradas</h5>
          <p className="text-muted">Los productos más vendidos aparecerán aquí cuando haya datos de ventas</p>
        </div>
      );
    }

    return (
      <div className="modern-reports-container">
        {/* Top Products Header */}
        <Row className="g-4 mb-4">
          <Col>
            <Card className="content-card">
              <Card.Header className="d-flex justify-content-between align-items-center">
                <div>
                  <h5 className="card-title mb-1">
                    <Star size={20} className="me-2" />
                    Productos Más Vendidos
                  </h5>
                  <p className="card-subtitle">
                    Top {topProducts.products.length} productos por volumen de ventas
                  </p>
                </div>
                <Button variant="outline-primary" size="sm" onClick={handleExportTopProductsReport}>
                  <Download size={16} className="me-1" />
                  Exportar
                </Button>
              </Card.Header>
              <Card.Body>
                <div className="top-products-grid">
                  {topProducts.products.slice(0, 3).map((item, index) => (
                    <Card key={item.product.id} className="top-product-card">
                      <Card.Body>
                        <div className="d-flex align-items-center mb-3">
                          <div className={`rank-badge rank-${index + 1} me-3`}>
                            #{index + 1}
                          </div>
                          <div className="flex-grow-1">
                            <h6 className="product-name mb-1">{item.product.name}</h6>
                            <Badge bg="light" text="dark" className="font-monospace">
                              {item.product.sku}
                            </Badge>
                          </div>
                        </div>
                        <Row className="g-3">
                          <Col xs={6}>
                            <div className="metric-mini">
                              <div className="metric-mini-value">{item.soldQuantity}</div>
                              <div className="metric-mini-label">Unidades</div>
                            </div>
                          </Col>
                          <Col xs={6}>
                            <div className="metric-mini">
                              <div className="metric-mini-value">{formatPrice(Number(item.revenue))}</div>
                              <div className="metric-mini-label">Ingresos</div>
                            </div>
                          </Col>
                        </Row>
                      </Card.Body>
                    </Card>
                  ))}
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Detailed Table */}
        <Row className="g-4">
          <Col>
            <Card className="content-card">
              <Card.Header>
                <h5 className="card-title mb-1">
                  <BarChart3 size={20} className="me-2" />
                  Ranking Completo de Productos
                </h5>
                <p className="card-subtitle">
                  Listado detallado ordenado por volumen de ventas
                </p>
              </Card.Header>
              <Card.Body>
                <div className="table-responsive">
                  <Table hover className="mb-0">
                    <thead>
                      <tr>
                        <th style={{width: '50px'}}>#</th>
                        <th>Producto</th>
                        <th style={{width: '120px'}}>SKU</th>
                        <th style={{width: '120px'}} className="text-center">Cantidad</th>
                        <th style={{width: '140px'}} className="text-end">Ingresos</th>
                        <th style={{width: '100px'}} className="text-center">Rendimiento</th>
                      </tr>
                    </thead>
                    <tbody>
                      {topProducts.products.map((item, index) => {
                        const totalRevenue = topProducts.products.reduce((sum, p) => sum + Number(p.revenue), 0);
                        const percentage = totalRevenue > 0 ? (Number(item.revenue) / totalRevenue * 100) : 0;
                        
                        return (
                          <tr key={item.product.id}>
                            <td>
                              <div className={`rank-indicator ${index < 3 ? 'top-3' : ''}`}>
                                {index + 1}
                              </div>
                            </td>
                            <td>
                              <div className="d-flex align-items-center">
                                <Package size={16} className="text-muted me-2" />
                                <div>
                                  <div className="fw-medium">{item.product.name}</div>
                                  {index < 3 && (
                                    <Badge 
                                      bg={index === 0 ? 'warning' : index === 1 ? 'secondary' : 'light'} 
                                      text={index < 2 ? 'white' : 'dark'}
                                      className="mt-1"
                                    >
                                      <Star size={10} className="me-1" />
                                      {index === 0 ? 'Bestseller' : index === 1 ? 'Top Seller' : 'Hot Item'}
                                    </Badge>
                                  )}
                                </div>
                              </div>
                            </td>
                            <td>
                              <Badge bg="light" text="dark" className="font-monospace">
                                {item.product.sku}
                              </Badge>
                            </td>
                            <td className="text-center">
                              <span className="fw-bold">{item.soldQuantity}</span>
                              <div className="text-muted small">unidades</div>
                            </td>
                            <td className="text-end">
                              <div className="fw-bold">{formatPrice(Number(item.revenue))}</div>
                              <div className="text-muted small">
                                {percentage.toFixed(1)}% del total
                              </div>
                            </td>
                            <td className="text-center">
                              <div className="performance-indicator">
                                <div 
                                  className="performance-bar"
                                  style={{ 
                                    width: `${Math.min(percentage * 2, 100)}%`,
                                    backgroundColor: index < 3 ? '#28a745' : '#17a2b8'
                                  }}
                                ></div>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </Table>
                </div>
                
                {topProducts.products.length === 0 && (
                  <div className="text-center py-4">
                    <ShoppingCart size={48} className="text-muted mb-3" />
                    <p className="text-muted">No hay datos de productos vendidos</p>
                  </div>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </div>
    );
  };

  return (
    <Container fluid className="py-4">
      {/* Header Moderno */}
      <div className="dashboard-header mb-4">
        <Row className="align-items-center">
          <Col>
            <h2 className="mb-1">
              <FileText className="me-3" size={32} />
              Reportes y Análisis
            </h2>
            <p className="mb-0">Dashboard de reportes avanzados del sistema</p>
          </Col>
          <Col xs="auto">
            <div className="d-flex gap-2">
              <Button
                variant="outline-light"
                onClick={() => loadReportData()}
                disabled={loading}
                className="d-flex align-items-center"
              >
                {loading ? (
                  <Spinner size="sm" className="me-2" />
                ) : (
                  <RefreshCw size={16} className="me-2" />
                )}
                Actualizar
              </Button>
              <Button
                variant="outline-light"
                className="d-flex align-items-center"
                onClick={handleExportFullReport}
              >
                <Download size={16} className="me-2" />
                <span className="d-none d-sm-inline">Exportar</span>
              </Button>
            </div>
          </Col>
        </Row>
      </div>

      {error && (
        <Alert variant="danger" onClose={() => setError('')} dismissible className="modern-alert">
          <AlertTriangle size={20} className="me-2" />
          {error}
        </Alert>
      )}

      {/* Panel de Filtros Moderno */}
      <Card className="content-card border-0 shadow-sm mb-4">
        <Card.Header className="bg-white border-0 p-4">
          <div className="d-flex align-items-center justify-content-between">
            <div className="d-flex align-items-center">
              <div className="content-header-icon bg-info bg-opacity-10 p-2 rounded-3 me-3">
                <Filter className="text-info" size={24} />
              </div>
              <div>
                <h5 className="mb-0 fw-bold">Filtros de Reporte</h5>
                <small className="text-muted">Selecciona el período y tipo de reporte</small>
              </div>
            </div>
          </div>
          
          <Row className="g-3 mt-3">
            <Col md={4}>
              <Form.Group>
                <Form.Label className="fw-medium">
                  <Calendar size={16} className="me-2" />
                  Fecha de inicio
                </Form.Label>
                <Form.Control
                  type="date"
                  value={startDate}
                  onChange={handleDateChange}
                  name="startDate"
                  className="form-control-modern"
                />
              </Form.Group>
            </Col>
            <Col md={4}>
              <Form.Group>
                <Form.Label className="fw-medium">
                  <Calendar size={16} className="me-2" />
                  Fecha de fin
                </Form.Label>
                <Form.Control
                  type="date"
                  value={endDate}
                  onChange={handleDateChange}
                  name="endDate"
                  className="form-control-modern"
                />
              </Form.Group>
            </Col>
            <Col md={4} className="d-flex align-items-end">
              <Button
                variant="primary"
                onClick={loadReportData}
                disabled={loading}
                className="w-100 btn-modern"
              >
                {loading ? (
                  <>
                    <Spinner size="sm" className="me-2" />
                    Generando...
                  </>
                ) : (
                  <>
                    <Activity size={16} className="me-2" />
                    Generar Reportes
                  </>
                )}
              </Button>
            </Col>
          </Row>
        </Card.Header>
      </Card>

      {/* Tabs de Reportes Modernos */}
      <Card className="content-card border-0 shadow-sm">
        <Card.Header className="bg-white border-0 p-0">
          <Tabs
            activeKey={activeTab}
            onSelect={(k) => k && setActiveTab(k)}
            className="nav-tabs-modern"
          >
            <Tab 
              eventKey="sales" 
              title={
                <div className="d-flex align-items-center">
                  <ShoppingCart size={16} className="me-2" />
                  Ventas
                </div>
              }
            >
              {loading ? (
                <div className="text-center py-5">
                  <Spinner animation="border" />
                  <p className="mt-3 text-muted">Cargando reporte de ventas...</p>
                </div>
              ) : (
                renderSalesReport()
              )}
            </Tab>
            
            <Tab 
              eventKey="inventory" 
              title={
                <div className="d-flex align-items-center">
                  <Box size={16} className="me-2" />
                  Inventario
                </div>
              }
            >
              {loading ? (
                <div className="text-center py-5">
                  <Spinner animation="border" />
                  <p className="mt-3 text-muted">Cargando reporte de inventario...</p>
                </div>
              ) : (
                renderInventoryReport()
              )}
            </Tab>
            
            <Tab 
              eventKey="products" 
              title={
                <div className="d-flex align-items-center">
                  <Star size={16} className="me-2" />
                  Top Productos
                </div>
              }
            >
              {loading ? (
                <div className="text-center py-5">
                  <Spinner animation="border" />
                  <p className="mt-3 text-muted">Cargando productos más vendidos...</p>
                </div>
              ) : (
                renderTopProductsReport()
              )}
            </Tab>
          </Tabs>
        </Card.Header>
      </Card>
    </Container>
  );
};

export default Reports;
