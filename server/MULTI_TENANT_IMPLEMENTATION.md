# Sistema Multi-Tenant - Documentación Técnica

## Resumen

Se ha implementado un sistema multi-tenant completo en el backend que permite el aislamiento de datos entre diferentes entidades (ferreterías). Esta implementación garantiza que cada ferretería solo pueda acceder a sus propios datos.

## Componentes Implementados

### 1. Filtrado Automático en Servicios

**Archivos modificados:**
- `src/modules/suppliers/suppliers.service.ts`
- `src/modules/customers/customers.service.ts`
- `src/modules/products/products.service.ts`

**Funcionalidad:**
- Todos los métodos CRUD ahora aceptan un parámetro `entityId`
- Filtrado automático por entidad en todas las consultas
- Validación de pertenencia de entidad en operaciones de lectura/escritura

**Ejemplo de uso:**
```typescript
// Antes
const suppliers = await suppliersService.findAll(1, 10);

// Después
const suppliers = await suppliersService.findAll(1, 10, undefined, entityId);
```

### 2. Controladores Actualizados

**Archivos modificados:**
- `src/modules/suppliers/suppliers.controller.ts`
- `src/modules/customers/customers.controller.ts`
- `src/modules/products/products.controller.ts`

**Funcionalidad:**
- Uso del decorator `@CurrentUser()` para obtener información del usuario
- Extracción automática del `entityId` del usuario autenticado
- Paso del `entityId` a todos los métodos del servicio

### 3. Decorator CurrentUser

**Archivo creado:**
- `src/common/decorators/current-user.decorator.ts`

**Funcionalidad:**
- Extrae la información del usuario del contexto de ejecución
- Permite acceso directo al usuario autenticado en los controladores

### 4. Interceptor de Tenant

**Archivo creado:**
- `src/common/interceptors/tenant.interceptor.ts`

**Funcionalidad:**
- Intercepta automáticamente las peticiones HTTP
- Añade contexto de tenant basado en el usuario autenticado
- Middleware para procesamiento automático de multi-tenancy

### 5. Servicio Base para Multi-Tenancy

**Archivo creado:**
- `src/common/base-tenant.service.ts`

**Funcionalidad:**
- Clase base reutilizable para servicios multi-tenant
- Métodos utilitarios para filtrado por entidad
- Patrones comunes para consultas con paginación y búsqueda
- Reducción de código duplicado

**Métodos disponibles:**
- `createTenantWhere(entityId, additionalWhere)`: Crea condiciones WHERE con filtro de entidad
- `findManyWithPagination()`: Consulta paginada con filtro de entidad
- `createSearchWhere()`: Condiciones de búsqueda con soporte multi-tenant

### 6. Componente Frontend para Selección de Entidad

**Archivo creado:**
- `client/src/components/EntitySelector.tsx`

**Funcionalidad:**
- Componente React para usuarios administradores
- Permite cambiar entre diferentes entidades
- Interfaz de usuario para gestión multi-tenant
- Solo visible para usuarios con rol de administrador

## Pruebas de Integración

### Tests Implementados

**Archivo creado:**
- `test/integration/multi-tenant.spec.ts`

**Cobertura de pruebas:**
- Aislamiento de datos de proveedores entre entidades
- Aislamiento de datos de clientes entre entidades
- Aislamiento de datos de productos entre entidades
- Verificación de que una entidad no puede acceder a datos de otra

**Archivo creado:**
- `test/integration/tenant-interceptor.spec.ts`

**Cobertura de pruebas:**
- Interceptor de tenant en endpoints reales
- Autenticación requerida para todos los endpoints
- Prevención de acceso a datos de otras entidades a través de la API

### Configuración de Tests

**Archivos creados:**
- `jest.integration.config.js`: Configuración específica para tests de integración
- `test/setup.ts`: Configuración inicial para tests
- Scripts añadidos al `package.json` para ejecutar tests de integración

## Flujo de Datos Multi-Tenant

### 1. Autenticación
- Usuario se autentica con JWT
- Token contiene información de `entityId`

### 2. Procesamiento de Peticiones
- Interceptor extrae `entityId` del token
- Decorator `@CurrentUser()` proporciona acceso al usuario en controladores
- Controladores pasan `entityId` a servicios

### 3. Filtrado de Datos
- Servicios filtran automáticamente por `entityId`
- Base de datos retorna solo datos de la entidad correspondiente

### 4. Respuesta
- Solo datos de la entidad del usuario son retornados
- Aislamiento completo garantizado

## Beneficios del Sistema Implementado

### 1. Seguridad
- **Aislamiento total de datos**: Cada entidad solo puede acceder a sus propios datos
- **Prevención de data leaks**: Imposible acceder accidentalmente a datos de otras entidades
- **Validación automática**: Verificación de pertenencia en todas las operaciones

### 2. Escalabilidad
- **Patrón reutilizable**: BaseTenantService puede ser usado por todos los módulos
- **Mantenimiento simplificado**: Lógica centralizada de multi-tenancy
- **Fácil expansión**: Nuevos módulos automáticamente heredan capacidades multi-tenant

### 3. Desarrollo
- **Código limpio**: Separación clara de responsabilidades
- **Pruebas comprehensivas**: Tests de integración garantizan funcionalidad
- **Documentación completa**: Facilitates future development and maintenance

## Uso para Desarrolladores

### Implementar Multi-Tenancy en un Nuevo Módulo

1. **Actualizar el servicio:**
```typescript
// Importar BaseTenantService
import { BaseTenantService } from '../../common/base-tenant.service';

// Extender la clase base
export class NewModuleService extends BaseTenantService {
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  // Añadir parámetro entityId a métodos
  async findAll(page: number, limit: number, search?: string, entityId?: string) {
    const where = this.createTenantWhere(entityId, {
      // condiciones adicionales
    });
    
    return this.findManyWithPagination('newModel', where, page, limit);
  }
}
```

2. **Actualizar el controlador:**
```typescript
@Controller('new-module')
export class NewModuleController {
  @Get()
  async findAll(
    @CurrentUser() user: any,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.newModuleService.findAll(page, limit, undefined, user.entityId);
  }
}
```

3. **Añadir tests de integración:**
```typescript
describe('NewModule Multi-Tenant', () => {
  it('should isolate data between entities', async () => {
    // Crear datos para entidad 1
    // Crear datos para entidad 2
    // Verificar aislamiento
  });
});
```

## Scripts de Ejecución

```bash
# Ejecutar tests de integración
npm run test:integration

# Ejecutar tests de integración en modo watch
npm run test:integration:watch

# Ejecutar todos los tests
npm test
```

## Próximos Pasos Recomendados

1. **Integrar BaseTenantService** en los servicios restantes (suppliers, customers, products)
2. **Implementar middleware adicional** para logging de actividades multi-tenant
3. **Añadir métricas** para monitoreo de uso por entidad
4. **Crear dashboard** de administración multi-tenant
5. **Implementar backup y restore** por entidad individual

## Consideraciones de Seguridad

- **Validación de JWT**: Siempre verificar que el token contiene `entityId` válido
- **Pruebas regulares**: Ejecutar tests de integración multi-tenant frecuentemente
- **Auditoría**: Implementar logging de acceso a datos por entidad
- **Backup segregado**: Considerar estrategias de backup por entidad

Este sistema proporciona una base sólida y segura para operaciones multi-tenant, garantizando el aislamiento completo de datos entre diferentes ferreterías mientras mantiene un código limpio y mantenible.
