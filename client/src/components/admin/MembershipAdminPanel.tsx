import React, { useState, useEffect, useCallback } from 'react';
import { 
  Card, 
  Table, 
  Button, 
  Tag, 
  Space, 
  Tooltip,
  Modal,
  Form,
  Input,
  Select,
  DatePicker,
  InputNumber,
  Switch,
  message,
  Row,
  Col,
  Statistic,
  Progress
} from 'antd';
import { 
  UserOutlined, 
  CrownOutlined, 
  CalendarOutlined,
  DollarOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  CheckCircleOutlined,
  StopOutlined,
  DownloadOutlined,
  UploadOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';
import membershipService from '../../services/membershipService';

const { Option } = Select;
const { TextArea } = Input;

interface CreatePlanData {
  name: string;
  description?: string;
  type: string;
  price: number;
  billingPeriod: string;
  durationDays: number;
  maxUsers?: number;
  maxProducts?: number;
  annualDiscount?: number;
  hasAdvancedReports?: boolean;
  hasPrioritySupport?: boolean;
  hasApiAccess?: boolean;
  hasMultiStore?: boolean;
  isActive?: boolean;
  isFeatured?: boolean;
  color?: string;
}

interface AssignMembershipData {
  userId: string;
  planId: number;
  customStartDate?: string;
  customExpirationDate?: string;
  discount?: number;
  adminNotes?: string;
  autoRenew?: boolean;
  notifyUser?: boolean;
}

interface MembershipPlan {
  id: number;
  name: string;
  description: string;
  type: string;
  price: number;
  billingPeriod: string;
  durationDays: number;
  maxUsers?: number;
  maxProducts?: number;
  maxMonthlySales?: number;
  hasAdvancedReports: boolean;
  hasPrioritySupport: boolean;
  hasApiAccess: boolean;
  hasMultiStore: boolean;
  isActive: boolean;
  isFeatured: boolean;
  color?: string;
  icon?: string;
  annualDiscount?: number;
}

interface Membership {
  id: number;
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
  };
  plan: MembershipPlan;
  status: string;
  startDate: string;
  expirationDate?: string;
  price: number;
  discount?: number;
  autoRenew: boolean;
  adminNotes?: string;
}

interface AnalyticsData {
  overview: {
    totalMemberships: number;
    activeMemberships: number;
    expiredMemberships: number;
    totalRevenue: number;
    retentionRate: number;
  };
}

const MembershipAdminPanel: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [plans, setPlans] = useState<MembershipPlan[]>([]);
  const [memberships, setMemberships] = useState<Membership[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [showOnlyActive, setShowOnlyActive] = useState(true); // Mostrar solo membresías activas por defecto
  
  // Modal states
  const [planModalVisible, setPlanModalVisible] = useState(false);
  const [membershipModalVisible, setMembershipModalVisible] = useState(false);
  const [editingPlan, setEditingPlan] = useState<MembershipPlan | null>(null);
  
  const [form] = Form.useForm();
  const [membershipForm] = Form.useForm();

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      await Promise.all([
        loadPlans(),
        loadMemberships(),
        loadAnalytics()
      ]);
    } catch {
      message.error('Error cargando datos');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // useEffect para inicializar el formulario cuando se edita un plan
  useEffect(() => {
    if (editingPlan) {
      console.log('Raw editingPlan data:', editingPlan);
      
      // Mapear el billingPeriod para asegurar compatibilidad
      let mappedBillingPeriod = editingPlan.billingPeriod;
      
      // Si viene algo diferente, mapearlo a los valores correctos
      if (typeof mappedBillingPeriod === 'string') {
        const periodMap: { [key: string]: string } = {
          'MENSUAL': 'MONTHLY',
          'TRIMESTRAL': 'QUARTERLY', 
          'ANUAL': 'YEARLY',
          'YEARLY': 'YEARLY',
          'MONTHLY': 'MONTHLY',
          'QUARTERLY': 'QUARTERLY',
          'LIFETIME': 'LIFETIME',
          'DE_POR_VIDA': 'LIFETIME'
        };
        
        mappedBillingPeriod = periodMap[mappedBillingPeriod.toUpperCase()] || 'MONTHLY';
      } else {
        mappedBillingPeriod = 'MONTHLY';
      }
      
      // Crear un objeto con solo los campos que necesita el formulario
      const formValues = {
        name: editingPlan.name || '',
        description: editingPlan.description || '',
        type: editingPlan.type || 'BASIC',
        price: typeof editingPlan.price === 'number' ? editingPlan.price : 0,
        billingPeriod: mappedBillingPeriod,
        durationDays: editingPlan.durationDays || 0,
        maxUsers: editingPlan.maxUsers,
        maxProducts: editingPlan.maxProducts,
        maxMonthlySales: editingPlan.maxMonthlySales,
        hasAdvancedReports: editingPlan.hasAdvancedReports || false,
        hasPrioritySupport: editingPlan.hasPrioritySupport || false,
        hasApiAccess: editingPlan.hasApiAccess || false,
        hasMultiStore: editingPlan.hasMultiStore || false,
        isActive: editingPlan.isActive !== undefined ? editingPlan.isActive : true,
        isFeatured: editingPlan.isFeatured || false,
        color: editingPlan.color,
        icon: editingPlan.icon,
        annualDiscount: editingPlan.annualDiscount
      };

      console.log('Setting form values for editing plan:', formValues);
      console.log('Original billingPeriod:', editingPlan.billingPeriod);
      console.log('Mapped billingPeriod:', mappedBillingPeriod);
      console.log('price value and type:', formValues.price, typeof formValues.price);
      
      form.setFieldsValue(formValues);
    }
  }, [editingPlan, form]);



  const loadPlans = async () => {
    try {
      const data = await membershipService.getPlans();
      setPlans(data);
    } catch (error) {
      console.error('Error loading plans:', error);
    }
  };

  const loadMemberships = async () => {
    try {
      const data = await membershipService.getMemberships();
      setMemberships(data.data || []);
    } catch (error) {
      console.error('Error loading memberships:', error);
    }
  };

  // Función para filtrar membresías
  const getFilteredMemberships = () => {
    if (!showOnlyActive) {
      return memberships;
    }

    // Cuando showOnlyActive es true, mostrar solo las membresías activas
    // y además, si hay múltiples activas para el mismo usuario, mostrar solo la más reciente
    const activeMemberships = memberships.filter(m => m.status === 'ACTIVE');
    
    // Agrupar por usuario y mantener solo la más reciente por usuario
    const userMemberships = new Map();
    activeMemberships.forEach(membership => {
      const userId = membership.user.id;
      const existing = userMemberships.get(userId);
      
      if (!existing || new Date(membership.startDate) > new Date(existing.startDate)) {
        userMemberships.set(userId, membership);
      }
    });

    return Array.from(userMemberships.values());
  };

  const loadAnalytics = async () => {
    try {
      const data = await membershipService.getAnalytics();
      setAnalytics(data);
    } catch (error) {
      console.error('Error loading analytics:', error);
    }
  };

  const handleCreatePlan = async (values: CreatePlanData) => {
    try {
      await membershipService.createPlan(values);
      message.success('Plan creado exitosamente');
      setPlanModalVisible(false);
      form.resetFields();
      loadPlans();
    } catch {
      message.error('Error creando plan');
    }
  };

  const handleUpdatePlan = async (values: CreatePlanData) => {
    if (!editingPlan) return;

    try {
      console.log('Updating plan with values:', values);
      console.log('editingPlan.id:', editingPlan.id);
      
      // Validar que billingPeriod tenga un valor válido
      const validBillingPeriods = ['MONTHLY', 'QUARTERLY', 'YEARLY', 'LIFETIME'];
      if (!validBillingPeriods.includes(values.billingPeriod)) {
        message.error(`Período de facturación inválido: ${values.billingPeriod}. Debe ser uno de: ${validBillingPeriods.join(', ')}`);
        return;
      }

      // Validar que el precio sea un número válido
      const price = typeof values.price === 'number' ? values.price : parseFloat(String(values.price));
      if (isNaN(price) || price < 0) {
        message.error(`Precio inválido: ${values.price}. Debe ser un número mayor o igual a 0.`);
        return;
      }

      // Crear el objeto con los valores limpios
      const cleanValues = {
        ...values,
        price: price
      };

      console.log('Clean values to send:', cleanValues);

      await membershipService.updatePlan(editingPlan.id, cleanValues);
      message.success('Plan actualizado exitosamente');
      setPlanModalVisible(false);
      setEditingPlan(null);
      form.resetFields();
      loadPlans();
    } catch (error) {
      console.error('Error updating plan:', error);
      const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
      message.error('Error actualizando plan: ' + errorMessage);
    }
  };

  const handleDeletePlan = async (planId: number) => {
    Modal.confirm({
      title: '¿Está seguro de eliminar este plan?',
      content: 'Esta acción no se puede deshacer.',
      onOk: async () => {
        try {
          await membershipService.deletePlan(planId);
          message.success('Plan eliminado exitosamente');
          loadPlans();
        } catch {
          message.error('Error eliminando plan');
        }
      },
    });
  };

  const handleTogglePlanStatus = async (planId: number, isActive: boolean) => {
    try {
      await membershipService.togglePlanStatus(planId, isActive);
      message.success(`Plan ${isActive ? 'activado' : 'desactivado'} exitosamente`);
      loadPlans();
    } catch {
      message.error('Error cambiando estado del plan');
    }
  };

  const handleAssignMembership = async (values: AssignMembershipData) => {
    try {
      await membershipService.assignMembership(values);
      message.success('Membresía asignada exitosamente');
      setMembershipModalVisible(false);
      membershipForm.resetFields();
      loadMemberships();
    } catch {
      message.error('Error asignando membresía');
    }
  };

  const getStatusColor = (status: string) => {
    const colors = {
      ACTIVE: 'green',
      EXPIRED: 'red',
      SUSPENDED: 'orange',
      PENDING: 'blue',
      CANCELLED: 'default'
    };
    return colors[status as keyof typeof colors] || 'default';
  };

  const getStatusText = (status: string) => {
    const texts = {
      ACTIVE: 'Activa',
      EXPIRED: 'Expirada',
      SUSPENDED: 'Suspendida',
      PENDING: 'Pendiente',
      CANCELLED: 'Cancelada'
    };
    return texts[status as keyof typeof texts] || status;
  };

  const planColumns = [
    {
      title: 'Plan',
      key: 'plan',
      render: (record: MembershipPlan) => (
        <div>
          <div style={{ fontWeight: 'bold' }}>{record.name}</div>
          <div style={{ color: '#666', fontSize: '12px' }}>{record.description}</div>
        </div>
      ),
    },
    {
      title: 'Tipo',
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => <Tag color="blue">{type}</Tag>,
    },
    {
      title: 'Precio',
      dataIndex: 'price',
      key: 'price',
      render: (price: number, record: MembershipPlan) => (
        <div>
          <div style={{ fontWeight: 'bold' }}>${price}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>{record.billingPeriod}</div>
        </div>
      ),
    },
    {
      title: 'Duración',
      dataIndex: 'durationDays',
      key: 'duration',
      render: (days: number) => days === 0 ? 'Ilimitado' : `${days} días`,
    },
    {
      title: 'Estado',
      dataIndex: 'isActive',
      key: 'status',
      render: (isActive: boolean) => (
        <Tag color={isActive ? 'green' : 'red'}>
          {isActive ? 'Activo' : 'Inactivo'}
        </Tag>
      ),
    },
    {
      title: 'Destacado',
      dataIndex: 'isFeatured',
      key: 'featured',
      render: (isFeatured: boolean) => 
        isFeatured ? <CrownOutlined style={{ color: '#ffd700' }} /> : null,
    },
    {
      title: 'Acciones',
      key: 'actions',
      render: (record: MembershipPlan) => (
        <Space>
          <Tooltip title="Editar">
            <Button 
              icon={<EditOutlined />} 
              size="small"
              onClick={() => {
                setEditingPlan(record);
                setPlanModalVisible(true);
              }}
            />
          </Tooltip>
          <Tooltip title={record.isActive ? "Desactivar" : "Activar"}>
            <Button 
              icon={record.isActive ? <StopOutlined /> : <CheckCircleOutlined />}
              size="small"
              onClick={() => handleTogglePlanStatus(record.id, !record.isActive)}
            />
          </Tooltip>
          <Tooltip title="Eliminar">
            <Button 
              icon={<DeleteOutlined />} 
              size="small" 
              danger
              onClick={() => handleDeletePlan(record.id)}
            />
          </Tooltip>
        </Space>
      ),
    },
  ];

  const membershipColumns = [
    {
      title: 'Usuario',
      key: 'user',
      render: (record: Membership) => (
        <div>
          <div style={{ fontWeight: 'bold' }}>
            {record.user.firstName} {record.user.lastName}
          </div>
          <div style={{ color: '#666', fontSize: '12px' }}>{record.user.email}</div>
        </div>
      ),
    },
    {
      title: 'Plan',
      key: 'plan',
      render: (record: Membership) => (
        <div>
          <Tag color={record.plan.color || 'blue'}>{record.plan.name}</Tag>
          <div style={{ fontSize: '12px', color: '#666' }}>
            ${record.price} {record.discount ? `(${record.discount}% desc.)` : ''}
          </div>
        </div>
      ),
    },
    {
      title: 'Estado',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={getStatusColor(status)}>
          {getStatusText(status)}
        </Tag>
      ),
    },
    {
      title: 'Fecha Inicio',
      dataIndex: 'startDate',
      key: 'startDate',
      render: (date: string) => dayjs(date).format('DD/MM/YYYY'),
    },
    {
      title: 'Fecha Expiración',
      dataIndex: 'expirationDate',
      key: 'expirationDate',
      render: (date: string) => date ? dayjs(date).format('DD/MM/YYYY') : 'Sin expiración',
    },
    {
      title: 'Auto-Renovar',
      dataIndex: 'autoRenew',
      key: 'autoRenew',
      render: (autoRenew: boolean) => 
        autoRenew ? <CheckCircleOutlined style={{ color: 'green' }} /> : null,
    },
    {
      title: 'Acciones',
      key: 'actions',
      render: () => (
        <Space>
          <Tooltip title="Ver detalles">
            <Button icon={<UserOutlined />} size="small" />
          </Tooltip>
          <Tooltip title="Renovar">
            <Button icon={<CalendarOutlined />} size="small" />
          </Tooltip>
          <Tooltip title="Suspender">
            <Button icon={<StopOutlined />} size="small" />
          </Tooltip>
        </Space>
      ),
    },
  ];

  const renderOverview = () => (
    <div>
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="Total Membresías"
              value={analytics?.overview.totalMemberships || 0}
              prefix={<UserOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Membresías Activas"
              value={analytics?.overview.activeMemberships || 0}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#3f8600' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Ingresos Totales"
              value={analytics?.overview.totalRevenue || 0}
              prefix={<DollarOutlined />}
              precision={2}
              valueStyle={{ color: '#cf1322' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Tasa de Retención"
              value={analytics?.overview.retentionRate || 0}
              suffix="%"
              precision={1}
            />
            <Progress 
              percent={analytics?.overview.retentionRate || 0} 
              showInfo={false} 
              size="small"
            />
          </Card>
        </Col>
      </Row>
    </div>
  );

  const renderPlansTab = () => (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
        <h3>Planes de Membresía</h3>
        <Button 
          type="primary" 
          icon={<PlusOutlined />}
          onClick={() => {
            setEditingPlan(null);
            form.resetFields();
            setPlanModalVisible(true);
          }}
        >
          Crear Plan
        </Button>
      </div>
      <Table
        columns={planColumns}
        dataSource={plans}
        rowKey="id"
        loading={loading}
        pagination={{ pageSize: 10 }}
      />
    </div>
  );

  const renderMembershipsTab = () => (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
        <h3>Membresías de Usuarios</h3>
        <Space>
          <Button icon={<UploadOutlined />}>Importar</Button>
          <Button icon={<DownloadOutlined />}>Exportar</Button>
          <Button 
            type="primary" 
            icon={<PlusOutlined />}
            onClick={() => {
              membershipForm.resetFields();
              setMembershipModalVisible(true);
            }}
          >
            Asignar Membresía
          </Button>
          <Switch
            checked={showOnlyActive}
            onChange={setShowOnlyActive}
            checkedChildren="Solo Activas"
            unCheckedChildren="Todas"
          />
        </Space>
      </div>
      <Table
        columns={membershipColumns}
        dataSource={getFilteredMemberships()}
        rowKey="id"
        loading={loading}
        pagination={{ pageSize: 10 }}
      />
    </div>
  );

  return (
    <div style={{ padding: '24px' }}>
      <div style={{ marginBottom: 24 }}>
        <h2>Panel de Administración de Membresías</h2>
        <div style={{ display: 'flex', gap: '8px', marginTop: 16 }}>
          <Button 
            type={activeTab === 'overview' ? 'primary' : 'default'}
            onClick={() => setActiveTab('overview')}
          >
            Resumen
          </Button>
          <Button 
            type={activeTab === 'plans' ? 'primary' : 'default'}
            onClick={() => setActiveTab('plans')}
          >
            Planes
          </Button>
          <Button 
            type={activeTab === 'memberships' ? 'primary' : 'default'}
            onClick={() => setActiveTab('memberships')}
          >
            Membresías
          </Button>
          <Button 
            type={activeTab === 'analytics' ? 'primary' : 'default'}
            onClick={() => setActiveTab('analytics')}
          >
            Analytics
          </Button>
        </div>
      </div>

      {activeTab === 'overview' && renderOverview()}
      {activeTab === 'plans' && renderPlansTab()}
      {activeTab === 'memberships' && renderMembershipsTab()}

      {/* Modal para crear/editar plan */}
      <Modal
        title={editingPlan ? 'Editar Plan' : 'Crear Plan'}
        visible={planModalVisible}
        onCancel={() => {
          setPlanModalVisible(false);
          setEditingPlan(null);
          form.resetFields();
        }}
        footer={null}
        width={800}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={editingPlan ? handleUpdatePlan : handleCreatePlan}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="name" label="Nombre" rules={[{ required: true }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="type" label="Tipo" rules={[{ required: true }]}>
                <Select>
                  <Option value="BASIC">Básico</Option>
                  <Option value="PREMIUM">Premium</Option>
                  <Option value="ENTERPRISE">Empresarial</Option>
                  <Option value="CUSTOM">Personalizado</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="description" label="Descripción">
            <TextArea rows={3} />
          </Form.Item>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="price" label="Precio" rules={[{ required: true }]}>
                <InputNumber
                  style={{ width: '100%' }}
                  min={0}
                  precision={2}
                  prefix="$"
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="billingPeriod" label="Período" rules={[{ required: true }]}>
                <Select>
                  <Option value="MONTHLY">Mensual</Option>
                  <Option value="QUARTERLY">Trimestral</Option>
                  <Option value="YEARLY">Anual</Option>
                  <Option value="LIFETIME">De por vida</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="durationDays" label="Duración (días)" rules={[{ required: true }]}>
                <InputNumber
                  style={{ width: '100%' }}
                  min={0}
                  placeholder="0 = ilimitado"
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="maxProducts" label="Max Productos">
                <InputNumber
                  style={{ width: '100%' }}
                  min={0}
                  placeholder="Sin límite"
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="maxUsers" label="Max Usuarios">
                <InputNumber
                  style={{ width: '100%' }}
                  min={1}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="annualDiscount" label="Descuento Anual (%)">
                <InputNumber
                  style={{ width: '100%' }}
                  min={0}
                  max={100}
                  precision={2}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={6}>
              <Form.Item name="hasAdvancedReports" valuePropName="checked">
                <Switch /> Reportes Avanzados
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item name="hasPrioritySupport" valuePropName="checked">
                <Switch /> Soporte Prioritario
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item name="hasApiAccess" valuePropName="checked">
                <Switch /> Acceso API
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item name="hasMultiStore" valuePropName="checked">
                <Switch /> Multi-tienda
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="isActive" valuePropName="checked">
                <Switch /> Plan Activo
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="isFeatured" valuePropName="checked">
                <Switch /> Plan Destacado
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="color" label="Color">
                <Input placeholder="#ffffff" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                {editingPlan ? 'Actualizar' : 'Crear'} Plan
              </Button>
              <Button onClick={() => {
                setPlanModalVisible(false);
                setEditingPlan(null);
                form.resetFields();
              }}>
                Cancelar
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* Modal para asignar membresía */}
      <Modal
        title="Asignar Membresía"
        visible={membershipModalVisible}
        onCancel={() => {
          setMembershipModalVisible(false);
          membershipForm.resetFields();
        }}
        footer={null}
        width={600}
      >
        <Form
          form={membershipForm}
          layout="vertical"
          onFinish={handleAssignMembership}
        >
          <Form.Item name="userId" label="ID de Usuario" rules={[{ required: true }]}>
            <Input placeholder="ID del usuario" />
          </Form.Item>

          <Form.Item name="planId" label="Plan" rules={[{ required: true }]}>
            <Select placeholder="Seleccionar plan">
              {plans.filter(p => p.isActive).map(plan => (
                <Option key={plan.id} value={plan.id}>
                  {plan.name} - ${plan.price}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="customStartDate" label="Fecha de Inicio">
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="customExpirationDate" label="Fecha de Expiración">
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="discount" label="Descuento (%)">
            <InputNumber
              style={{ width: '100%' }}
              min={0}
              max={100}
              precision={2}
            />
          </Form.Item>

          <Form.Item name="adminNotes" label="Notas Administrativas">
            <TextArea rows={3} />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="autoRenew" valuePropName="checked">
                <Switch /> Auto-renovar
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="notifyUser" valuePropName="checked">
                <Switch /> Notificar usuario
              </Form.Item>
            </Col>
          </Row>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                Asignar Membresía
              </Button>
              <Button onClick={() => {
                setMembershipModalVisible(false);
                membershipForm.resetFields();
              }}>
                Cancelar
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default MembershipAdminPanel;