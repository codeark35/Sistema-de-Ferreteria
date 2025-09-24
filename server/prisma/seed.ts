import { PrismaClient, MembershipPlanType, BillingPeriod } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seeding de la base de datos...');

  // Obtener la entidad por defecto creada en la migración
  const defaultEntity = await prisma.entity.findFirst({
    where: { name: 'Ferretería Principal' }
  });

  if (!defaultEntity) {
    console.error('❌ No se encontró la entidad por defecto');
    return;
  }

  console.log('✅ Entidad por defecto encontrada:', defaultEntity.name);

  // Crear usuario administrador
  const hashedPassword = await bcrypt.hash('admin123', 10);
  
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@ferreteria.com' },
    update: {
      status: 'ACTIVE'
    },
    create: {
      email: 'admin@ferreteria.com',
      username: 'admin',
      password: hashedPassword,
      firstName: 'Administrador',
      lastName: 'Sistema',
      role: 'admin',
      status: 'ACTIVE',
      entityId: defaultEntity.id,
    },
  });

  console.log('✅ Usuario administrador creado:', adminUser.email);

  // Crear categorías principales
  const categories = [
    { name: 'Herramientas', description: 'Herramientas manuales y eléctricas' },
    { name: 'Materiales de Construcción', description: 'Cemento, ladrillos, arena, etc.' },
    { name: 'Fontanería', description: 'Tuberías, conexiones, llaves, etc.' },
    { name: 'Electricidad', description: 'Cables, enchufes, llaves, etc.' },
    { name: 'Ferretería General', description: 'Tornillos, clavos, arandelas, etc.' },
    { name: 'Pinturas', description: 'Pinturas, barnices, pinceles, etc.' },
    { name: 'Jardín', description: 'Herramientas de jardín, mangueras, etc.' },
  ];

  for (const category of categories) {
    await prisma.category.upsert({
      where: { name: category.name },
      update: {},
      create: {
        ...category,
        entityId: defaultEntity.id,
      },
    });
  }

  console.log('✅ Categorías creadas');

  // Crear marcas
  const brands = [
    { name: 'Stanley' },
    { name: 'Black & Decker' },
    { name: 'Bosch' },
    { name: 'Makita' },
    { name: 'DeWalt' },
    { name: 'Tramontina' },
    { name: 'Truper' },
    { name: 'Tigre' },
    { name: 'Schneider' },
    { name: 'Philips' },
  ];

  for (const brand of brands) {
    await prisma.brand.upsert({
      where: { name: brand.name },
      update: {},
      create: {
        ...brand,
        entityId: defaultEntity.id,
      },
    });
  }

  console.log('✅ Marcas creadas');

  // Crear ubicaciones
  const locations = [
    { name: 'A1-01', description: 'Pasillo A, Estante 1, Nivel 1' },
    { name: 'A1-02', description: 'Pasillo A, Estante 1, Nivel 2' },
    { name: 'A2-01', description: 'Pasillo A, Estante 2, Nivel 1' },
    { name: 'B1-01', description: 'Pasillo B, Estante 1, Nivel 1' },
    { name: 'B1-02', description: 'Pasillo B, Estante 1, Nivel 2' },
    { name: 'DEPOSITO', description: 'Depósito principal' },
    { name: 'MOSTRADOR', description: 'Mostrador de ventas' },
  ];

  for (const location of locations) {
    await prisma.location.upsert({
      where: { name: location.name },
      update: {},
      create: {
        ...location,
        entityId: defaultEntity.id,
      },
    });
  }

  console.log('✅ Ubicaciones creadas');

  // Crear proveedores de ejemplo
  const suppliers = [
    {
      name: 'Distribuidora Herramientas SA',
      businessName: 'Distribuidora Herramientas SA',
      taxId: '20-12345678-9',
      email: 'ventas@herramientas.com',
      phone: '011-4444-5555',
      address: 'Av. Industrial 1234',
      city: 'Buenos Aires',
      postalCode: '1234',
      contactPerson: 'Juan Carlos Martínez',
      paymentTerms: 30,
    },
    {
      name: 'Ferretería Mayorista del Norte',
      businessName: 'Ferretería Mayorista del Norte SRL',
      taxId: '20-98765432-1',
      email: 'compras@mayoristanorte.com',
      phone: '011-5555-6666',
      address: 'Ruta 9 Km 45',
      city: 'Escobar',
      postalCode: '1625',
      contactPerson: 'María Elena Rodríguez',
      paymentTerms: 45,
    },
  ];

  for (const supplier of suppliers) {
    await prisma.supplier.upsert({
      where: { taxId: supplier.taxId },
      update: {},
      create: {
        ...supplier,
        entityId: defaultEntity.id,
      },
    });
  }

  console.log('✅ Proveedores creados');

  // Crear clientes de ejemplo
  const customers = [
    {
      code: 'CLI-001',
      type: 'INDIVIDUAL' as const,
      firstName: 'Carlos',
      lastName: 'González',
      taxId: '20-11111111-5',
      email: 'carlos.gonzalez@email.com',
      phone: '011-1111-2222',
      address: 'Calle Falsa 123',
      city: 'Buenos Aires',
      postalCode: '1000',
      creditLimit: 50000,
      paymentTerms: 30,
      priceList: 'RETAIL',
    },
    {
      code: 'CLI-002',
      type: 'BUSINESS' as const,
      businessName: 'Construcciones del Sur SA',
      taxId: '30-22222222-8',
      email: 'ventas@construccionesdelsur.com',
      phone: '011-3333-4444',
      address: 'Av. Corrientes 5678',
      city: 'Buenos Aires',
      postalCode: '1200',
      creditLimit: 200000,
      paymentTerms: 45,
      priceList: 'WHOLESALE',
    },
  ];

  for (const customer of customers) {
    await prisma.customer.upsert({
      where: { code: customer.code },
      update: {},
      create: {
        ...customer,
        entityId: defaultEntity.id,
      },
    });
  }

  console.log('✅ Clientes creados');

  // Configuraciones del sistema
  const systemConfigs = [
    { key: 'BUSINESS_NAME', value: 'Ferretería El Martillo', description: 'Nombre del negocio' },
    { key: 'TAX_ID', value: '20-30303030-3', description: 'CUIT del negocio' },
    { key: 'ADDRESS', value: 'Av. Principal 1000', description: 'Dirección del negocio' },
    { key: 'PHONE', value: '011-4000-5000', description: 'Teléfono del negocio' },
    { key: 'EMAIL', value: 'info@elmartillo.com', description: 'Email del negocio' },
    { key: 'DEFAULT_TAX_RATE', value: '21', description: 'Tasa de IVA por defecto' },
    { key: 'LOW_STOCK_ALERT', value: 'true', description: 'Activar alertas de stock bajo' },
  ];

  for (const config of systemConfigs) {
    await prisma.systemConfig.upsert({
      where: { key: config.key },
      update: {},
      create: config,
    });
  }

  console.log('✅ Configuraciones del sistema creadas');

  // Crear productos de ejemplo
  const categoriesData = await prisma.category.findMany();
  const brandsData = await prisma.brand.findMany();
  const locationsData = await prisma.location.findMany();

  const products = [
    {
      sku: 'HER-001',
      name: 'Martillo Clavador 16oz',
      description: 'Martillo clavador con mango de fibra de vidrio',
      type: 'UNIT' as any,
      unit: 'unidad',
      costPrice: 120000,
      retailPrice: 165000,
      wholesalePrice: 145000,
      currentStock: 25,
      minStock: 5,
      maxStock: 50,
      isActive: true,
      isTaxable: true,
      taxRate: 10.00,
      categoryId: categoriesData.find(c => c.name === 'Herramientas')?.id || '',
      brandId: brandsData.find(b => b.name === 'Stanley')?.id,
      locationId: locationsData.find(l => l.name === 'A1-01')?.id,
    },
    {
      sku: 'HER-002',
      name: 'Destornillador Phillips #2',
      description: 'Destornillador Phillips punta #2 con mango ergonómico',
      type: 'UNIT' as any,
      unit: 'unidad',
      costPrice: 38000,
      retailPrice: 55000,
      wholesalePrice: 48000,
      currentStock: 40,
      minStock: 10,
      maxStock: 80,
      isActive: true,
      isTaxable: true,
      taxRate: 10.00,
      categoryId: categoriesData.find(c => c.name === 'Herramientas')?.id || '',
      brandId: brandsData.find(b => b.name === 'Stanley')?.id,
      locationId: locationsData.find(l => l.name === 'A1-02')?.id,
    },
    {
      sku: 'MAT-001',
      name: 'Cemento Portland 50kg',
      description: 'Cemento Portland tipo I para construcción general',
      type: 'WEIGHT' as any,
      unit: 'bolsa',
      costPrice: 85000,
      retailPrice: 115000,
      wholesalePrice: 100000,
      currentStock: 100,
      minStock: 20,
      maxStock: 200,
      isActive: true,
      isTaxable: true,
      taxRate: 10.00,
      weight: 50.00,
      categoryId: categoriesData.find(c => c.name === 'Materiales de Construcción')?.id || '',
      locationId: locationsData.find(l => l.name === 'DEPOSITO')?.id,
    },
    {
      sku: 'FON-001',
      name: 'Caño PVC 110mm x 3m',
      description: 'Caño PVC para desagües pluviales 110mm x 3 metros',
      type: 'LENGTH' as any,
      unit: 'metro',
      costPrice: 105000,
      retailPrice: 150000,
      wholesalePrice: 130000,
      currentStock: 30,
      minStock: 8,
      maxStock: 60,
      isActive: true,
      isTaxable: true,
      taxRate: 10.00,
      categoryId: categoriesData.find(c => c.name === 'Fontanería')?.id || '',
      brandId: brandsData.find(b => b.name === 'Tigre')?.id,
      locationId: locationsData.find(l => l.name === 'B1-01')?.id,
    },
    {
      sku: 'ELE-001',
      name: 'Cable TPR 2x1.5mm',
      description: 'Cable TPR bipolar 2x1.5mm para instalaciones domiciliarias',
      type: 'LENGTH' as any,
      unit: 'metro',
      costPrice: 2500,
      retailPrice: 3500,
      wholesalePrice: 3000,
      currentStock: 200,
      minStock: 50,
      maxStock: 500,
      isActive: true,
      isTaxable: true,
      taxRate: 10.00,
      categoryId: categoriesData.find(c => c.name === 'Electricidad')?.id || '',
      locationId: locationsData.find(l => l.name === 'B1-02')?.id,
    },
    {
      sku: 'FER-001',
      name: 'Tornillos Autoperforantes 8x1"',
      description: 'Tornillos autoperforantes punta aguja 8x1" x100 unidades',
      type: 'UNIT' as any,
      unit: 'caja',
      costPrice: 55000,
      retailPrice: 85000,
      wholesalePrice: 70000,
      currentStock: 3,
      minStock: 5,
      maxStock: 30,
      isActive: true,
      isTaxable: true,
      taxRate: 10.00,
      categoryId: categoriesData.find(c => c.name === 'Ferretería General')?.id || '',
      locationId: locationsData.find(l => l.name === 'A2-01')?.id,
    },
  ];

  for (const product of products) {
    try {
      await prisma.product.upsert({
        where: { sku: product.sku },
        update: {},
        create: {
          ...product,
          entityId: defaultEntity.id,
        },
      });
    } catch (error) {
      console.error(`Error creando producto ${product.sku}:`, error);
    }
  }

  console.log('✅ Productos de ejemplo creados');

  // Crear planes de membresía
  const membershipPlans = [
    {
      name: 'Demo',
      description: 'Plan de prueba con todas las funcionalidades por 30 días',
      type: MembershipPlanType.ENTERPRISE,
      price: 0.00,
      billingPeriod: BillingPeriod.MONTHLY,
      durationDays: 30,
      maxProducts: null, // Sin límite como el empresarial
      maxMonthlySales: null, // Sin límite como el empresarial
      hasAdvancedReports: true,
      hasPrioritySupport: true,
      hasApiAccess: true,
      hasMultiStore: true,
      customFeatures: {
        products: 'unlimited',
        sales: true,
        inventory: true,
        reports: true,
        analytics: true,
        support: '24/7',
        api: true,
        multiStore: true
      },
      color: '#6B7280',
      icon: 'demo'
    },
    {
      name: 'Básico',
      description: 'Plan básico para pequeñas ferreterías',
      type: MembershipPlanType.BASIC,
      price: 79.99,
      billingPeriod: BillingPeriod.MONTHLY,
      durationDays: 30,
      maxProducts: 500,
      maxMonthlySales: 1500,
      hasAdvancedReports: true,
      hasPrioritySupport: false,
      hasApiAccess: false,
      hasMultiStore: false,
      customFeatures: {
        products: 500,
        sales: true,
        inventory: true,
        reports: true,
        support: 'email'
      },
      annualDiscount: 15.00,
      color: '#3B82F6',
      icon: 'basic'
    },
    {
      name: 'Profesional',
      description: 'Plan profesional para ferreterías medianas',
      type: MembershipPlanType.PREMIUM,
      price: 109.99,
      billingPeriod: BillingPeriod.MONTHLY,
      durationDays: 30,
      maxProducts: 1500,
      maxMonthlySales: 3000,
      hasAdvancedReports: true,
      hasPrioritySupport: true,
      hasApiAccess: true,
      hasMultiStore: false,
      customFeatures: {
        products: 500,
        sales: true,
        inventory: true,
        reports: true,
        analytics: true,
        support: 'priority'
      },
      annualDiscount: 20.00,
      isFeatured: true,
      color: '#10B981',
      icon: 'professional'
    },
    {
      name: 'Empresarial',
      description: 'Plan empresarial sin límites para grandes ferreterías',
      type: MembershipPlanType.ENTERPRISE,
      price: 149.99,
      billingPeriod: BillingPeriod.MONTHLY,
      durationDays: 30,
      maxProducts: null, // Sin límite
      maxMonthlySales: null, // Sin límite
      hasAdvancedReports: true,
      hasPrioritySupport: true,
      hasApiAccess: true,
      hasMultiStore: true,
      customFeatures: {
        products: 'unlimited',
        sales: true,
        inventory: true,
        reports: true,
        analytics: true,
        multiLocation: true,
        support: 'phone'
      },
      annualDiscount: 25.00,
      color: '#8B5CF6',
      icon: 'enterprise'
    }
  ];

  console.log('🔑 Creando planes de membresía...');
  for (const plan of membershipPlans) {
    try {
      await prisma.membershipPlan.upsert({
        where: { name: plan.name },
        update: {},
        create: plan,
      });
      console.log(`✅ Plan de membresía "${plan.name}" creado`);
    } catch (error) {
      console.error(`Error creando plan ${plan.name}:`, error);
    }
  }

  console.log('✅ Planes de membresía creados');

  console.log('🎉 Seeding completado exitosamente!');
}

main()
  .catch((e) => {
    console.error('❌ Error durante el seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
