import React, { useState } from 'react';
import { Card, Row, Col, Button, Table, Badge, Form } from 'react-bootstrap';
import { FileText, Download, Calendar, Filter, TrendingUp, Eye, Users, CreditCard } from 'lucide-react';
import { motion } from 'framer-motion';
import InfoTooltip from './InfoTooltip';

interface ConversionReport {
  id: string;
  date: string;
  metric: string;
  value: number;
  previousValue: number;
  change: number;
  changeType: 'positive' | 'negative' | 'neutral';
}

interface ConversionReportsProps {
  showTitle?: boolean;
}

export const ConversionReports: React.FC<ConversionReportsProps> = ({
  showTitle = true
}) => {
  const [selectedPeriod, setSelectedPeriod] = useState('30d');
  const [selectedMetric, setSelectedMetric] = useState('all');

  // Datos simulados de reportes de conversión
  const conversionReports: ConversionReport[] = [
    {
      id: '1',
      date: '2025-09-18',
      metric: 'Tasa de Conversión General',
      value: 12.5,
      previousValue: 10.8,
      change: 15.7,
      changeType: 'positive'
    },
    {
      id: '2', 
      date: '2025-09-18',
      metric: 'Conversión Demo a Básico',
      value: 8.3,
      previousValue: 7.1,
      change: 16.9,
      changeType: 'positive'
    },
    {
      id: '3',
      date: '2025-09-18', 
      metric: 'Conversión Básico a Pro',
      value: 23.7,
      previousValue: 25.2,
      change: -6.0,
      changeType: 'negative'
    },
    {
      id: '4',
      date: '2025-09-18',
      metric: 'Conversión Pro a Enterprise',
      value: 15.4,
      previousValue: 14.1,
      change: 9.2,
      changeType: 'positive'
    },
    {
      id: '5',
      date: '2025-09-18',
      metric: 'Tiempo Promedio de Conversión',
      value: 4.2,
      previousValue: 4.8,
      change: -12.5,
      changeType: 'positive'
    }
  ];

  const formatValue = (metric: string, value: number) => {
    if (metric.includes('Tiempo')) {
      return `${value} días`;
    }
    return `${value}%`;
  };

  const getChangeIcon = (changeType: string) => {
    if (changeType === 'positive') {
      return <TrendingUp size={14} className="text-success" />;
    }
    return <TrendingUp size={14} className="text-danger" style={{ transform: 'rotate(180deg)' }} />;
  };

  const getChangeBadge = (change: number, changeType: string) => {
    const variant = changeType === 'positive' ? 'success' : 'danger';
    const symbol = change >= 0 ? '+' : '';
    return (
      <Badge bg={variant} className="d-flex align-items-center gap-1">
        {getChangeIcon(changeType)}
        {symbol}{change.toFixed(1)}%
      </Badge>
    );
  };

  const exportReport = () => {
    // Simular exportación de reporte
    const csvContent = [
      ['Métrica', 'Valor Actual', 'Valor Anterior', 'Cambio (%)'].join(','),
      ...conversionReports.map(report => [
        report.metric,
        formatValue(report.metric, report.value),
        formatValue(report.metric, report.previousValue),
        `${report.change >= 0 ? '+' : ''}${report.change.toFixed(1)}%`
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reporte-conversion-${selectedPeriod}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Card className="border-0 shadow-sm card-animated">
        {showTitle && (
          <Card.Header className="bg-light border-0">
            <div className="d-flex align-items-center justify-content-between">
              <h5 className="mb-0 d-flex align-items-center">
                <FileText size={20} className="me-2 text-primary" />
                Reportes de Conversión
                <InfoTooltip 
                  content="Análisis detallado de las tasas de conversión entre diferentes planes de membresía"
                  placement="right"
                  className="ms-2"
                  iconSize={14}
                />
              </h5>
              <div className="d-flex gap-2">
                <Form.Select
                  size="sm"
                  value={selectedPeriod}
                  onChange={(e) => setSelectedPeriod(e.target.value)}
                  className="btn-animated"
                >
                  <option value="7d">Últimos 7 días</option>
                  <option value="30d">Últimos 30 días</option>
                  <option value="90d">Últimos 90 días</option>
                  <option value="1y">Último año</option>
                </Form.Select>
                <Button
                  variant="outline-primary"
                  size="sm"
                  onClick={exportReport}
                  className="btn-animated"
                >
                  <Download size={14} className="me-1" />
                  Exportar
                </Button>
              </div>
            </div>
          </Card.Header>
        )}
        
        <Card.Body>
          {/* Filtros */}
          <Row className="mb-4">
            <Col md={6}>
              <Form.Group>
                <Form.Label className="fw-semibold">
                  <Filter size={14} className="me-1" />
                  Filtrar por Métrica
                </Form.Label>
                <Form.Select
                  value={selectedMetric}
                  onChange={(e) => setSelectedMetric(e.target.value)}
                  className="btn-animated"
                >
                  <option value="all">Todas las métricas</option>
                  <option value="conversion">Tasas de conversión</option>
                  <option value="time">Métricas de tiempo</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={6} className="d-flex align-items-end">
              <div className="w-100">
                <div className="d-flex gap-3 justify-content-end">
                  <div className="text-center">
                    <Eye size={20} className="text-primary mb-1" />
                    <div className="small fw-bold">2,847</div>
                    <small className="text-muted">Visitantes</small>
                  </div>
                  <div className="text-center">
                    <Users size={20} className="text-success mb-1" />
                    <div className="small fw-bold">356</div>
                    <small className="text-muted">Registros</small>
                  </div>
                  <div className="text-center">
                    <CreditCard size={20} className="text-warning mb-1" />
                    <div className="small fw-bold">84</div>
                    <small className="text-muted">Conversiones</small>
                  </div>
                </div>
              </div>
            </Col>
          </Row>

          {/* Tabla de reportes */}
          <div className="table-responsive">
            <Table hover className="align-middle">
              <thead className="table-light">
                <tr>
                  <th className="border-0 fw-semibold">Métrica</th>
                  <th className="border-0 fw-semibold">Valor Actual</th>
                  <th className="border-0 fw-semibold">Valor Anterior</th>
                  <th className="border-0 fw-semibold">Cambio</th>
                  <th className="border-0 fw-semibold">Fecha</th>
                </tr>
              </thead>
              <tbody>
                {conversionReports
                  .filter(report => 
                    selectedMetric === 'all' ||
                    (selectedMetric === 'conversion' && !report.metric.includes('Tiempo')) ||
                    (selectedMetric === 'time' && report.metric.includes('Tiempo'))
                  )
                  .map((report) => (
                  <tr key={report.id} className="border-bottom">
                    <td className="py-3">
                      <div className="fw-semibold text-dark">{report.metric}</div>
                    </td>
                    <td className="py-3">
                      <span className="fw-bold text-primary">
                        {formatValue(report.metric, report.value)}
                      </span>
                    </td>
                    <td className="py-3">
                      <span className="text-muted">
                        {formatValue(report.metric, report.previousValue)}
                      </span>
                    </td>
                    <td className="py-3">
                      {getChangeBadge(report.change, report.changeType)}
                    </td>
                    <td className="py-3">
                      <div className="d-flex align-items-center">
                        <Calendar size={14} className="text-muted me-2" />
                        <span className="text-muted">
                          {new Date(report.date).toLocaleDateString('es-ES')}
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>

          {/* Resumen inferior */}
          <div className="border-top pt-3 mt-3">
            <Row>
              <Col md={8}>
                <div className="d-flex align-items-center">
                  <div className="bg-light p-2 rounded me-3">
                    <TrendingUp size={20} className="text-success" />
                  </div>
                  <div>
                    <div className="fw-semibold">Rendimiento General</div>
                    <small className="text-muted">
                      Las conversiones han mejorado un 
                      <span className="fw-bold text-success ms-1">12.3%</span> 
                      {' '}en los últimos {selectedPeriod}
                    </small>
                  </div>
                </div>
              </Col>
              <Col md={4} className="text-end">
                <Button
                  variant="outline-secondary"
                  size="sm"
                  className="btn-animated"
                >
                  <FileText size={14} className="me-1" />
                  Ver Detalles
                </Button>
              </Col>
            </Row>
          </div>
        </Card.Body>
      </Card>
    </motion.div>
  );
};

export default ConversionReports;