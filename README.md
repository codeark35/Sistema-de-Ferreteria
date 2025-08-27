# 🔧 Sistema de Ferretería

Un sistema completo de gestión para ferreterías desarrollado con tecnologías modernas, diseñado para manejar inventario, ventas, clientes, proveedores y administración multi-entidad.

## 📋 Tabla de Contenidos

- [🚀 Características](#-características)
- [🏗️ Arquitectura](#️-arquitectura)
- [🛠️ Tecnologías](#️-tecnologías)
- [📂 Estructura del Proyecto](#-estructura-del-proyecto)
- [⚡ Instalación y Configuración](#-instalación-y-configuración)
- [🔧 Desarrollo](#-desarrollo)
- [🚀 Producción](#-producción)
- [📖 API Documentación](#-api-documentación)
- [👥 Roles y Permisos](#-roles-y-permisos)
- [🔒 Seguridad](#-seguridad)
- [🧪 Testing](#-testing)
- [📝 Contribución](#-contribución)
- [📄 Licencia](#-licencia)

## 🚀 Características

### 💼 Gestión Empresarial Multi-Entidad
- **Sistema Multi-Tenant**: Soporte para múltiples entidades/empresas
- **Gestión de Usuarios**: Roles diferenciados (Admin, Manager, Employee)
- **Configuración de Perfiles**: Edición de información personal y empresarial
- **Asignación Automática**: Los managers asignan automáticamente su entidad a usuarios creados

### 📦 Gestión de Inventario
- **Control de Stock**: Seguimiento en tiempo real de inventario
- **Gestión de Productos**: Catálogo completo con categorías y marcas
- **Control de Ubicaciones**: Gestión de almacenes y ubicaciones físicas
- **Alertas de Stock**: Notificaciones de stock bajo

### 💰 Punto de Venta
- **Ventas Rápidas**: Interface optimizada para ventas
- **Gestión de Clientes**: Base de datos completa de clientes
- **Facturación**: Sistema de facturación integrado
- **Promociones**: Gestión de descuentos y promociones

### 📊 Reportes y Análisis
- **Reportes de Ventas**: Análisis detallado de ventas por período
- **Reportes de Inventario**: Estado del inventario y movimientos
- **Análisis Financiero**: Reportes de rentabilidad y márgenes
- **Dashboard Ejecutivo**: Métricas clave en tiempo real

### 🔐 Seguridad y Administración
- **Autenticación JWT**: Sistema seguro de autenticación
- **Control de Acceso**: Permisos granulares por rol
- **Auditoría**: Registro de todas las operaciones del sistema
- **Backup Automático**: Respaldos programados de la base de datos

## 🏗️ Arquitectura

El sistema utiliza una arquitectura **cliente-servidor** con separación clara de responsabilidades:

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│                 │    │                 │    │                 │
│   FRONTEND      │◄──►│   BACKEND       │◄──►│   DATABASE      │
│   (React +      │    │   (NestJS +     │    │   (PostgreSQL + │
│    TypeScript)  │    │    Prisma)      │    │    Prisma ORM)  │
│                 │    │                 │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### Frontend (Client)
- **Framework**: React 19 con TypeScript
- **Build Tool**: Vite
- **UI Framework**: React Bootstrap 5
- **Routing**: React Router DOM
- **State Management**: Context API + Hooks
- **HTTP Client**: Axios
- **Notifications**: React Hot Toast

### Backend (Server)
- **Framework**: NestJS con TypeScript
- **Database ORM**: Prisma
- **Authentication**: JWT (JSON Web Tokens)
- **HTTP Server**: Fastify (high performance)
- **Validation**: Class Validator + Class Transformer
- **API Documentation**: Swagger/OpenAPI

### Base de Datos
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Migrations**: Prisma Migrate
- **Seeds**: Datos iniciales automatizados

## 🛠️ Tecnologías

### Frontend Stack
```json
{
  "react": "^19.1.1",
  "typescript": "latest",
  "vite": "^5.0.0",
  "react-bootstrap": "^2.10.10",
  "bootstrap": "^5.3.7",
  "react-router-dom": "^7.8.1",
  "axios": "^1.11.0",
  "lucide-react": "^0.539.0",
  "react-hot-toast": "^2.6.0"
}
```

### Backend Stack
```json
{
  "@nestjs/core": "^10.0.0",
  "@nestjs/common": "^10.0.0",
  "@nestjs/jwt": "^10.2.0",
  "@prisma/client": "latest",
  "prisma": "latest",
  "fastify": "^5.0.0",
  "class-validator": "latest",
  "class-transformer": "latest",
  "bcryptjs": "latest"
}
```

## 📂 Estructura del Proyecto

```
sistema-ferreteria/
├── 📁 client/                          # Frontend React
│   ├── 📁 public/                      # Archivos públicos
│   ├── 📁 src/
│   │   ├── 📁 components/              # Componentes reutilizables
│   │   │   ├── AdminPanel.tsx          # Panel de administración
│   │   │   ├── AuthProvider.tsx        # Proveedor de autenticación
│   │   │   ├── CreateUserForm.tsx      # Formulario de creación de usuarios
│   │   │   ├── EditEntityForm.tsx      # Formulario de edición de entidades
│   │   │   └── Layout.tsx              # Layout principal
│   │   ├── 📁 contexts/                # Contextos de React
│   │   │   └── AuthContext.ts          # Contexto de autenticación
│   │   ├── 📁 pages/                   # Páginas principales
│   │   │   ├── Dashboard.tsx           # Panel principal
│   │   │   ├── Login.tsx               # Página de login
│   │   │   ├── Settings.tsx            # Configuración de perfil
│   │   │   └── Inventory.tsx           # Gestión de inventario
│   │   ├── 📁 services/                # Servicios de API
│   │   │   ├── api.ts                  # Cliente API principal
│   │   │   └── api-admin.ts            # API de administración
│   │   ├── 📁 types/                   # Definiciones TypeScript
│   │   │   └── api.ts                  # Tipos de la API
│   │   └── 📁 styles/                  # Estilos CSS
│   ├── package.json
│   ├── vite.config.ts
│   └── tsconfig.json
├── 📁 server/                          # Backend NestJS
│   ├── 📁 prisma/                      # Configuración de base de datos
│   │   ├── schema.prisma               # Esquema de base de datos
│   │   ├── seed.ts                     # Datos iniciales
│   │   └── 📁 migrations/              # Migraciones de DB
│   ├── 📁 src/
│   │   ├── 📁 common/                  # Módulos comunes
│   │   │   └── 📁 prisma/              # Servicio Prisma
│   │   ├── 📁 modules/                 # Módulos de funcionalidad
│   │   │   ├── 📁 auth/                # Autenticación
│   │   │   ├── 📁 users/               # Gestión de usuarios
│   │   │   ├── 📁 products/            # Gestión de productos
│   │   │   ├── 📁 inventory/           # Control de inventario
│   │   │   ├── 📁 sales/               # Gestión de ventas
│   │   │   ├── 📁 customers/           # Gestión de clientes
│   │   │   ├── 📁 suppliers/           # Gestión de proveedores
│   │   │   └── 📁 reports/             # Reportes y análisis
│   │   ├── app.module.ts               # Módulo principal
│   │   └── main.ts                     # Punto de entrada
│   ├── Dockerfile                      # Configuración Docker
│   ├── docker-compose.yml              # Orquestación Docker
│   ├── package.json
│   └── tsconfig.json
└── README.md                           # Este archivo
```

## ⚡ Instalación y Configuración

### Prerrequisitos

- **Node.js** >= 18.0.0
- **npm** >= 9.0.0
- **PostgreSQL** >= 14.0
- **Git**

### 1. Clonar el Repositorio

```bash
git clone https://github.com/codeark35/Sistema-de-Ferreteria.git
cd Sistema-de-Ferreteria
```

### 2. Configurar Backend

```bash
# Navegar al directorio del servidor
cd server

# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env

# Editar .env con tus configuraciones
nano .env
```

#### Variables de Entorno del Backend (.env)

```env
# Base de datos
DATABASE_URL="postgresql://usuario:password@localhost:5432/ferreteria_db"

# JWT
JWT_SECRET="tu_jwt_secret_super_seguro_aqui"
JWT_EXPIRES_IN="7d"

# Puerto del servidor
PORT=3000

# Configuración de CORS
CORS_ORIGIN="http://localhost:5173"

# Configuración de uploads
MAX_FILE_SIZE=5242880
UPLOAD_DEST="./uploads"
```

### 3. Configurar Base de Datos

```bash
# Generar cliente Prisma
npx prisma generate

# Ejecutar migraciones
npx prisma migrate dev

# Poblar base de datos con datos iniciales
npm run seed
```

### 4. Configurar Frontend

```bash
# Navegar al directorio del cliente
cd ../client

# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env.local

# Editar .env.local con tus configuraciones
nano .env.local
```

#### Variables de Entorno del Frontend (.env.local)

```env
# URL del API Backend
VITE_API_URL=http://localhost:3000/api

# Configuración de desarrollo
VITE_APP_NAME="Sistema de Ferretería"
VITE_APP_VERSION="1.0.0"
```

## 🔧 Desarrollo

### Iniciar Modo Desarrollo

#### Terminal 1 - Backend
```bash
cd server
npm run start:dev
```

#### Terminal 2 - Frontend
```bash
cd client
npm run dev
```

### URLs de Desarrollo

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000
- **Prisma Studio**: http://localhost:5555 (ejecutar `npx prisma studio`)
- **API Docs**: http://localhost:3000/api/docs

### Comandos Útiles

#### Backend
```bash
# Desarrollo con hot-reload
npm run start:dev

# Generar cliente Prisma después de cambios en schema
npx prisma generate

# Crear nueva migración
npx prisma migrate dev --name nombre_migracion

# Ver base de datos visualmente
npx prisma studio

# Ejecutar tests
npm run test
npm run test:e2e

# Linting y formato
npm run lint
npm run format
```

#### Frontend
```bash
# Servidor de desarrollo
npm run dev

# Build para producción
npm run build

# Preview del build
npm run preview

# Linting
npm run lint
```

## 🚀 Producción

### Usando Docker (Recomendado)

```bash
# Construir y ejecutar con Docker Compose
docker-compose up -d --build

# Ver logs
docker-compose logs -f

# Detener servicios
docker-compose down
```

### Deploy Manual

#### Backend
```bash
cd server

# Instalar dependencias de producción
npm ci --only=production

# Generar cliente Prisma
npx prisma generate

# Ejecutar migraciones en producción
npx prisma migrate deploy

# Build del proyecto
npm run build

# Iniciar en producción
npm run start:prod
```

#### Frontend
```bash
cd client

# Instalar dependencias
npm ci

# Build para producción
npm run build

# Los archivos están en dist/ para servir con nginx/apache
```

## 📖 API Documentación

### Autenticación

Todas las rutas protegidas requieren un token JWT en el header:

```
Authorization: Bearer <jwt_token>
```

### Endpoints Principales

#### 🔐 Autenticación
```
POST /api/auth/login          # Iniciar sesión
POST /api/auth/logout         # Cerrar sesión
GET  /api/auth/profile        # Obtener perfil del usuario
PUT  /api/auth/profile        # Actualizar perfil
```

#### 👥 Usuarios
```
GET    /api/users             # Listar usuarios (paginado)
POST   /api/users             # Crear usuario
GET    /api/users/:id         # Obtener usuario por ID
PUT    /api/users/:id         # Actualizar usuario
DELETE /api/users/:id         # Eliminar usuario
POST   /api/users/:id/reset-password  # Resetear contraseña
```

#### 🏢 Entidades
```
GET    /api/entities          # Listar entidades
POST   /api/entities          # Crear entidad
GET    /api/entities/:id      # Obtener entidad por ID
PUT    /api/entities/:id      # Actualizar entidad
DELETE /api/entities/:id      # Eliminar entidad
```

#### 📦 Productos
```
GET    /api/products          # Listar productos (con filtros)
POST   /api/products          # Crear producto
GET    /api/products/:id      # Obtener producto por ID
PUT    /api/products/:id      # Actualizar producto
DELETE /api/products/:id      # Eliminar producto
```

#### 📊 Inventario
```
GET    /api/inventory         # Estado del inventario
POST   /api/inventory/movement # Registrar movimiento
GET    /api/inventory/alerts  # Alertas de stock bajo
```

#### 💰 Ventas
```
GET    /api/sales             # Listar ventas
POST   /api/sales             # Crear venta
GET    /api/sales/:id         # Obtener venta por ID
PUT    /api/sales/:id         # Actualizar venta
```

### Documentación Swagger

Accede a la documentación completa de la API en:
**http://localhost:3000/api/docs**

## 👥 Roles y Permisos

### 🔴 Administrador (Admin)
- **Acceso total al sistema**
- Gestión de todas las entidades
- Creación y gestión de usuarios de cualquier rol
- Acceso a todos los reportes del sistema
- Configuración global del sistema

### 🟡 Manager
- **Gestión de su entidad específica**
- Creación de usuarios Employee para su entidad
- Acceso a reportes de su entidad
- Gestión de inventario y ventas de su entidad
- Configuración de su entidad

### 🟢 Employee (Empleado)
- **Operaciones diarias**
- Gestión de inventario (consulta y movimientos básicos)
- Registro de ventas
- Gestión de clientes
- Consulta de reportes básicos de su entidad

### Matriz de Permisos

| Funcionalidad | Admin | Manager | Employee |
|---------------|-------|---------|----------|
| Gestionar todas las entidades | ✅ | ❌ | ❌ |
| Gestionar su entidad | ✅ | ✅ | ❌ |
| Crear usuarios Admin | ✅ | ❌ | ❌ |
| Crear usuarios Manager | ✅ | ❌ | ❌ |
| Crear usuarios Employee | ✅ | ✅ | ❌ |
| Ver reportes globales | ✅ | ❌ | ❌ |
| Ver reportes de entidad | ✅ | ✅ | ✅ |
| Gestionar inventario | ✅ | ✅ | ✅ |
| Registrar ventas | ✅ | ✅ | ✅ |
| Gestionar clientes | ✅ | ✅ | ✅ |

## 🔒 Seguridad

### Autenticación y Autorización
- **JWT Tokens**: Autenticación segura basada en tokens
- **Refresh Tokens**: Renovación automática de sesiones
- **Role-based Access Control (RBAC)**: Control granular de permisos
- **Password Hashing**: Encriptación bcrypt para contraseñas

### Seguridad de API
- **CORS**: Configuración estricta de origins permitidos
- **Rate Limiting**: Protección contra ataques de fuerza bruta
- **Input Validation**: Validación estricta de todos los inputs
- **SQL Injection Protection**: Prisma ORM previene inyecciones SQL

### Seguridad de Datos
- **Encriptación en Tránsito**: HTTPS obligatorio en producción
- **Sanitización**: Limpieza de datos de entrada
- **Audit Logs**: Registro de todas las operaciones críticas
- **Data Isolation**: Separación estricta por entidad

## 🧪 Testing

### Backend Testing

```bash
# Tests unitarios
npm run test

# Tests de integración
npm run test:integration

# Tests end-to-end
npm run test:e2e

# Coverage de tests
npm run test:cov

# Tests en modo watch
npm run test:watch
```

### Frontend Testing

```bash
# Tests unitarios y de componentes
npm run test

# Tests en modo watch
npm run test:watch

# Coverage
npm run test:coverage
```

### Estructura de Tests

```
server/
├── src/
│   └── **/*.spec.ts          # Tests unitarios
├── test/
│   ├── **/*.e2e-spec.ts      # Tests end-to-end
│   └── **/*.integration-spec.ts # Tests de integración
└── jest.config.js

client/
├── src/
│   └── **/*.test.tsx         # Tests de componentes
└── vitest.config.ts
```

## 📝 Contribución

### Workflow de Desarrollo

1. **Fork** el repositorio
2. **Crear** una rama para tu feature (`git checkout -b feature/nueva-funcionalidad`)
3. **Commit** tus cambios (`git commit -am 'Agregar nueva funcionalidad'`)
4. **Push** a la rama (`git push origin feature/nueva-funcionalidad`)
5. **Crear** un Pull Request

### Estándares de Código

#### TypeScript/JavaScript
- **ESLint**: Linting automático
- **Prettier**: Formato consistente
- **Conventional Commits**: Mensajes de commit estandarizados

#### Estructura de Commits
```
type(scope): description

feat(auth): agregar autenticación JWT
fix(inventory): corregir cálculo de stock
docs(readme): actualizar documentación de API
style(ui): mejorar estilos del dashboard
test(users): agregar tests para CRUD de usuarios
```

### Pull Request Template

```markdown
## Descripción
Breve descripción de los cambios realizados.

## Tipo de cambio
- [ ] Bug fix (cambio que corrige un problema)
- [ ] Nueva funcionalidad (cambio que agrega funcionalidad)
- [ ] Breaking change (cambio que rompe funcionalidad existente)
- [ ] Documentación

## Testing
- [ ] Tests unitarios agregados/actualizados
- [ ] Tests de integración agregados/actualizados
- [ ] Tests manuales realizados

## Checklist
- [ ] Mi código sigue las convenciones del proyecto
- [ ] He realizado una auto-revisión de mi código
- [ ] He comentado mi código donde es necesario
- [ ] He actualizado la documentación correspondiente
- [ ] Mis cambios no generan nuevas advertencias
- [ ] He agregado tests que prueban mis cambios
- [ ] Todos los tests nuevos y existentes pasan
```

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo [LICENSE](LICENSE) para más detalles.

---

## 🤝 Soporte

### Reportar Problemas
Si encuentras un bug o tienes una sugerencia:
1. Revisa los [issues existentes](https://github.com/codeark35/Sistema-de-Ferreteria/issues)
2. Crea un [nuevo issue](https://github.com/codeark35/Sistema-de-Ferreteria/issues/new) con información detallada

### Documentación Adicional
- [Guía de Instalación Detallada](docs/installation.md)
- [Documentación de API](docs/api.md)
- [Guía de Desarrollo](docs/development.md)
- [Deployment Guide](docs/deployment.md)

### Contacto
- **Autor**: Sistema Ferretería Team
- **Email**: [contacto@sistemaferreteria.com](mailto:contacto@sistemaferreteria.com)
- **GitHub**: [@codeark35](https://github.com/codeark35)

---

## 🎯 Roadmap

### V1.1 (Próxima versión)
- [ ] Módulo de facturación electrónica
- [ ] Integración con sistemas de pago
- [ ] App móvil para vendedores
- [ ] Reportes avanzados con gráficos

### V1.2 (Futuro)
- [ ] Integración con proveedores (EDI)
- [ ] Sistema de CRM integrado
- [ ] Análisis predictivo de inventario
- [ ] API pública para integraciones

### V2.0 (Visión a largo plazo)
- [ ] Microservicios
- [ ] Arquitectura multi-región
- [ ] Machine Learning para recomendaciones
- [ ] Sistema de warehouse management

---

**¡Gracias por usar Sistema de Ferretería! 🔧✨**
