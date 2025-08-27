# Sistema Backend para Ferretería

Un sistema backend completo para gestión de ferretería desarrollado con **NestJS**, **Fastify**, **Prisma** y **PostgreSQL**.

## 🚀 Características Principales

### 📦 Gestión de Inventario
- ✅ Control de stock con cantidades disponibles, mínimos y máximos
- ✅ Productos organizados por categorías (Herramientas, Construcción, Fontanería, etc.)
- ✅ Códigos de barras y referencias del fabricante
- ✅ Ubicaciones en almacén y tienda
- ✅ Alertas automáticas de stock mínimo

### 💰 Gestión de Ventas
- ✅ Punto de venta (POS) para transacciones rápidas
- ✅ Facturación con diferentes tipos de comprobantes
- ✅ Múltiples precios: mayorista, minorista, promociones
- ✅ Sistema de descuentos y ofertas especiales
- ✅ Múltiples métodos de pago: efectivo, tarjeta, transferencia, crédito

### 👥 Gestión de Clientes
- ✅ Base de datos completa con historial de compras
- ✅ Cuentas corrientes para ventas a crédito
- ✅ Diferentes tipos: particular, empresas, contratistas
- ✅ Programas de fidelización

### 🏭 Gestión de Proveedores
- ✅ Registro completo de proveedores y sus productos
- ✅ Órdenes de compra automatizadas
- ✅ Control de recepciones de mercadería
- ✅ Gestión de cuentas por pagar

### 📊 Reportes y Análisis
- ✅ Ventas por período, producto, vendedor
- ✅ Rotación de inventario
- ✅ Productos más y menos vendidos
- ✅ Análisis de rentabilidad
- ✅ Estados financieros básicos

### 🔧 Funcionalidades Específicas para Ferretería
- ✅ Manejo de productos por peso (clavos, tornillos a granel)
- ✅ Productos con medidas (cables por metro, tubos por longitud)
- ✅ Kits o combos de productos relacionados

## 🛠️ Stack Tecnológico

- **Framework**: NestJS 10.x
- **Servidor HTTP**: Fastify
- **ORM**: Prisma 5.x
- **Base de Datos**: PostgreSQL
- **Autenticación**: JWT + Passport
- **Documentación**: Swagger/OpenAPI
- **Validación**: Class Validator + Class Transformer
- **Testing**: Jest

## 📋 Requisitos Previos

- Node.js 18.x o superior
- npm o yarn
- PostgreSQL 12.x o superior

## 🚀 Instalación y Configuración

### 1. Clonar el repositorio
```bash
git clone <url-del-repositorio>
cd Backend-ferreteria
```

### 2. Instalar dependencias
```bash
npm install
```

### 3. Configurar variables de entorno
```bash
cp .env.example .env
```

Editar el archivo `.env` con tus configuraciones:
```env
DATABASE_URL="postgresql://username:password@localhost:5432/ferreteria_db"
JWT_SECRET="tu_jwt_secret_aqui"
JWT_EXPIRES_IN="7d"
PORT=3000
```

### 4. Configurar la base de datos
```bash
# Generar el cliente de Prisma
npm run prisma:generate

# Ejecutar migraciones
npm run prisma:migrate

# Poblar con datos iniciales
npm run db:seed
```

### 5. Ejecutar la aplicación
```bash
# Desarrollo
npm run start:dev

# Producción
npm run build
npm run start:prod
```

## 📚 Documentación de la API

Una vez que la aplicación esté ejecutándose, puedes acceder a la documentación interactiva de la API en:

```
http://localhost:8080/api
```

## 🔐 Autenticación

El sistema utiliza JWT para la autenticación. Para acceder a los endpoints protegidos:

1. **Iniciar sesión** en `/auth/login` con las credenciales:
   - Email: `admin@ferreteria.com`
   - Password: `admin123`

2. **Usar el token** recibido en el header `Authorization: Bearer <token>`

## 📁 Estructura del Proyecto

```
src/
├── common/              # Módulos compartidos
│   └── prisma/         # Configuración de Prisma
├── modules/            # Módulos de la aplicación
│   ├── auth/          # Autenticación y autorización
│   ├── users/         # Gestión de usuarios
│   ├── products/      # Gestión de productos
│   ├── categories/    # Categorías de productos
│   ├── brands/        # Marcas
│   ├── suppliers/     # Proveedores
│   ├── customers/     # Clientes
│   ├── sales/         # Ventas y POS
│   ├── purchases/     # Compras
│   ├── inventory/     # Gestión de inventario
│   ├── reports/       # Reportes y analytics
│   └── promotions/    # Promociones y ofertas
├── app.module.ts      # Módulo principal
└── main.ts           # Punto de entrada
```

## 🗄️ Modelo de Base de Datos

El sistema cuenta con las siguientes entidades principales:

- **Users** - Usuarios del sistema
- **Categories** - Categorías de productos
- **Brands** - Marcas
- **Suppliers** - Proveedores
- **Products** - Productos
- **Customers** - Clientes
- **Sales** / **SaleItems** - Ventas y detalles
- **Purchases** / **PurchaseItems** - Compras y detalles
- **StockMovements** - Movimientos de stock
- **Promotions** - Promociones y ofertas

## 🧪 Testing

```bash
# Tests unitarios
npm run test

# Tests con coverage
npm run test:cov

# Tests e2e
npm run test:e2e
```

## 📦 Scripts Disponibles

```bash
npm run build          # Compilar el proyecto
npm run start          # Ejecutar en producción
npm run start:dev      # Ejecutar en desarrollo
npm run start:debug    # Ejecutar en modo debug
npm run lint           # Ejecutar linter
npm run format         # Formatear código
npm run prisma:generate # Generar cliente Prisma
npm run prisma:migrate  # Ejecutar migraciones
npm run prisma:studio   # Abrir Prisma Studio
npm run db:seed        # Poblar base de datos
```

## 🤝 Contribución

1. Fork el proyecto
2. Crea tu feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push al branch (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para más detalles.

## 🆘 Soporte

Para soporte o consultas, contacta a:
- Email: soporte@ferreteria.com
- Documentación: http://localhost:3000/api

---

**Desarrollado con ❤️ para ferreterías modernas**
