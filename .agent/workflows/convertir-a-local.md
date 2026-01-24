---
description: Convertir de modelo SaaS a sistema local on-premise
---

# Plan de Conversión: SaaS → Sistema Local

## 🎯 Objetivo

Convertir el sistema de un modelo SaaS multi-tenant con suscripciones a un sistema local on-premise para una sola empresa/ferretería con posibles múltiples sucursales.

## 📋 Cambios Necesarios

### 1. Base de Datos (Prisma Schema)

- [ ] Eliminar modelo `Membership`
- [ ] Eliminar modelo `MembershipPlan`
- [ ] Eliminar enum `MembershipStatus`
- [ ] Eliminar enum `MembershipPlanType`
- [ ] Eliminar enum `BillingPeriod`
- [ ] Remover relación `memberships` en modelo `User`
- [ ] Simplificar modelo `Entity` (ahora será la empresa principal)
- [ ] Crear migración para estos cambios

### 2. Backend - Eliminar Módulo Memberships

- [ ] Eliminar directorio `server/src/modules/memberships/`
- [ ] Remover import de `MembershipsModule` en `app.module.ts`
- [ ] Remover `MembershipAdminService` de providers
- [ ] Remover `MaintenanceController` de controllers
- [ ] Eliminar guards relacionados con membresías (si existen)
- [ ] Eliminar decorators relacionados con límites de membresías

### 3. Backend - Simplificar Multi-Tenancy

- [ ] Mantener modelo Entity pero simplificado
- [ ] Remover lógica de verificación de límites de membresía
- [ ] Eliminar checks de:
  - Límite de usuarios
  - Límite de productos
  - Límite de ventas mensuales
  - Features de planes

### 4. Frontend - Eliminar Componentes de Membresías

- [ ] Eliminar `client/src/pages/MembershipUpgrade.tsx`
- [ ] Eliminar `client/src/pages/MembershipsPage.tsx`
- [ ] Eliminar `client/src/components/MembershipManagement.tsx`
- [ ] Eliminar `client/src/components/MembershipPromotion.tsx`
- [ ] Eliminar `client/src/components/LimitsWidget.tsx`
- [ ] Eliminar `client/src/components/LimitReachedModal.tsx`
- [ ] Eliminar `client/src/components/PricingPlans.tsx`

### 5. Frontend - Remover Rutas

- [ ] Eliminar ruta `/membership/upgrade` de `App.tsx`
- [ ] Eliminar ruta `/admin/memberships` de `App.tsx`
- [ ] Remover navegación/links a páginas de membresías

### 6. Frontend - Simplificar Lógica

- [ ] Remover hooks relacionados con membresías:
  - `useMembershipStatus.ts` (si existe)
  - Cualquier verificación de límites
- [ ] Simplificar creación de usuarios (sin verificar límites)
- [ ] Simplificar creación de productos (sin límites)

### 7. Actualizar Documentación

- [ ] Actualizar `README.md`
- [ ] Actualizar `ANALISIS_PROYECTO.md`
- [ ] Actualizar `RESUMEN_EJECUTIVO.md`
- [ ] Crear `CAMBIOS_MODELO_LOCAL.md`

### 8. Configuración

- [ ] Actualizar variables de entorno
- [ ] Simplificar configuración de Entity
- [ ] Actualizar seed.ts para crear una sola entidad por defecto

## 🔄 Nuevo Enfoque

### Antes (SaaS)

```
Múltiples Entidades (Empresas)
├── Cada una con su membresía
├── Límites por plan
├── Facturación recurrente
└── Multi-tenant estricto
```

### Después (Local)

```
Una Empresa Principal
├── Sin membresías ni límites
├── Posibles múltiples sucursales (Entities como sucursales)
├── Instalación on-premise
└── Single/Multi-tenant simplificado
```

## 📝 Opciones de Implementación

### Opción 1: Single-Tenant Puro

- Una sola entidad
- Remover completamente multi-tenancy
- Más simple pero menos flexible

### Opción 2: Multi-Sucursal (Recomendado)

- Mantener Entity como "Sucursal"
- Una empresa puede tener múltiples sucursales
- Cada sucursal con su inventario y ventas
- Reportes consolidados

### Opción 3: Híbrido

- Mantener estructura multi-tenant
- Remover solo membresías y límites
- Permitir crecer a futuro si es necesario

## ⚠️ Consideraciones

1. **Datos Existentes**: Si hay datos en producción, necesitamos migración de datos
2. **Reportes**: Adaptar reportes para modelo local
3. **Usuarios**: Definir si habrá límite de usuarios o ilimitado
4. **Backup**: Estrategia de backup local (no cloud)
5. **Licenciamiento**: Definir modelo de licencia (perpetua, anual, etc.)

## 🚀 Orden de Ejecución Recomendado

1. Crear backup de la base de datos actual
2. Crear rama de git para los cambios
3. Backend: Actualizar schema.prisma
4. Backend: Ejecutar migración
5. Backend: Eliminar módulo memberships
6. Backend: Limpiar app.module.ts
7. Frontend: Eliminar componentes de membresías
8. Frontend: Actualizar App.tsx (rutas)
9. Frontend: Limpiar hooks y utilidades
10. Actualizar seed.ts
11. Testing completo
12. Actualizar documentación

## 🎯 Resultado Esperado

Un sistema local on-premise para ferreterías que:

- ✅ No requiere suscripción
- ✅ Sin límites de usuarios, productos o ventas
- ✅ Puede manejar múltiples sucursales (opcional)
- ✅ Instalación local en el servidor del cliente
- ✅ Mismo nivel de funcionalidad (POS, Inventario, Reportes)
- ✅ Más simple de administrar
