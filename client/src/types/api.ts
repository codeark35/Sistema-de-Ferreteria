// Tipos para el sistema de ferretería

export interface Entity {
  id: string;
  name: string;
  businessName?: string;
  taxId?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  postalCode?: string;
  website?: string;
  logo?: string;
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  email: string;
  username: string;
  firstName: string;
  lastName: string;
  phone?: string;
  position?: string;
  role: string;
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  entityId: string;
  entity?: Entity;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserDto {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: 'admin' | 'manager' | 'employee';
  phone?: string;
  position?: string;
  entityId: string;
}

export interface UpdateUserDto {
  email?: string;
  username?: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  position?: string;
  role?: string;
  status?: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  entityId?: string;
}

export interface CreateEntityDto {
  name: string;
  businessName?: string;
  taxId?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  postalCode?: string;
  website?: string;
}

export interface UpdateEntityDto {
  name?: string;
  businessName?: string;
  taxId?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  postalCode?: string;
  website?: string;
  status?: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
}

export interface Category {
  id: string;
  name: string;
  description?: string;
  parentId?: string;
  entityId: string;
  entity?: Entity;
  status: 'ACTIVE' | 'INACTIVE';
  createdAt: string;
  updatedAt: string;
  parent?: Category;
  children?: Category[];
}

export interface Brand {
  id: string;
  name: string;
  description?: string;
  entityId: string;
  entity?: Entity;
  status: 'ACTIVE' | 'INACTIVE';
  createdAt: string;
  updatedAt: string;
}

export interface Location {
  id: string;
  name: string;
  description?: string;
  warehouse: string;
  aisle?: string;
  shelf?: string;
  level?: string;
  entityId: string;
  entity?: Entity;
  status: 'ACTIVE' | 'INACTIVE';
  createdAt: string;
  updatedAt: string;
}

export interface Supplier {
  id: string;
  name: string;
  businessName?: string;
  taxId?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  postalCode?: string;
  contactPerson?: string;
  paymentTerms?: number;
  entityId: string;
  entity?: Entity;
  status: 'ACTIVE' | 'INACTIVE';
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  id: string;
  sku: string;
  barcode?: string;
  name: string;
  description?: string;
  technicalSpecs?: string;
  manufacturerCode?: string;
  type: 'UNIT' | 'WEIGHT' | 'LENGTH' | 'AREA' | 'VOLUME' | 'KIT';
  unit: string;
  costPrice: number;
  retailPrice: number;
  wholesalePrice: number;
  currentStock: number;
  minStock: number;
  maxStock?: number;
  isActive: boolean;
  isTaxable: boolean;
  taxRate: number;
  weight?: number;
  length?: number;
  width?: number;
  height?: number;
  entityId: string;
  entity?: Entity;
  categoryId: string;
  brandId?: string;
  locationId?: string;
  category: Category;
  brand?: Brand;
  location?: Location;
  createdAt: string;
  updatedAt: string;
}

export interface Customer {
  id: string;
  code: string;
  type: 'INDIVIDUAL' | 'BUSINESS' | 'CONTRACTOR';
  firstName?: string;
  lastName?: string;
  businessName?: string;
  taxId?: string;
  email?: string;
  phone?: string;
  mobile?: string;
  address?: string;
  city?: string;
  postalCode?: string;
  birthDate?: string;
  creditLimit?: number;
  paymentTerms?: number;
  priceList: string;
  discount?: number;
  entityId: string;
  entity?: Entity;
  status: 'ACTIVE' | 'INACTIVE';
  isBlacklisted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SaleItem {
  id: string;
  saleId: string;
  productId: string;
  quantity: number;
  unitPrice: number;
  discount: number;
  taxRate: number;
  subtotal: number;
  product: Product;
  createdAt: string;
}

export interface Sale {
  id: string;
  number: string;
  type: 'FACTURA_A' | 'FACTURA_B' | 'FACTURA_C' | 'NOTA_CREDITO' | 'NOTA_DEBITO' | 'PRESUPUESTO' | 'REMITO';
  customerId?: string;
  userId: string;
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  total: number;
  paymentMethod: 'CASH' | 'CARD' | 'TRANSFER' | 'CREDIT' | 'CHECK';
  paidAmount: number;
  changeAmount: number;
  status: string;
  notes?: string;
  customer?: Customer;
  user: User;
  items: SaleItem[];
  createdAt: string;
  updatedAt: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  user: User;
}

export interface CreateProductRequest {
  sku: string;
  barcode?: string;
  name: string;
  description?: string;
  manufacturerCode?: string;
  type: 'UNIT' | 'WEIGHT' | 'LENGTH' | 'AREA' | 'VOLUME' | 'KIT';
  unit: string;
  costPrice: string;
  retailPrice: string;
  wholesalePrice: string;
  currentStock: string;
  minStock: string;
  maxStock?: string;
  isActive: boolean;
  isTaxable: boolean;
  taxRate: string;
  weight?: string;
  categoryId: string;
  brandId?: string;
  locationId?: string;
}

export interface CreateSaleRequest {
  customerId?: string;
  type?: 'FACTURA_A' | 'FACTURA_B' | 'FACTURA_C' | 'NOTA_CREDITO' | 'NOTA_DEBITO' | 'PRESUPUESTO' | 'REMITO';
  paymentMethod: 'CASH' | 'CARD' | 'TRANSFER' | 'CREDIT' | 'CHECK';
  items: {
    productId: string;
    quantity: number;
    unitPrice: number;
    discount?: number;
  }[];
  notes?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface CustomerPaginatedResponse<T> {
  items: T[];
  meta: {
    totalItems: number;
    itemCount: number;
    itemsPerPage: number;
    totalPages: number;
    currentPage: number;
  };
}

export interface SupplierPaginatedResponse {
  items: Supplier[];
  meta: {
    totalItems: number;
    itemCount: number;
    itemsPerPage: number;
    totalPages: number;
    currentPage: number;
  };
}

export interface EntityPaginatedResponse {
  items: Entity[];
  meta: {
    totalItems: number;
    itemCount: number;
    itemsPerPage: number;
    totalPages: number;
    currentPage: number;
  };
}

export interface UserPaginatedResponse {
  items: User[];
  meta: {
    totalItems: number;
    itemCount: number;
    itemsPerPage: number;
    totalPages: number;
    currentPage: number;
  };
}

export interface SaleDto {
  id: string;
  total: number;
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  paymentMethod: string;
  status: string;
  notes?: string;
  customerId?: string;
  customer?: {
    id: string;
    firstName?: string;
    lastName?: string;
    businessName?: string;
  };
  items: SaleItemDto[];
  createdAt: string;
  updatedAt: string;
}

export interface SaleItemDto {
  id: string;
  productId: string;
  quantity: number;
  unitPrice: number;
  discount: number;
  subtotal: number;
  product: {
    id: string;
    name: string;
    sku: string;
  };
}

export interface SalePaginatedResponse {
  items: SaleDto[];
  meta: {
    totalItems: number;
    itemCount: number;
    itemsPerPage: number;
    totalPages: number;
    currentPage: number;
  };
}

export interface ApiError {
  message: string;
  error?: string;
  statusCode: number;
}

// Tipos de Membresías
export interface MembershipPlan {
  id: string;
  name: string;
  duration: number;
  durationType: 'DAYS' | 'MONTHS' | 'YEARS';
  productLimit: number | null;
  price: number;
  features: string[];
  isPopular?: boolean;
}

export interface UserMembership {
  name: string;
  expiresAt: string;
  productLimit: number | null;
  status: string;
  daysRemaining: number;
}
