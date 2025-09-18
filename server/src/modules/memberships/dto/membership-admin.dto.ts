import { 
  IsString, 
  IsNumber, 
  IsBoolean, 
  IsOptional, 
  IsDateString, 
  IsArray, 
  ValidateNested,
  IsEnum,
  IsDecimal,
  Min,
  Max,
  IsObject
} from 'class-validator';
import { Type, Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum MembershipPlanType {
  BASIC = 'BASIC',
  PREMIUM = 'PREMIUM',
  ENTERPRISE = 'ENTERPRISE',
  CUSTOM = 'CUSTOM'
}

export enum MembershipStatus {
  ACTIVE = 'ACTIVE',
  EXPIRED = 'EXPIRED',
  SUSPENDED = 'SUSPENDED',
  PENDING = 'PENDING',
  CANCELLED = 'CANCELLED'
}

export enum BillingPeriod {
  MONTHLY = 'MONTHLY',
  QUARTERLY = 'QUARTERLY',
  YEARLY = 'YEARLY',
  LIFETIME = 'LIFETIME'
}

// =============== CREAR PLAN DE MEMBRESÍA ===============

export class CreateMembershipPlanDto {
  @ApiProperty({ description: 'Nombre del plan de membresía' })
  @IsString()
  name: string;

  @ApiProperty({ description: 'Descripción del plan' })
  @IsString()
  description: string;

  @ApiProperty({ enum: MembershipPlanType, description: 'Tipo de plan' })
  @IsEnum(MembershipPlanType)
  type: MembershipPlanType;

  @ApiProperty({ description: 'Precio del plan' })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  price: number;

  @ApiProperty({ enum: BillingPeriod, description: 'Período de facturación' })
  @IsEnum(BillingPeriod)
  billingPeriod: BillingPeriod;

  @ApiProperty({ description: 'Duración en días (0 = ilimitado)' })
  @IsNumber()
  @Min(0)
  durationDays: number;

  @ApiPropertyOptional({ description: 'Límite máximo de usuarios' })
  @IsOptional()
  @IsNumber()
  @Min(1)
  maxUsers?: number;

  @ApiPropertyOptional({ description: 'Límite de productos en catálogo' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  maxProducts?: number;

  @ApiPropertyOptional({ description: 'Límite de ventas mensuales' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  maxMonthlySales?: number;

  @ApiPropertyOptional({ description: 'Acceso a reportes avanzados' })
  @IsOptional()
  @IsBoolean()
  hasAdvancedReports?: boolean;

  @ApiPropertyOptional({ description: 'Soporte prioritario' })
  @IsOptional()
  @IsBoolean()
  hasPrioritySupport?: boolean;

  @ApiPropertyOptional({ description: 'Acceso a API' })
  @IsOptional()
  @IsBoolean()
  hasApiAccess?: boolean;

  @ApiPropertyOptional({ description: 'Funciones multi-tienda' })
  @IsOptional()
  @IsBoolean()
  hasMultiStore?: boolean;

  @ApiPropertyOptional({ description: 'Características personalizadas como JSON' })
  @IsOptional()
  @IsObject()
  customFeatures?: Record<string, any>;

  @ApiPropertyOptional({ description: 'Descuento por pago anual (%)' })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(100)
  annualDiscount?: number;

  @ApiPropertyOptional({ description: 'Plan está activo' })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ description: 'Plan es destacado' })
  @IsOptional()
  @IsBoolean()
  isFeatured?: boolean;

  @ApiPropertyOptional({ description: 'Color del plan (hex)' })
  @IsOptional()
  @IsString()
  color?: string;

  @ApiPropertyOptional({ description: 'Ícono del plan' })
  @IsOptional()
  @IsString()
  icon?: string;
}

// =============== ACTUALIZAR PLAN DE MEMBRESÍA ===============

export class UpdateMembershipPlanDto {
  @ApiPropertyOptional({ description: 'Nombre del plan de membresía' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ description: 'Descripción del plan' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ enum: MembershipPlanType, description: 'Tipo de plan' })
  @IsOptional()
  @IsEnum(MembershipPlanType)
  type?: MembershipPlanType;

  @ApiPropertyOptional({ description: 'Precio del plan' })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  price?: number;

  @ApiPropertyOptional({ enum: BillingPeriod, description: 'Período de facturación' })
  @IsOptional()
  @IsEnum(BillingPeriod)
  billingPeriod?: BillingPeriod;

  @ApiPropertyOptional({ description: 'Duración en días (0 = ilimitado)' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  durationDays?: number;

  @ApiPropertyOptional({ description: 'Límite máximo de usuarios' })
  @IsOptional()
  @IsNumber()
  @Min(1)
  maxUsers?: number;

  @ApiPropertyOptional({ description: 'Límite de productos en catálogo' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  maxProducts?: number;

  @ApiPropertyOptional({ description: 'Límite de ventas mensuales' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  maxMonthlySales?: number;

  @ApiPropertyOptional({ description: 'Acceso a reportes avanzados' })
  @IsOptional()
  @IsBoolean()
  hasAdvancedReports?: boolean;

  @ApiPropertyOptional({ description: 'Soporte prioritario' })
  @IsOptional()
  @IsBoolean()
  hasPrioritySupport?: boolean;

  @ApiPropertyOptional({ description: 'Acceso a API' })
  @IsOptional()
  @IsBoolean()
  hasApiAccess?: boolean;

  @ApiPropertyOptional({ description: 'Funciones multi-tienda' })
  @IsOptional()
  @IsBoolean()
  hasMultiStore?: boolean;

  @ApiPropertyOptional({ description: 'Características personalizadas como JSON' })
  @IsOptional()
  @IsObject()
  customFeatures?: Record<string, any>;

  @ApiPropertyOptional({ description: 'Descuento por pago anual (%)' })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(100)
  annualDiscount?: number;

  @ApiPropertyOptional({ description: 'Plan está activo' })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ description: 'Plan es destacado' })
  @IsOptional()
  @IsBoolean()
  isFeatured?: boolean;

  @ApiPropertyOptional({ description: 'Color del plan (hex)' })
  @IsOptional()
  @IsString()
  color?: string;

  @ApiPropertyOptional({ description: 'Ícono del plan' })
  @IsOptional()
  @IsString()
  icon?: string;
}

// =============== ASIGNAR MEMBRESÍA ===============

export class AssignMembershipDto {
  @ApiProperty({ description: 'ID del usuario' })
  @IsString()
  userId: string;

  @ApiProperty({ description: 'ID del plan de membresía' })
  @IsNumber()
  planId: number;

  @ApiPropertyOptional({ description: 'Fecha de inicio personalizada' })
  @IsOptional()
  @IsDateString()
  customStartDate?: string;

  @ApiPropertyOptional({ description: 'Fecha de expiración personalizada' })
  @IsOptional()
  @IsDateString()
  customExpirationDate?: string;

  @ApiPropertyOptional({ description: 'Descuento especial aplicado (%)' })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(100)
  discount?: number;

  @ApiPropertyOptional({ description: 'Notas administrativas' })
  @IsOptional()
  @IsString()
  adminNotes?: string;

  @ApiPropertyOptional({ description: 'Auto-renovar membresía' })
  @IsOptional()
  @IsBoolean()
  autoRenew?: boolean;

  @ApiPropertyOptional({ description: 'Notificar al usuario' })
  @IsOptional()
  @IsBoolean()
  notifyUser?: boolean;
}

// =============== ASIGNACIÓN MASIVA ===============

export class BulkAssignMembershipDto {
  @ApiProperty({ description: 'IDs de usuarios', type: [String] })
  @IsArray()
  @IsString({ each: true })
  userIds: string[];

  @ApiProperty({ description: 'ID del plan de membresía' })
  @IsNumber()
  planId: number;

  @ApiPropertyOptional({ description: 'Fecha de inicio personalizada' })
  @IsOptional()
  @IsDateString()
  customStartDate?: string;

  @ApiPropertyOptional({ description: 'Descuento especial aplicado (%)' })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(100)
  discount?: number;

  @ApiPropertyOptional({ description: 'Notas administrativas' })
  @IsOptional()
  @IsString()
  adminNotes?: string;

  @ApiPropertyOptional({ description: 'Notificar a usuarios' })
  @IsOptional()
  @IsBoolean()
  notifyUsers?: boolean;
}

// =============== RENOVACIÓN DE MEMBRESÍA ===============

export class MembershipRenewalDto {
  @ApiPropertyOptional({ description: 'Nuevo plan de membresía (si cambia)' })
  @IsOptional()
  @IsNumber()
  newPlanId?: number;

  @ApiPropertyOptional({ description: 'Duración personalizada en días' })
  @IsOptional()
  @IsNumber()
  @Min(1)
  customDurationDays?: number;

  @ApiPropertyOptional({ description: 'Descuento para renovación (%)' })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(100)
  renewalDiscount?: number;

  @ApiPropertyOptional({ description: 'Notas de renovación' })
  @IsOptional()
  @IsString()
  renewalNotes?: string;

  @ApiPropertyOptional({ description: 'Notificar al usuario' })
  @IsOptional()
  @IsBoolean()
  notifyUser?: boolean;
}

// =============== CONSULTAS Y FILTROS ===============

export class MembershipQueryDto {
  @ApiPropertyOptional({ description: 'Página' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ description: 'Elementos por página' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number = 10;

  @ApiPropertyOptional({ description: 'Buscar por nombre de usuario o email' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ enum: MembershipStatus, description: 'Filtrar por estado' })
  @IsOptional()
  @IsEnum(MembershipStatus)
  status?: MembershipStatus;

  @ApiPropertyOptional({ enum: MembershipPlanType, description: 'Filtrar por tipo de plan' })
  @IsOptional()
  @IsEnum(MembershipPlanType)
  planType?: MembershipPlanType;

  @ApiPropertyOptional({ description: 'Fecha de inicio (desde)' })
  @IsOptional()
  @IsDateString()
  startDateFrom?: string;

  @ApiPropertyOptional({ description: 'Fecha de inicio (hasta)' })
  @IsOptional()
  @IsDateString()
  startDateTo?: string;

  @ApiPropertyOptional({ description: 'Fecha de expiración (desde)' })
  @IsOptional()
  @IsDateString()
  expirationDateFrom?: string;

  @ApiPropertyOptional({ description: 'Fecha de expiración (hasta)' })
  @IsOptional()
  @IsDateString()
  expirationDateTo?: string;

  @ApiPropertyOptional({ description: 'Solo membresías próximas a expirar' })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true')
  expiringOnly?: boolean;

  @ApiPropertyOptional({ description: 'Ordenar por campo' })
  @IsOptional()
  @IsString()
  sortBy?: string;

  @ApiPropertyOptional({ description: 'Dirección de ordenamiento' })
  @IsOptional()
  @IsEnum(['ASC', 'DESC'])
  sortDirection?: 'ASC' | 'DESC';
}

// =============== ANALYTICS ===============

export class MembershipAnalyticsDto {
  @ApiPropertyOptional({ description: 'Fecha de inicio del período' })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({ description: 'Fecha de fin del período' })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiPropertyOptional({ description: 'Agrupar por período' })
  @IsOptional()
  @IsEnum(['day', 'week', 'month', 'year'])
  groupBy?: 'day' | 'week' | 'month' | 'year';

  @ApiPropertyOptional({ description: 'Incluir datos comparativos del período anterior' })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true')
  includeComparison?: boolean;

  @ApiPropertyOptional({ description: 'Filtrar por planes específicos', type: [Number] })
  @IsOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  planIds?: number[];
}