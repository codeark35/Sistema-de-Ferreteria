import React, { useState } from 'react';
import { Layout, Menu, Breadcrumb } from 'antd';
import {
  UserOutlined,
  CrownOutlined,
  BarChartOutlined,
  SettingOutlined,
  ShopOutlined,
  DollarOutlined,
  TagOutlined,
  TeamOutlined,
  FileTextOutlined
} from '@ant-design/icons';
import MembershipAdminPanel from './MembershipAdminPanel';
import UnderDevelopment from '../UnderDevelopment';

const { Header, Content, Footer, Sider } = Layout;
const { SubMenu } = Menu;

const AdminDashboard: React.FC = () => {
  const [selectedKey, setSelectedKey] = useState('memberships');
  const [collapsed, setCollapsed] = useState(false);

  const menuItems = [
    {
      key: 'dashboard',
      icon: <BarChartOutlined />,
      label: 'Dashboard General',
    },
    {
      key: 'memberships',
      icon: <CrownOutlined />,
      label: 'Membresías',
    },
    {
      key: 'users',
      icon: <UserOutlined />,
      label: 'Usuarios',
      children: [
        { key: 'users-list', label: 'Lista de Usuarios' },
        { key: 'users-roles', label: 'Roles y Permisos' },
      ]
    },
    {
      key: 'catalog',
      icon: <ShopOutlined />,
      label: 'Catálogo',
      children: [
        { key: 'products', label: 'Productos' },
        { key: 'categories', label: 'Categorías' },
        { key: 'brands', label: 'Marcas' },
      ]
    },
    {
      key: 'sales',
      icon: <DollarOutlined />,
      label: 'Ventas',
      children: [
        { key: 'sales-list', label: 'Lista de Ventas' },
        { key: 'sales-reports', label: 'Reportes' },
      ]
    },
    {
      key: 'inventory',
      icon: <TagOutlined />,
      label: 'Inventario',
      children: [
        { key: 'inventory-list', label: 'Stock' },
        { key: 'inventory-movements', label: 'Movimientos' },
      ]
    },
    {
      key: 'customers',
      icon: <TeamOutlined />,
      label: 'Clientes',
    },
    {
      key: 'reports',
      icon: <FileTextOutlined />,
      label: 'Reportes Avanzados',
    },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: 'Configuración',
      children: [
        { key: 'settings-general', label: 'General' },
        { key: 'settings-integrations', label: 'Integraciones' },
        { key: 'settings-backup', label: 'Respaldos' },
      ]
    }
  ];

  const getBreadcrumbItems = (key: string) => {
    const breadcrumbs: { [key: string]: string[] } = {
      'dashboard': ['Administración', 'Dashboard'],
      'memberships': ['Administración', 'Membresías'],
      'users-list': ['Administración', 'Usuarios', 'Lista'],
      'users-roles': ['Administración', 'Usuarios', 'Roles'],
      'products': ['Administración', 'Catálogo', 'Productos'],
      'categories': ['Administración', 'Catálogo', 'Categorías'],
      'brands': ['Administración', 'Catálogo', 'Marcas'],
      'sales-list': ['Administración', 'Ventas', 'Lista'],
      'sales-reports': ['Administración', 'Ventas', 'Reportes'],
      'inventory-list': ['Administración', 'Inventario', 'Stock'],
      'inventory-movements': ['Administración', 'Inventario', 'Movimientos'],
      'customers': ['Administración', 'Clientes'],
      'reports': ['Administración', 'Reportes Avanzados'],
      'settings-general': ['Administración', 'Configuración', 'General'],
      'settings-integrations': ['Administración', 'Configuración', 'Integraciones'],
      'settings-backup': ['Administración', 'Configuración', 'Respaldos'],
    };
    return breadcrumbs[key] || ['Administración'];
  };

  const renderContent = () => {
    switch (selectedKey) {
      case 'memberships':
        return <MembershipAdminPanel />;
      case 'dashboard':
        return (
          <div style={{ padding: '24px' }}>
            <h2>Dashboard General del Administrador</h2>
            <UnderDevelopment title="Dashboard de Administración" />
          </div>
        );
      default:
        return (
          <div style={{ padding: '24px' }}>
            <h2>Sección en Desarrollo</h2>
            <UnderDevelopment title={`Módulo: ${selectedKey}`} />
          </div>
        );
    }
  };

  const renderMenuItems = (items: typeof menuItems) => {
    return items.map(item => {
      if (item.children) {
        return (
          <SubMenu key={item.key} icon={item.icon} title={item.label}>
            {item.children.map(child => (
              <Menu.Item key={child.key}>
                {child.label}
              </Menu.Item>
            ))}
          </SubMenu>
        );
      }
      return (
        <Menu.Item key={item.key} icon={item.icon}>
          {item.label}
        </Menu.Item>
      );
    });
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider 
        collapsible 
        collapsed={collapsed} 
        onCollapse={setCollapsed}
        theme="dark"
      >
        <div style={{ 
          height: '64px', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          color: 'white',
          fontSize: '16px',
          fontWeight: 'bold'
        }}>
          {collapsed ? 'SF' : 'Sistema Ferretería'}
        </div>
        <Menu
          theme="dark"
          defaultSelectedKeys={['memberships']}
          selectedKeys={[selectedKey]}
          mode="inline"
          onClick={({ key }) => setSelectedKey(key)}
        >
          {renderMenuItems(menuItems)}
        </Menu>
      </Sider>
      <Layout className="site-layout">
        <Header style={{ 
          padding: '0 16px', 
          background: '#fff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <Breadcrumb style={{ margin: '16px 0' }}>
            {getBreadcrumbItems(selectedKey).map((item, index) => (
              <Breadcrumb.Item key={index}>{item}</Breadcrumb.Item>
            ))}
          </Breadcrumb>
          <div>
            <span style={{ marginRight: 16 }}>Administrador</span>
          </div>
        </Header>
        <Content>
          {renderContent()}
        </Content>
        <Footer style={{ textAlign: 'center' }}>
          Sistema de Ferretería ©2024 - Panel de Administración
        </Footer>
      </Layout>
    </Layout>
  );
};

export default AdminDashboard;