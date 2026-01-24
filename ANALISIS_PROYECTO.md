# 📊 Análisis Completo del Proyecto: Sistema de Ferretería

## 🎯 Resumen Ejecutivo

**Sistema de Ferretería** es una aplicación empresarial completa de tipo **SaaS multi-tenant** diseñada para gestionar ferreterías y negocios similares. El sistema implementa una arquitectura moderna cliente-servidor con separación clara de responsabilidades.

### Características Principales

- ✅ Sistema Multi-Tenant (múltiples entidades/empresas)
- ✅ Gestión completa de inventario
- ✅ Punto de Venta (POS)
- ✅ Gestión de clientes y proveedores
- ✅ Sistema de membresías con planes
- ✅ Reportes y análisis
- ✅ Control de acceso basado en roles (RBAC)

---

## 🏗️ Arquitectura General

```
┌─────────────────────────────────────────────────────────────────┐
│                    ARQUITECTURA DEL SISTEMA                     │
└─────────────────────────────────────────────────────────────────┘

┌──────────────────┐         ┌──────────────────┐         ┌──────────────────┐
│   FRONTEND       │ ◄─────► │   BACKEND        │ ◄─────► │   DATABASE       │
│   (Client)       │   HTTP  │   (Server)       │   ORM   │   (PostgreSQL)   │
├──────────────────┤         ├──────────────────┤         ├──────────────────┤
│ • React 19       │         │ • NestJS 10      │         │ • PostgreSQL     │
│ • TypeScript     │         │ • Fastify        │         │ • Prisma ORM     │
│ • Vite           │         │ • Prisma         │         │ • Migraciones    │
│ • React Router   │         │ • JWT Auth       │         │ • Seeds          │
│ • Bootstrap 5    │         │ • Swagger        │         │                  │
│ • Ant Design     │         │ • Helmet         │         │                  │
└──────────────────┘         └──────────────────┘         └──────────────────┘
```

---

## 📂 Estructura de Directorios

```
Sistema-de-Ferreteria/
├── 📁 client/                    # Aplicación Frontend (React)
│   ├── 📁 public/                # Archivos estáticos públicos
│   ├── 📁 src/
│   │   ├── 📁 components/        # Componentes reutilizables (42 archivos)
│   │   │   ├── AdminPanel.tsx    # Panel de administración
│   │   │   ├── AuthProvider.tsx  # Proveedor de autenticación
│   │   │   ├── Layout.tsx        # Layout principal de la app
│   │   │   ├── CheckoutModal.tsx # Modal de checkout para ventas
│   │   │   ├── MembershipManagement.tsx
│   │   │   ├── NotificationCenter.tsx
│   │   │   ├── forms/            # Formularios reutilizables
│   │   │   ├── admin/            # Componentes específicos admin
│   │   │   └── optimized/        # Componentes optimizados
│   │   ├── 📁 contexts/          # Contextos de React
│   │   │   └── AuthContext.ts    # Contexto de autenticación global
│   │   ├── 📁 hooks/             # Custom hooks (7 hooks)
│   │   ├── 📁 pages/             # Páginas principales (16 páginas)
│   │   │   ├── Dashboard.tsx     # Dashboard principal
│   │   │   ├── Login.tsx         # Página de login
│   │   │   ├── Inventory.tsx     # Gestión de inventario
│   │   │   ├── POS.tsx           # Punto de venta
│   │   │   ├── Customers.tsx     # Gestión de clientes
│   │   │   ├── Suppliers.tsx     # Gestión de proveedores
│   │   │   ├── Reports.tsx       # Reportes y análisis
│   │   │   ├── MembershipsPage.tsx
│   │   │   ├── Settings.tsx      # Configuración
│   │   │   └── ...
│   │   ├── 📁 services/          # Servicios de API (3 archivos)
│   │   │   ├── api.ts            # Cliente API principal
│   │   │   └── api-admin.ts      # API para administración
│   │   ├── 📁 types/             # Definiciones TypeScript (2 archivos)
│   │   ├── 📁 styles/            # Estilos CSS (2 archivos)
│   │   └── 📁 utils/             # Utilidades
│   ├── package.json
│   ├── vite.config.ts
│   └── tsconfig.json
│
├── 📁 server/                    # Aplicación Backend (NestJS)
│   ├── 📁 prisma/                # Configuración de base de datos
│   │   ├── schema.prisma         # Esquema de BD (543 líneas)
│   │   │   └── 17 modelos definidos:
│   │   │       • Entity, User, Category, Brand
│   │   │       • Supplier, Location, Product
│   │   │       • Customer, Sale, Purchase
│   │   │       • Inventory, Promotion
│   │   │       • Membership, MembershipPlan
│   │   │       • AccountReceivable, AccountPayable
│   │   │       • SystemConfig
│   │   ├── seed.ts               # Datos iniciales
│   │   └── 📁 migrations/        # Migraciones de BD (8 migraciones)
│   │
│   ├── 📁 src/
│   │   ├── app.module.ts         # Módulo principal de NestJS
│   │   ├── main.ts               # Punto de entrada (Bootstrap)
│   │   │
│   │   ├── 📁 common/            # Módulos comunes compartidos
│   │   │   ├── prisma/           # Servicio Prisma ORM
│   │   │   ├── cache/            # Sistema de caché
│   │   │   ├── interceptors/     # Interceptores (seguridad)
│   │   │   ├── middleware/       # Middleware (rate-limit, CSP)
│   │   │   ├── security/         # Servicios de seguridad
│   │   │   └── validation/       # Validaciones
│   │   │
│   │   └── 📁 modules/           # Módulos de funcionalidad (15 módulos)
│   │       ├── auth/             # Autenticación (JWT, Login, Guards)
│   │       ├── users/            # Gestión de usuarios
│   │       ├── entities/         # Gestión de entidades (multi-tenant)
│   │       ├── categories/       # Categorías de productos
│   │       ├── brands/           # Marcas de productos
│   │       ├── suppliers/        # Gestión de proveedores
│   │       ├── locations/        # Ubicaciones de almacén
│   │       ├── products/         # Gestión de productos
│   │       ├── customers/        # Gestión de clientes
│   │       ├── sales/            # Gestión de ventas
│   │       ├── purchases/        # Gestión de compras
│   │       ├── inventory/        # Control de inventario
│   │       ├── reports/          # Reportes y análisis
│   │       ├── promotions/       # Promociones y descuentos
│   │       └── memberships/      # Sistema de membresías
│   │
│   ├── Dockerfile
│   ├── docker-compose.yml
│   ├── package.json
│   └── tsconfig.json
│
├── 📁 scripts/                   # Scripts de utilidad
├── 📄 README.md                  # Documentación principal (664 líneas)
├── 📄 DEPLOY.md                  # Guía de deployment
├── 📄 SECURITY.md                # Documentación de seguridad
└── vercel.json                   # Configuración para Vercel

```

---

## 🛠️ Stack Tecnológico Detallado

### **Frontend (Client)**

#### Framework y Build

- **React** v19.1.1 - Framework UI principal
- **TypeScript** v5.8.3 - Tipado estático
- **Vite** v7.1.2 - Build tool y dev server

#### UI/UX

- **Bootstrap** v5.3.7 - Framework CSS base
- **React Bootstrap** v2.10.10 - Componentes React de Bootstrap
- **Ant Design** v5.27.4 - Componentes UI avanzados
- **Lucide React** v0.539.0 - Iconos
- **Framer Motion** v12.23.15 - Animaciones

#### Routing y Estado

- **React Router DOM** v7.8.1 - Navegación SPA
- **Context API** - Gestión de estado global

#### HTTP y Utilities

- **Axios** v1.11.0 - Cliente HTTP
- **React Hot Toast** v2.6.0 - Notificaciones
- **date-fns** v4.1.0 / **dayjs** v1.11.18 - Manejo de fechas

### **Backend (Server)**

#### Framework Core

- **NestJS** v10.0.0 - Framework backend
- **Fastify** v5.0.0 - Servidor HTTP (high performance)
- **TypeScript** v5.1.3

#### Base de Datos

- **PostgreSQL** - Base de datos principal
- **Prisma** v5.0.0 - ORM y query builder
- **@prisma/client** v5.0.0

#### Autenticación y Seguridad

- **@nestjs/jwt** v10.1.0 - JWT tokens
- **@nestjs/passport** v10.0.0 - Estrategias de auth
- **bcrypt** v6.0.0 / **bcryptjs** v2.4.3 - Hash de contraseñas
- **helmet** v8.1.0 - Seguridad HTTP headers
- **passport-jwt** v4.0.1
- **passport-local** v1.0.0

#### Validación y Transformación

- **class-validator** v0.14.0 - Validación de DTOs
- **class-transformer** v0.5.1 - Transformación de objetos

#### Utilities

- **dayjs** v1.11.9 - Manejo de fechas
- **uuid** v9.0.0 - Generación de UUIDs
- **compression** v1.8.1 - Compresión de respuestas

#### Documentación

- **@nestjs/swagger** v7.1.0 - Documentación API (OpenAPI/Swagger)

#### Testing

- **Jest** v29.5.0 - Framework de testing
- **supertest** v6.3.3 - Testing de APIs

---

## 📊 Modelos de Base de Datos

El sistema cuenta con **17 modelos** principales en el esquema Prisma:

### **1. Entity** (Entidades/Empresas)

- Multi-tenant: Cada entidad representa una empresa/ferretería
- Campos: name, businessName, taxId, email, phone, address, etc.
- Relaciones: users, products, sales, customers, suppliers, etc.

### **2. User** (Usuarios)

- Sistema de usuarios con roles
- Roles: admin, manager, employee
- Relaciones: entity, memberships, sales, purchases

### **3. Product** (Productos)

- Gestión completa de productos
- Tipos: UNIT, WEIGHT, LENGTH, AREA, VOLUME, KIT
- Campos: sku, barcode, prices (cost, retail, wholesale), stock
- Relaciones: category, brand, location, entity

### **4. Category** (Categorías)

- Categorías jerárquicas (parent-child)
- Relación con products

### **5. Brand** (Marcas)

- Marcas de productos
- Relación con products

### **6. Location** (Ubicaciones)

- Ubicaciones físicas en almacén
- Campos: warehouse, aisle, shelf, level

### **7. Supplier** (Proveedores)

- Gestión de proveedores
- Relaciones: purchases, products

### **8. Customer** (Clientes)

- Tipos: INDIVIDUAL, BUSINESS, CONTRACTOR
- Campos: creditLimit, paymentTerms, priceList
- Relaciones: sales, accountsReceivable

### **9. Sale** (Ventas)

- Tipos de factura: FACTURA_A, FACTURA_B, FACTURA_C, etc.
- Métodos de pago: CASH, CARD, TRANSFER, CREDIT, CHECK
- Relaciones: items, customer, user, payments

### **10. SaleItem** (Items de Venta)

- Detalles de productos en ventas

### **11. Purchase** (Compras)

- Gestión de órdenes de compra
- Estados: PENDING, COMPLETED, etc.

### **12. PurchaseItem** (Items de Compra)

- Detalles de productos en compras

### **13. StockMovement** (Movimientos de Stock)

- Tipos: PURCHASE, SALE, ADJUSTMENT, TRANSFER, RETURN, DAMAGED
- Auditoría de movimientos de inventario

### **14. Membership** (Membresías)

- Estados: ACTIVE, EXPIRED, SUSPENDED, PENDING, CANCELLED
- Relación con user y membershipPlan

### **15. MembershipPlan** (Planes de Membresía)

- Tipos: BASIC, PREMIUM, ENTERPRISE, CUSTOM
- Períodos: MONTHLY, QUARTERLY, YEARLY, LIFETIME
- Límites: maxUsers, maxProducts, maxMonthlySales
- Features: advancedReports, prioritySupport, apiAccess, multiStore

### **16. AccountReceivable** (Cuentas por Cobrar)

- Gestión de créditos a clientes

### **17. AccountPayable** (Cuentas por Pagar)

- Gestión de deudas a proveedores

### **Adicionales:**

- **Payment** - Pagos de ventas
- **SupplierProduct** - Relación supplier-product
- **KitItem** - Componentes de kits de productos
- **Promotion** / **PromotionItem** - Sistema de promociones
- **SystemConfig** - Configuración del sistema

---

## 🔐 Sistema de Autenticación y Autorización

### **Estrategia de Autenticación**

- **JWT (JSON Web Tokens)** para autenticación stateless
- **Refresh Tokens** - Renovación automática de sesiones
- **Passport.js** con estrategias local y JWT
- **bcrypt** para hash de contraseñas

### **Roles y Permisos (RBAC)**

#### 🔴 **Admin (Administrador)**

- Acceso total al sistema
- Gestión de todas las entidades
- Creación de usuarios de cualquier rol
- Configuración global
- Acceso a reportes globales

#### 🟡 **Manager (Gerente)**

- Gestión de su entidad específica
- Creación de usuarios Employee para su entidad
- Acceso a reportes de su entidad
- Configuración de su entidad
- Gestión completa de inventario y ventas

#### 🟢 **Employee (Empleado)**

- Operaciones diarias
- Gestión de inventario (consulta y movimientos básicos)
- Registro de ventas
- Gestión de clientes
- Consulta de reportes básicos

### **Matriz de Permisos**

| Funcionalidad                 | Admin | Manager | Employee |
| ----------------------------- | :---: | :-----: | :------: |
| Gestionar todas las entidades |  ✅   |   ❌    |    ❌    |
| Gestionar su entidad          |  ✅   |   ✅    |    ❌    |
| Crear usuarios Admin          |  ✅   |   ❌    |    ❌    |
| Crear usuarios Manager        |  ✅   |   ❌    |    ❌    |
| Crear usuarios Employee       |  ✅   |   ✅    |    ❌    |
| Ver reportes globales         |  ✅   |   ❌    |    ❌    |
| Ver reportes de entidad       |  ✅   |   ✅    |    ✅    |
| Gestionar inventario          |  ✅   |   ✅    |    ✅    |
| Registrar ventas              |  ✅   |   ✅    |    ✅    |
| Gestionar clientes            |  ✅   |   ✅    |    ✅    |

---

## 🔒 Seguridad Implementada

### **Seguridad Backend**

1. **Helmet** - Headers de seguridad HTTP
   - Content Security Policy (CSP)
   - X-Frame-Options
   - HSTS (HTTP Strict Transport Security)
   - XSS Protection
   - DNS Prefetch Control

2. **CORS** - Configuración estricta de orígenes permitidos

3. **Rate Limiting** - Protección contra ataques de fuerza bruta

4. **Validación de Inputs** - Class-validator en todos los DTOs

5. **SQL Injection Protection** - Prisma ORM previene inyecciones

6. **Compresión** - Optimización de respuestas HTTP

7. **Security Logger** - Registro de eventos de seguridad

8. **Sanitización de Datos** - Limpieza de inputs

### **Seguridad Frontend**

1. **Protección de Rutas** - Guards para rutas protegidas
2. **Context API** - Gestión segura de estado de autenticación
3. **Token Storage** - Manejo seguro de JWT
4. **HTTPS** - Obligatorio en producción

---

## 🚀 Características Funcionales

### **1. Gestión de Inventario**

- ✅ CRUD completo de productos
- ✅ Control de stock en tiempo real
- ✅ Alertas de stock bajo
- ✅ Movimientos de inventario (compras, ventas, ajustes)
- ✅ Categorías jerárquicas
- ✅ Marcas
- ✅ Múltiples ubicaciones de almacén
- ✅ Productos tipo KIT (conjuntos)
- ✅ Múltiples precios (costo, retail, mayorista)

### **2. Punto de Venta (POS)**

- ✅ Interface optimizada para ventas rápidas
- ✅ Búsqueda de productos por código/nombre
- ✅ Gestión de clientes
- ✅ Múltiples métodos de pago
- ✅ Cálculo automático de impuestos
- ✅ Descuentos
- ✅ Tipos de factura (A, B, C, etc.)
- ✅ Impresión de comprobantes

### **3. Gestión de Clientes**

- ✅ CRUD completo
- ✅ Tipos: Individual, Business, Contractor
- ✅ Límite de crédito
- ✅ Términos de pago
- ✅ Lista de precios personalizada
- ✅ Blacklist
- ✅ Historial de compras

### **4. Gestión de Proveedores**

- ✅ CRUD completo
- ✅ Productos por proveedor
- ✅ Precios de proveedor
- ✅ Tiempos de entrega
- ✅ Órdenes de compra
- ✅ Cuentas por pagar

### **5. Reportes y Análisis**

- ✅ Dashboard ejecutivo con KPIs
- ✅ Reportes de ventas por período
- ✅ Reportes de inventario
- ✅ Análisis financiero
- ✅ Productos más vendidos
- ✅ Clientes top
- ✅ Análisis de rentabilidad

### **6. Sistema de Membresías**

- ✅ Planes: BASIC, PREMIUM, ENTERPRISE, CUSTOM
- ✅ Períodos: Mensual, Trimestral, Anual, Lifetime
- ✅ Límites configurables:
  - Máximo de usuarios
  - Máximo de productos
  - Máximo de ventas mensuales
- ✅ Features por plan:
  - Reportes avanzados
  - Soporte prioritario
  - Acceso API
  - Multi-tienda
- ✅ Gestión de suscripciones
- ✅ Auto-renovación

### **7. Multi-Tenancy**

- ✅ Completa separación de datos por entidad
- ✅ Cada entidad tiene sus propios:
  - Usuarios
  - Productos
  - Clientes
  - Ventas
  - Configuraciones
- ✅ Administración centralizada

---

## 📡 API Endpoints Principales

### **Autenticación** (`/api/auth`)

```
POST /login          # Iniciar sesión
POST /logout         # Cerrar sesión
GET  /profile        # Obtener perfil
PUT  /profile        # Actualizar perfil
```

### **Usuarios** (`/api/users`)

```
GET    /             # Listar usuarios (paginado)
POST   /             # Crear usuario
GET    /:id          # Obtener por ID
PUT    /:id          # Actualizar
DELETE /:id          # Eliminar
POST   /:id/reset-password
```

### **Entidades** (`/api/entities`)

```
GET    /             # Listar entidades
POST   /             # Crear entidad
GET    /:id          # Obtener por ID
PUT    /:id          # Actualizar
DELETE /:id          # Eliminar
```

### **Productos** (`/api/products`)

```
GET    /             # Listar (con filtros)
POST   /             # Crear
GET    /:id          # Obtener por ID
PUT    /:id          # Actualizar
DELETE /:id          # Eliminar
```

### **Inventario** (`/api/inventory`)

```
GET    /             # Estado del inventario
POST   /movement     # Registrar movimiento
GET    /alerts       # Alertas de stock bajo
```

### **Ventas** (`/api/sales`)

```
GET    /             # Listar ventas
POST   /             # Crear venta
GET    /:id          # Obtener por ID
PUT    /:id          # Actualizar
```

### **Clientes** (`/api/customers`)

```
GET    /             # Listar
POST   /             # Crear
GET    /:id          # Obtener
PUT    /:id          # Actualizar
DELETE /:id          # Eliminar
```

### **Proveedores** (`/api/suppliers`)

```
GET    /             # Listar
POST   /             # Crear
GET    /:id          # Obtener
PUT    /:id          # Actualizar
DELETE /:id          # Eliminar
```

### **Membresías** (`/api/memberships`)

```
GET    /plans        # Listar planes
GET    /status       # Estado de membresía
POST   /subscribe    # Suscribirse
PUT    /cancel       # Cancelar
```

---

## 🐳 Docker y Deployment

### **Docker**

- `Dockerfile` - Configuración de contenedor
- `docker-compose.yml` - Orquestación de servicios
  - Backend (NestJS)
  - PostgreSQL
  - pgAdmin (opcional)

### **Deployment**

- **Vercel** - Configuración incluida (`vercel.json`)
- **Scripts de deployment** en `DEPLOY.md`
- **Variables de entorno** configurables

---

## 📝 Archivos de Configuración Importantes

### **Backend**

```
server/
├── .env                    # Variables de entorno
├── .env.example            # Ejemplo de variables
├── .env.production.example # Variables de producción
├── package.json            # Dependencias y scripts
├── tsconfig.json           # Configuración TypeScript
├── docker-compose.yml      # Docker
├── Dockerfile              # Docker image
└── prisma/schema.prisma    # Esquema de BD
```

### **Frontend**

```
client/
├── .env                  # Variables de entorno
├── .env.example          # Ejemplo de variables
├── package.json          # Dependencias y scripts
├── tsconfig.json         # Configuración TypeScript
├── vite.config.ts        # Configuración Vite
└── vercel.json           # Configuración Vercel
```

---

## 🧪 Testing

### **Backend Testing**

- **Jest** - Framework de testing
- Tests unitarios (`*.spec.ts`)
- Tests de integración (`*.integration-spec.ts`)
- Tests E2E (`*.e2e-spec.ts`)

**Comandos:**

```bash
npm run test              # Tests unitarios
npm run test:watch        # Watch mode
npm run test:cov          # Con coverage
npm run test:e2e          # End-to-end
npm run test:integration  # Integración
```

---

## 📈 Roadmap

### **V1.1 (Próxima versión)**

- [ ] Módulo de facturación electrónica
- [ ] Integración con sistemas de pago
- [ ] App móvil para vendedores
- [ ] Reportes avanzados con gráficos

### **V1.2 (Futuro)**

- [ ] Integración con proveedores (EDI)
- [ ] Sistema de CRM integrado
- [ ] Análisis predictivo de inventario
- [ ] API pública para integraciones

### **V2.0 (Visión a largo plazo)**

- [ ] Microservicios
- [ ] Arquitectura multi-región
- [ ] Machine Learning para recomendaciones
- [ ] Sistema de warehouse management

---

## 🔑 Puntos Clave del Sistema

### **✅ Fortalezas**

1. **Arquitectura Moderna**
   - Separación completa frontend/backend
   - TypeScript en todo el stack
   - ORM moderno con Prisma
   - Fastify para alto rendimiento

2. **Multi-Tenancy Robusto**
   - Aislamiento completo de datos
   - Gestión centralizada
   - Escalabilidad

3. **Seguridad Completa**
   - Múltiples capas de seguridad
   - JWT + RBAC
   - Validación exhaustiva
   - Logging de seguridad

4. **Sistema de Membresías**
   - Modelo SaaS completo
   - Planes configurables
   - Límites por plan
   - Auto-renovación

5. **Funcionalidad Completa**
   - POS funcional
   - Gestión de inventario
   - Reportes
   - Multi-módulo

### **🎯 Casos de Uso Principales**

1. **Ferretería Individual**
   - Plan BASIC
   - 1 entidad
   - Gestión de inventario y ventas

2. **Cadena de Ferreterías**
   - Plan PREMIUM/ENTERPRISE
   - Múltiples ubicaciones
   - Reportes consolidados
   - Multi-usuario

3. **SaaS para Ferreterías**
   - Múltiples entidades independientes
   - Administración centralizada
   - Gestión de membresías
   - Soporte multi-tenant

---

## 🚀 Comandos de Desarrollo

### **Backend**

```bash
cd server
npm install                    # Instalar dependencias
npx prisma generate           # Generar cliente Prisma
npx prisma migrate dev        # Ejecutar migraciones
npm run seed                  # Poblar BD con datos iniciales
npm run start:dev             # Servidor en desarrollo
npx prisma studio             # Ver BD visualmente
```

### **Frontend**

```bash
cd client
npm install                   # Instalar dependencias
npm run dev                   # Servidor en desarrollo
npm run build                 # Build para producción
```

### **URLs de Desarrollo**

- Frontend: http://localhost:5173
- Backend API: http://localhost:3000
- API Docs (Swagger): http://localhost:3000/api
- Prisma Studio: http://localhost:5555

---

## 📊 Métricas del Proyecto

### **Tamaño del Código**

- **Backend:** ~89 archivos en src/
- **Frontend:** ~80 archivos en src/
- **Total de modelos de BD:** 17
- **Total de módulos backend:** 15
- **Total de páginas frontend:** 16
- **Total de componentes:** 42+

### **Complejidad**

- **Líneas en schema.prisma:** 543
- **Líneas en README.md:** 664
- **Migraciones de BD:** 8
- **Enums definidos:** 8

---

## 💡 Conclusión

El **Sistema de Ferretería** es una solución empresarial completa y moderna que implementa las mejores prácticas de desarrollo:

- ✅ **Arquitectura escalable** con separación de concerns
- ✅ **Seguridad robusta** en múltiples capas
- ✅ **Multi-tenancy** completo para SaaS
- ✅ **Sistema de membresías** para monetización
- ✅ **Stack tecnológico moderno** (React 19, NestJS 10, PostgreSQL)
- ✅ **Type-safe** con TypeScript en todo el stack
- ✅ **Bien documentado** con README extenso y Swagger
- ✅ **Listo para producción** con Docker y deployment config

El proyecto está bien estructurado, con código limpio, modular y mantenible, diseñado para crecer y adaptarse a las necesidades cambiantes del negocio.

---

**Generado el:** 2026-01-24  
**Versión del Sistema:** 1.0.0  
**Autor:** Sistema de Ferretería Team
