import { lazy } from 'react';

// Páginas principales
export const Dashboard = lazy(() => import('../pages/Dashboard'));
export const Inventory = lazy(() => import('../pages/Inventory'));
export const POS = lazy(() => import('../pages/POS'));
export const Customers = lazy(() => import('../pages/Customers'));
export const Suppliers = lazy(() => import('../pages/Suppliers'));
export const CategoriesManagement = lazy(() => import('../pages/CategoriesManagement'));
export const BrandsManagement = lazy(() => import('../pages/BrandsManagement'));
export const Reports = lazy(() => import('../pages/Reports'));
export const Settings = lazy(() => import('../pages/Settings'));
export const MembershipUpgrade = lazy(() => import('../pages/MembershipUpgrade'));

// Componentes pesados
export const ProductUploadForm = lazy(() => import('../components/forms/ProductUploadForm'));
export const MembershipAnalytics = lazy(() => import('../components/MembershipAnalytics'));
export const ConversionReports = lazy(() => import('../components/ConversionReports'));
export const NotificationCenter = lazy(() => import('../components/NotificationCenter'));

// Componentes de formularios
export const CategoryForm = lazy(() => import('../components/forms/CategoryForm'));
export const BrandForm = lazy(() => import('../components/forms/BrandForm'));
export const LocationForm = lazy(() => import('../components/forms/LocationForm'));
export const CustomerForm = lazy(() => import('../components/forms/CustomerForm'));
export const SupplierForm = lazy(() => import('../components/forms/SupplierForm'));
export const CreateUserForm = lazy(() => import('../components/CreateUserForm'));

export default {
  Dashboard,
  Inventory,
  POS,
  Customers,
  Suppliers,
  CategoriesManagement,
  BrandsManagement,
  Reports,
  Settings,
  MembershipUpgrade,
  ProductUploadForm,
  MembershipAnalytics,
  ConversionReports,
  NotificationCenter,
  CategoryForm,
  BrandForm,
  LocationForm,
  CustomerForm,
  SupplierForm,
  CreateUserForm
};