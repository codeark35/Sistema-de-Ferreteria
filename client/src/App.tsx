import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import 'bootstrap/dist/css/bootstrap.min.css';
import './styles/custom.css';

import { AuthProvider } from './components/AuthProvider';
import { AdminPanel } from './components/AdminPanel';
import { AdminRoute } from './components/AdminRoute';
import { useAuth } from './contexts/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Inventory from './pages/Inventory';
import Settings from './pages/Settings';
import POS from './pages/POS';
import Customers from './pages/Customers';
import CustomerNew from './pages/CustomerNew';
import CustomerEdit from './pages/CustomerEdit';
import Suppliers from './pages/Suppliers';
import SupplierNew from './pages/SupplierNew';
import SupplierEdit from './pages/SupplierEdit';
import Reports from './pages/Reports';
import CategoriesManagement from './pages/CategoriesManagement';
import BrandsManagement from './pages/BrandsManagement';
import MembershipUpgrade from './pages/MembershipUpgrade';
import MembershipsPage from './pages/MembershipsPage';
import AdminDashboard from './components/admin/AdminDashboard';

// Componente para rutas protegidas
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Cargando...</span>
        </div>
      </div>
    );
  }

  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
};

// Componente para rutas públicas (solo accesibles si NO está autenticado)
const PublicRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Cargando...</span>
        </div>
      </div>
    );
  }

  return !isAuthenticated ? <>{children}</> : <Navigate to="/" replace />;
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="App">
          <Routes>
            {/* Ruta de login */}
            <Route
              path="/login"
              element={
                <PublicRoute>
                  <Login />
                </PublicRoute>
              }
            />

            {/* Rutas protegidas */}
            <Route
              path="/*"
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              {/* Rutas anidadas dentro del layout */}
              <Route index element={<Dashboard />} />
              <Route 
                path="inventory" 
                element={<Inventory />} 
              />
              <Route 
                path="pos" 
                element={<POS />} 
              />
              
              {/* Rutas de Clientes */}
              <Route 
                path="customers" 
                element={<Customers />} 
              />
              <Route 
                path="customers/new" 
                element={<CustomerNew />} 
              />
              <Route 
                path="customers/:id/edit" 
                element={<CustomerEdit />} 
              />
              
              {/* Rutas de Proveedores */}
              <Route 
                path="suppliers" 
                element={<Suppliers />} 
              />
              <Route 
                path="suppliers/new" 
                element={<SupplierNew />} 
              />
              <Route 
                path="suppliers/:id/edit" 
                element={<SupplierEdit />} 
              />
              
              {/* Rutas de Categorías */}
              <Route 
                path="categories" 
                element={<CategoriesManagement />} 
              />
              
              {/* Rutas de Marcas */}
              <Route 
                path="brands" 
                element={<BrandsManagement />} 
              />
              
              <Route 
                path="reports" 
                element={<Reports />} 
              />
              <Route 
                path="admin" 
                element={
                  <AdminRoute>
                    <AdminPanel />
                  </AdminRoute>
                } 
              />
              <Route 
                path="admin/dashboard" 
                element={
                  <AdminRoute>
                    <AdminDashboard />
                  </AdminRoute>
                } 
              />
              <Route 
                path="admin/memberships" 
                element={
                  <AdminRoute>
                    <MembershipsPage />
                  </AdminRoute>
                } 
              />
              <Route 
                path="settings" 
                element={<Settings />} 
              />
              <Route 
                path="membership/upgrade" 
                element={<MembershipUpgrade />} 
              />
            </Route>
          </Routes>

          {/* Notificaciones toast */}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#363636',
                color: '#fff',
              },
              success: {
                duration: 3000,
                iconTheme: {
                  primary: '#28a745',
                  secondary: '#fff',
                },
              },
              error: {
                duration: 5000,
                iconTheme: {
                  primary: '#dc3545',
                  secondary: '#fff',
                },
              },
            }}
          />
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
