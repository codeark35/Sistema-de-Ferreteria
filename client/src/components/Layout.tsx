import React, { useState, useEffect } from 'react';
import { Container, Navbar, Nav, Offcanvas, Button, Collapse } from 'react-bootstrap';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
  Home, 
  Package, 
  ShoppingCart, 
  Users, 
  Truck, 
  BarChart3, 
  Settings,
  Shield,
  LogOut,
  Menu,
  Bookmark,
  Tag,
  Crown,
  ChevronDown,
  ChevronRight
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import ThemeToggle from './ThemeToggle';
import NotificationCenter from './NotificationCenter';
import { PWAInstallBanner, PWAConnectionIndicator } from './PWAComponents';

const Layout: React.FC = () => {
  const [showSidebar, setShowSidebar] = useState(false);
  const [adminExpanded, setAdminExpanded] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  
  const menuItems = [
    { path: '/', icon: Home, label: 'Dashboard' },
    { path: '/inventory', icon: Package, label: 'Inventario' },
    { path: '/pos', icon: ShoppingCart, label: 'Punto de Venta' },
    { path: '/customers', icon: Users, label: 'Clientes' },
    { path: '/suppliers', icon: Truck, label: 'Proveedores' },
    { path: '/categories', icon: Bookmark, label: 'Categorías' },
    { path: '/brands', icon: Tag, label: 'Marcas' },
    { path: '/reports', icon: BarChart3, label: 'Reportes' },
    { path: '/settings', icon: Settings, label: 'Configuración' },
  ];

  const adminSubmenuItems = [
    { path: '/admin', icon: Shield, label: 'Panel Admin' },
    { path: '/admin/memberships', icon: Crown, label: 'Membresías' },
  ];

  // Auto-expand admin submenu when on admin routes
  useEffect(() => {
    if (location.pathname.startsWith('/admin')) {
      setAdminExpanded(true);
    }
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    toast.success('Sesión cerrada correctamente');
    navigate('/login');
  };

  const closeSidebar = () => setShowSidebar(false);

  return (
    <div className="d-flex flex-column min-vh-100">
      {/* Header */}
      <Navbar bg="primary" variant="dark" className="shadow-sm">
        <Container fluid>
          <div className="d-flex align-items-center">
            <Button
              variant="outline-light"
              className="me-3 d-lg-none"
              onClick={() => setShowSidebar(true)}
            >
              <Menu size={20} />
            </Button>
            <Navbar.Brand as={Link} to="/" className="fw-bold">
              {user?.entity?.name || 'Sistema Ferretería'}
            </Navbar.Brand>
          </div>
          
          <Nav className="ms-auto">
            <div className="d-flex align-items-center text-white gap-3">
              <span>
                Bienvenido, {user?.firstName} {user?.lastName}
              </span>
              <NotificationCenter />
              <ThemeToggle />
              <Button
                variant="outline-light"
                size="sm"
                onClick={handleLogout}
                className="btn-animated"
              >
                <LogOut size={16} className="me-1" />
                Salir
              </Button>
            </div>
          </Nav>
        </Container>
      </Navbar>

      <div className="d-flex flex-grow-1">
        {/* Sidebar for large screens */}
        <div className="d-none d-lg-block bg-light border-end" style={{ width: '250px' }}>
          <div className="p-3">
            <Nav className="flex-column">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                
                return (
                  <Nav.Link
                    key={item.path}
                    as={Link}
                    to={item.path}
                    className={`d-flex align-items-center py-2 px-3 mb-1 rounded ${
                      isActive ? 'bg-primary text-white' : 'text-dark'
                    }`}
                  >
                    <Icon size={18} className="me-2" />
                    {item.label}
                  </Nav.Link>
                );
              })}
              
              {/* Admin submenu */}
              {user?.role === 'admin' && (
                <>
                  <Button
                    variant="link"
                    className={`d-flex align-items-center justify-content-between py-2 px-3 mb-1 rounded text-decoration-none text-start w-100 ${
                      location.pathname.startsWith('/admin') ? 'bg-primary text-white' : 'text-dark'
                    }`}
                    onClick={() => setAdminExpanded(!adminExpanded)}
                  >
                    <div className="d-flex align-items-center">
                      <Shield size={18} className="me-2" />
                      Administración
                    </div>
                    {adminExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                  </Button>
                  
                  <Collapse in={adminExpanded}>
                    <div>
                      {adminSubmenuItems.map((subItem) => {
                        const SubIcon = subItem.icon;
                        const isSubActive = location.pathname === subItem.path;
                        
                        return (
                          <Nav.Link
                            key={subItem.path}
                            as={Link}
                            to={subItem.path}
                            className={`d-flex align-items-center py-2 px-4 mb-1 rounded ms-3 ${
                              isSubActive ? 'bg-primary text-white' : 'text-muted'
                            }`}
                            style={{ fontSize: '0.9rem' }}
                          >
                            <SubIcon size={16} className="me-2" />
                            {subItem.label}
                          </Nav.Link>
                        );
                      })}
                    </div>
                  </Collapse>
                </>
              )}
            </Nav>
          </div>
        </div>

        {/* Mobile Sidebar */}
        <Offcanvas
          show={showSidebar}
          onHide={closeSidebar}
          placement="start"
          className="d-lg-none"
        >
          <Offcanvas.Header closeButton>
            <Offcanvas.Title>Menú</Offcanvas.Title>
          </Offcanvas.Header>
          <Offcanvas.Body>
            <Nav className="flex-column">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                
                return (
                  <Nav.Link
                    key={item.path}
                    as={Link}
                    to={item.path}
                    onClick={closeSidebar}
                    className={`d-flex align-items-center py-2 px-3 mb-1 rounded ${
                      isActive ? 'bg-primary text-white' : 'text-dark'
                    }`}
                  >
                    <Icon size={18} className="me-2" />
                    {item.label}
                  </Nav.Link>
                );
              })}
              
              {/* Admin submenu for mobile */}
              {user?.role === 'admin' && (
                <>
                  <Button
                    variant="link"
                    className={`d-flex align-items-center justify-content-between py-2 px-3 mb-1 rounded text-decoration-none text-start w-100 ${
                      location.pathname.startsWith('/admin') ? 'bg-primary text-white' : 'text-dark'
                    }`}
                    onClick={() => setAdminExpanded(!adminExpanded)}
                  >
                    <div className="d-flex align-items-center">
                      <Shield size={18} className="me-2" />
                      Administración
                    </div>
                    {adminExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                  </Button>
                  
                  <Collapse in={adminExpanded}>
                    <div>
                      {adminSubmenuItems.map((subItem) => {
                        const SubIcon = subItem.icon;
                        const isSubActive = location.pathname === subItem.path;
                        
                        return (
                          <Nav.Link
                            key={subItem.path}
                            as={Link}
                            to={subItem.path}
                            onClick={closeSidebar}
                            className={`d-flex align-items-center py-2 px-4 mb-1 rounded ms-3 ${
                              isSubActive ? 'bg-primary text-white' : 'text-muted'
                            }`}
                            style={{ fontSize: '0.9rem' }}
                          >
                            <SubIcon size={16} className="me-2" />
                            {subItem.label}
                          </Nav.Link>
                        );
                      })}
                    </div>
                  </Collapse>
                </>
              )}
            </Nav>
          </Offcanvas.Body>
        </Offcanvas>

        {/* Main Content */}
        <div className="flex-grow-1 p-3 p-lg-4">
          <Outlet />
        </div>
      </div>
      
      {/* PWA Components */}
      <PWAInstallBanner />
      <PWAConnectionIndicator />
    </div>
  );
};

export default Layout;
