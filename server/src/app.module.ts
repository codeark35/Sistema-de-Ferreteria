import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { PrismaModule } from './common/prisma/prisma.module';
import { CacheModule } from './common/cache/cache.module';
import { SecurityInterceptor } from './common/interceptors/security.interceptor';
import { SecurityLoggerService } from './common/security/security-logger.service';
import { ValidationService } from './common/validation/validation.service';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { EntitiesModule } from './modules/entities/entities.module';
import { CategoriesModule } from './modules/categories/categories.module';
import { BrandsModule } from './modules/brands/brands.module';
import { SuppliersModule } from './modules/suppliers/suppliers.module';
import { LocationsModule } from './modules/locations/locations.module';
import { ProductsModule } from './modules/products/products.module';
import { CustomersModule } from './modules/customers/customers.module';
import { SalesModule } from './modules/sales/sales.module';
import { PurchasesModule } from './modules/purchases/purchases.module';
import { InventoryModule } from './modules/inventory/inventory.module';
import { ReportsModule } from './modules/reports/reports.module';
import { PromotionsModule } from './modules/promotions/promotions.module';
import { MembershipsModule } from './modules/memberships/memberships.module';
import { MaintenanceController } from './modules/memberships/maintenance.controller';
import { MembershipAdminService } from './modules/memberships/membership-admin.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ScheduleModule.forRoot(),
    PrismaModule,
    CacheModule,
    AuthModule,
    EntitiesModule,
    UsersModule,
    CategoriesModule,
    BrandsModule,
    SuppliersModule,
    LocationsModule,
    ProductsModule,
    CustomersModule,
    SalesModule,
    PurchasesModule,
    InventoryModule,
    ReportsModule,
    PromotionsModule,
    MembershipsModule,
  ],
  controllers: [MaintenanceController],
  providers: [
    SecurityLoggerService,
    ValidationService,
    MembershipAdminService,
    {
      provide: APP_INTERCEPTOR,
      useClass: SecurityInterceptor,
    },
  ],
})
export class AppModule {}
