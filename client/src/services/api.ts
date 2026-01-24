import axios from 'axios';
import type { AxiosInstance, AxiosResponse } from 'axios';
import { toast } from 'react-hot-toast';
import type { 
  User, 
  Product, 
  Category, 
  Brand, 
  Location, 
  Customer, 
  Supplier,
  Entity,
  PaginatedResponse,
  CustomerPaginatedResponse,
  SupplierPaginatedResponse,
  EntityPaginatedResponse,
  UserPaginatedResponse,
  SalePaginatedResponse,
  CreateUserDto,
  UpdateUserDto,
  CreateEntityDto,
  UpdateEntityDto
} from '../types/api';

const API_BASE_URL = import.meta.env.DEV ? '/api' : 'http://127.0.0.1:3000';

// Interfaces para respuestas de API
interface ProductCreateDTO {
  sku?: string;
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

interface CategoryCreateDTO extends Omit<Category, 'id' | 'parent' | 'children' | 'createdAt' | 'updatedAt'> {
  parentId?: string;
}

type BrandCreateDTO = Omit<Brand, 'id' | 'createdAt' | 'updatedAt'>;
type LocationCreateDTO = Omit<Location, 'id' | 'createdAt' | 'updatedAt'>;
type CustomerCreateDTO = Omit<Customer, 'id' | 'createdAt' | 'updatedAt'>;
type SupplierCreateDTO = Omit<Supplier, 'id' | 'createdAt' | 'updatedAt'>;

interface SaleItem {
  productId: string;
  quantity: number;
  unitPrice: number;
  discount?: number;
}

interface SaleCreateDTO {
  customerId?: string;
  items: SaleItem[];
  paymentMethod: string;
  notes?: string;
}

interface PurchaseItem {
  productId: string;
  quantity: number;
  unitCost: number;
}

interface PurchaseCreateDTO {
  supplierId: string;
  items: PurchaseItem[];
  invoiceNumber?: string;
  notes?: string;
}

interface InventoryAdjustmentDTO {
  productId: string;
  quantity: number;
  reason: string;
}

interface SalesReportData {
  totalSales: number;
  totalRevenue: number;
  dailySales: { date: string; count: number; revenue: number }[];
}

interface InventoryReportData {
  totalItems: number;
  totalValue: number;
  lowStock: Product[];
}

interface TopProductsReportData {
  products: { product: Product; soldQuantity: number; revenue: number }[];
}

interface CustomerReportData {
  customers: { customer: Customer; purchaseCount: number; totalSpent: number }[];
}

interface ProfitabilityReportData {
  totalRevenue: number;
  totalCost: number;
  grossProfit: number;
  profitMargin: number;
  monthlyData: { month: string; revenue: number; cost: number; profit: number }[];
}

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Interceptor para agregar el token de autenticación
    this.api.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('authToken');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Interceptor para manejar errores globalmente
    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          localStorage.removeItem('authToken');
          localStorage.removeItem('user');
          window.location.href = '/login';
        } else if (error.response?.status >= 500) {
          toast.error('Error del servidor. Por favor intente más tarde.');
        }
        return Promise.reject(error);
      }
    );
  }

  // Método genérico para realizar peticiones
  private async request<T>(
    method: 'get' | 'post' | 'put' | 'patch' | 'delete',
    url: string,
    data?: Record<string, unknown>
  ): Promise<T> {
    try {
      const response: AxiosResponse<T> = await this.api[method](url, data);
      return response.data;
    } catch (error) {
      const axiosError = error as Error & { response?: { status?: number, data?: { message?: string } } };
      
      // Si es un 404, devolvemos un valor vacío en lugar de lanzar un error (array vacío o null)
      if (axiosError.response?.status === 404) {
        console.warn(`Recurso no encontrado: ${url}`);
        return ([] as unknown) as T;
      }
      
      const message = axiosError.response?.data?.message || 'Error de conexión';
      toast.error(message);
      throw error;
    }
  }

  // Métodos de autenticación
  async login(email: string, password: string): Promise<{ access_token: string; user: User }> {
    return this.request<{ access_token: string; user: User }>('post', '/auth/login', { email, password });
  }

  async register(userData: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    phone?: string;
    businessName?: string;
  }): Promise<{ access_token: string; user: User }> {
    return this.request<{ access_token: string; user: User }>('post', '/auth/register', userData);
  }

  async getProfile(): Promise<User> {
    return this.request<User>('get', '/auth/profile');
  }

  // Métodos para productos
  async getProducts(params?: { page?: number; limit?: number; search?: string; categoryId?: string }): Promise<PaginatedResponse<Product>> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.search) queryParams.append('search', params.search);
    if (params?.categoryId) queryParams.append('categoryId', params.categoryId);
    
    return this.request<PaginatedResponse<Product>>('get', `/products?${queryParams.toString()}`);
  }

  async getProduct(id: string): Promise<Product> {
    return this.request<Product>('get', `/products/${id}`);
  }

  async createProduct(data: ProductCreateDTO): Promise<Product> {
    return this.request<Product>('post', '/products', data as unknown as Record<string, unknown>);
  }

  async updateProduct(id: string, data: Partial<ProductCreateDTO>): Promise<Product> {
    return this.request<Product>('patch', `/products/${id}`, data as Record<string, unknown>);
  }

  async deleteProduct(id: string): Promise<void> {
    return this.request<void>('delete', `/products/${id}`);
  }

  async getLowStockProducts(): Promise<Product[]> {
    return this.request<Product[]>('get', '/products/low-stock');
  }

  // Métodos para categorías
  async getCategories(): Promise<Category[]> {
    return this.request<Category[]>('get', '/categories');
  }

  async getCategory(id: string): Promise<Category> {
    return this.request<Category>('get', `/categories/${id}`);
  }

  async createCategory(data: CategoryCreateDTO): Promise<Category> {
    return this.request<Category>('post', '/categories', data as unknown as Record<string, unknown>);
  }

  async updateCategory(id: string, data: Partial<CategoryCreateDTO>): Promise<Category> {
    return this.request<Category>('put', `/categories/${id}`, data as unknown as Record<string, unknown>);
  }

  async deleteCategory(id: string): Promise<void> {
    return this.request<void>('delete', `/categories/${id}`);
  }

  // Métodos para marcas
  async getBrands(): Promise<Brand[]> {
    return this.request<Brand[]>('get', '/brands');
  }

  async createBrand(data: BrandCreateDTO): Promise<Brand> {
    return this.request<Brand>('post', '/brands', data as unknown as Record<string, unknown>);
  }

  async updateBrand(id: string, data: Partial<BrandCreateDTO>): Promise<Brand> {
    return this.request<Brand>('put', `/brands/${id}`, data as unknown as Record<string, unknown>);
  }

  async deleteBrand(id: string): Promise<void> {
    return this.request<void>('delete', `/brands/${id}`);
  }

  // Métodos para ubicaciones
  async getLocations(): Promise<Location[]> {
    return this.request<Location[]>('get', '/locations');
  }

  async createLocation(data: LocationCreateDTO): Promise<Location> {
    return this.request<Location>('post', '/locations', data as unknown as Record<string, unknown>);
  }

  async updateLocation(id: string, data: Partial<LocationCreateDTO>): Promise<Location> {
    return this.request<Location>('put', `/locations/${id}`, data as unknown as Record<string, unknown>);
  }

  async deleteLocation(id: string): Promise<void> {
    return this.request<void>('delete', `/locations/${id}`);
  }

  // Métodos para clientes
  async getCustomers(params?: { page?: number; limit?: number; search?: string }): Promise<CustomerPaginatedResponse<Customer>> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.search) queryParams.append('search', params.search);
    
    return this.request<CustomerPaginatedResponse<Customer>>('get', `/customers?${queryParams.toString()}`);
  }

  async getCustomer(id: string): Promise<Customer> {
    return this.request<Customer>('get', `/customers/${id}`);
  }

  async createCustomer(data: CustomerCreateDTO): Promise<Customer> {
    return this.request<Customer>('post', '/customers', data as unknown as Record<string, unknown>);
  }

  async updateCustomer(id: string, data: Partial<CustomerCreateDTO>): Promise<Customer> {
    return this.request<Customer>('put', `/customers/${id}`, data as unknown as Record<string, unknown>);
  }

  async deleteCustomer(id: string): Promise<void> {
    return this.request<void>('delete', `/customers/${id}`);
  }

  // Métodos para proveedores
  async getSuppliers(params?: { page?: number; limit?: number; search?: string }): Promise<SupplierPaginatedResponse> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.search) queryParams.append('search', params.search);
    
    return this.request<SupplierPaginatedResponse>('get', `/suppliers?${queryParams.toString()}`);
  }

  async getSupplier(id: string): Promise<Supplier> {
    return this.request<Supplier>('get', `/suppliers/${id}`);
  }

  async createSupplier(data: SupplierCreateDTO): Promise<Supplier> {
    return this.request<Supplier>('post', '/suppliers', data as unknown as Record<string, unknown>);
  }

  async updateSupplier(id: string, data: Partial<SupplierCreateDTO>): Promise<Supplier> {
    return this.request<Supplier>('put', `/suppliers/${id}`, data as unknown as Record<string, unknown>);
  }

  async deleteSupplier(id: string): Promise<void> {
    return this.request<void>('delete', `/suppliers/${id}`);
  }

  // Métodos para entidades
  async getEntities(params?: { page?: number; limit?: number; search?: string }): Promise<EntityPaginatedResponse> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.search) queryParams.append('search', params.search);
    
    return this.request<EntityPaginatedResponse>('get', `/entities?${queryParams.toString()}`);
  }

  async getEntity(id: string): Promise<Entity> {
    return this.request<Entity>('get', `/entities/${id}`);
  }

  async createEntity(data: Omit<Entity, 'id' | 'createdAt' | 'updatedAt'>): Promise<Entity> {
    return this.request<Entity>('post', '/entities', data as unknown as Record<string, unknown>);
  }

  async updateEntity(id: string, data: Partial<Omit<Entity, 'id' | 'createdAt' | 'updatedAt'>>): Promise<Entity> {
    return this.request<Entity>('put', `/entities/${id}`, data as unknown as Record<string, unknown>);
  }

  async deleteEntity(id: string): Promise<void> {
    return this.request<void>('delete', `/entities/${id}`);
  }

  async getCurrentEntity(): Promise<Entity> {
    return this.request<Entity>('get', '/entities/current');
  }

  // Métodos para ventas
  async getSales(params?: { page?: number; limit?: number; startDate?: string; endDate?: string; customerId?: string }): Promise<SalePaginatedResponse> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.startDate) queryParams.append('startDate', params.startDate);
    if (params?.endDate) queryParams.append('endDate', params.endDate);
    if (params?.customerId) queryParams.append('customerId', params.customerId);
    
    return this.request<SalePaginatedResponse>('get', `/sales?${queryParams.toString()}`);
  }

  async getSale(id: string): Promise<Record<string, unknown>> {
    return this.request<Record<string, unknown>>('get', `/sales/${id}`);
  }

  async createSale(data: SaleCreateDTO): Promise<Record<string, unknown>> {
    return this.request<Record<string, unknown>>('post', '/sales', data as unknown as Record<string, unknown>);
  }

  async cancelSale(id: string): Promise<Record<string, unknown>> {
    return this.request<Record<string, unknown>>('put', `/sales/${id}/cancel`);
  }

  // Métodos para compras
  async getPurchases(params?: { page?: number; limit?: number; startDate?: string; endDate?: string; supplierId?: string }): Promise<PaginatedResponse<Record<string, unknown>>> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.startDate) queryParams.append('startDate', params.startDate);
    if (params?.endDate) queryParams.append('endDate', params.endDate);
    if (params?.supplierId) queryParams.append('supplierId', params.supplierId);
    
    return this.request<PaginatedResponse<Record<string, unknown>>>('get', `/purchases?${queryParams.toString()}`);
  }

  async getPurchase(id: string): Promise<Record<string, unknown>> {
    return this.request<Record<string, unknown>>('get', `/purchases/${id}`);
  }

  async createPurchase(data: PurchaseCreateDTO): Promise<Record<string, unknown>> {
    return this.request<Record<string, unknown>>('post', '/purchases', data as unknown as Record<string, unknown>);
  }

  async cancelPurchase(id: string): Promise<Record<string, unknown>> {
    return this.request<Record<string, unknown>>('put', `/purchases/${id}/cancel`);
  }

  // Métodos para inventario
  async getInventoryMovements(params?: { page?: number; limit?: number; productId?: string; startDate?: string; endDate?: string }): Promise<PaginatedResponse<Record<string, unknown>>> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.productId) queryParams.append('productId', params.productId);
    if (params?.startDate) queryParams.append('startDate', params.startDate);
    if (params?.endDate) queryParams.append('endDate', params.endDate);
    
    return this.request<PaginatedResponse<Record<string, unknown>>>('get', `/inventory?${queryParams.toString()}`);
  }

  async adjustInventory(data: InventoryAdjustmentDTO): Promise<Record<string, unknown>> {
    return this.request<Record<string, unknown>>('post', '/inventory/adjustment', data as unknown as Record<string, unknown>);
  }

  async getInventoryValue(): Promise<{ totalValue: number }> {
    return this.request<{ totalValue: number }>('get', '/inventory/value');
  }

  // Métodos para reportes
  async getSalesReport(startDate: string, endDate: string): Promise<SalesReportData> {
    return this.request<SalesReportData>('get', `/reports/sales?startDate=${startDate}&endDate=${endDate}`);
  }

  async getInventoryReport(): Promise<InventoryReportData> {
    return this.request<InventoryReportData>('get', '/reports/inventory');
  }

  async getTopProductsReport(limit: number = 10): Promise<TopProductsReportData> {
    return this.request<TopProductsReportData>('get', `/reports/top-products?limit=${limit}`);
  }

  async getCustomerReport(limit: number = 10): Promise<CustomerReportData> {
    return this.request<CustomerReportData>('get', `/reports/customers?limit=${limit}`);
  }

  async getProfitabilityReport(startDate: string, endDate: string): Promise<ProfitabilityReportData> {
    return this.request<ProfitabilityReportData>('get', `/reports/profitability?startDate=${startDate}&endDate=${endDate}`);
  }

  // Métodos para gestión de usuarios (solo para administradores)
  async getUsers(params?: { page?: number; limit?: number; search?: string }): Promise<UserPaginatedResponse> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.search) queryParams.append('search', params.search);
    
    return this.request<UserPaginatedResponse>('get', `/users?${queryParams.toString()}`);
  }

  async getUser(id: string): Promise<User> {
    return this.request<User>('get', `/users/${id}`);
  }

  async createUser(data: CreateUserDto): Promise<User> {
    return this.request<User>('post', '/users', data as unknown as Record<string, unknown>);
  }

  async updateUser(id: string, data: UpdateUserDto): Promise<User> {
    return this.request<User>('put', `/users/${id}`, data as unknown as Record<string, unknown>);
  }

  async deleteUser(id: string): Promise<void> {
    return this.request<void>('delete', `/users/${id}`);
  }

  async resetUserPassword(id: string, newPassword: string): Promise<void> {
    return this.request<void>('post', `/users/${id}/reset-password`, { password: newPassword });
  }

  // Métodos adicionales para entidades (admin)
  async createEntityForAdmin(data: CreateEntityDto): Promise<Entity> {
    return this.request<Entity>('post', '/entities', data as unknown as Record<string, unknown>);
  }

  async updateEntityForAdmin(id: string, data: UpdateEntityDto): Promise<Entity> {
    return this.request<Entity>('put', `/entities/${id}`, data as unknown as Record<string, unknown>);
  }

  async deleteEntityForAdmin(id: string): Promise<void> {
    return this.request<void>('delete', `/entities/${id}`);
  }

  // Métodos para obtener roles disponibles
  async getAvailableRoles(): Promise<string[]> {
    return this.request<string[]>('get', '/users/roles');
  }

  // Métodos de membresía
  async getCurrentMembership(): Promise<{
    name: string;
    expiresAt: string | null;
    productLimit: number | null;
    userLimit: number | null;
    status: string;
    daysRemaining: number | null;
  } | null> {
    return this.request<{
      name: string;
      expiresAt: string | null;
      productLimit: number | null;
      userLimit: number | null;
      status: string;
      daysRemaining: number | null;
    } | null>('get', '/memberships/current');
  }
}

export default new ApiService();
