import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../../src/common/prisma/prisma.service';
import { SuppliersService } from '../../src/modules/suppliers/suppliers.service';
import { CustomersService } from '../../src/modules/customers/customers.service';
import { ProductsService } from '../../src/modules/products/products.service';
import { ProductType } from '@prisma/client';

describe('Multi-Tenant Data Isolation', () => {
  let prismaService: PrismaService;
  let suppliersService: SuppliersService;
  let customersService: CustomersService;
  let productsService: ProductsService;

  // IDs de entidades de prueba
  let entityId1: string;
  let entityId2: string;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PrismaService,
        SuppliersService,
        CustomersService,
        ProductsService,
      ],
    }).compile();

    prismaService = module.get<PrismaService>(PrismaService);
    suppliersService = module.get<SuppliersService>(SuppliersService);
    customersService = module.get<CustomersService>(CustomersService);
    productsService = module.get<ProductsService>(ProductsService);

    // Crear entidades de prueba
    const entity1 = await prismaService.entity.create({
      data: {
        name: 'Test Entity 1',
        address: 'Test Address 1',
        phone: '123456789',
        email: 'test1@example.com',
      },
    });

    const entity2 = await prismaService.entity.create({
      data: {
        name: 'Test Entity 2', 
        address: 'Test Address 2',
        phone: '987654321',
        email: 'test2@example.com',
      },
    });

    entityId1 = entity1.id;
    entityId2 = entity2.id;
  });

  afterAll(async () => {
    // Limpiar datos de prueba
    await prismaService.entity.deleteMany({
      where: {
        OR: [
          { id: entityId1 },
          { id: entityId2 },
        ],
      },
    });

    await prismaService.$disconnect();
  });

  describe('Suppliers Data Isolation', () => {
    it('should only return suppliers from the specified entity', async () => {
      // Crear proveedores para cada entidad
      await suppliersService.create({
        name: 'Supplier Entity 1',
        businessName: 'Supplier Entity 1 Business',
        taxId: 'TAX001',
        email: 'supplier1@test.com',
        phone: '111111111',
        address: 'Address 1',
        city: 'City 1',
        postalCode: '12345',
        contactPerson: 'Contact 1',
        paymentTerms: 30,
      }, entityId1);

      await suppliersService.create({
        name: 'Supplier Entity 2',
        businessName: 'Supplier Entity 2 Business', 
        taxId: 'TAX002',
        email: 'supplier2@test.com',
        phone: '222222222',
        address: 'Address 2',
        city: 'City 2',
        postalCode: '54321',
        contactPerson: 'Contact 2',
        paymentTerms: 15,
      }, entityId2);

      // Verificar que solo se retornan los proveedores de la entidad 1
      const entity1Suppliers = await suppliersService.findAll(1, 10, undefined, entityId1);
      expect(entity1Suppliers.items).toHaveLength(1);
      expect(entity1Suppliers.items[0].name).toBe('Supplier Entity 1');

      // Verificar que solo se retornan los proveedores de la entidad 2
      const entity2Suppliers = await suppliersService.findAll(1, 10, undefined, entityId2);
      expect(entity2Suppliers.items).toHaveLength(1);
      expect(entity2Suppliers.items[0].name).toBe('Supplier Entity 2');
    });

    it('should not find supplier from different entity', async () => {
      // Crear proveedor en entidad 1
      const supplier = await suppliersService.create({
        name: 'Exclusive Supplier',
        businessName: 'Exclusive Supplier Business',
        taxId: 'TAXEXC001',
        email: 'exclusive@test.com',
        phone: '333333333',
        address: 'Exclusive Address',
        city: 'Exclusive City',
        postalCode: '99999',
        contactPerson: 'Exclusive Contact',
        paymentTerms: 45,
      }, entityId1);

      // Intentar buscar el proveedor desde entidad 2 (debería fallar)
      try {
        await suppliersService.findOne(supplier.id, entityId2);
        fail('Should have thrown NotFoundException');
      } catch (error) {
        expect(error.message).toContain('no encontrado');
      }
    });
  });

  describe('Customers Data Isolation', () => {
    it('should only return customers from the specified entity', async () => {
      // Crear clientes para cada entidad
      await customersService.create({
        code: 'CUST001',
        type: 'INDIVIDUAL' as any,
        firstName: 'Customer',
        lastName: 'Entity 1',
        taxId: 'CUSTTAX001',
        email: 'customer1@test.com',
        phone: '444444444',
        address: 'Customer Address 1',
        city: 'Customer City 1',
        postalCode: '11111',
        creditLimit: 5000,
        paymentTerms: 30,
        priceList: 'RETAIL',
      }, entityId1);

      await customersService.create({
        code: 'CUST002',
        type: 'BUSINESS' as any,
        businessName: 'Customer Entity 2 Business',
        taxId: 'CUSTTAX002',
        email: 'customer2@test.com',
        phone: '555555555',
        address: 'Customer Address 2',
        city: 'Customer City 2',
        postalCode: '22222',
        creditLimit: 10000,
        paymentTerms: 15,
        priceList: 'WHOLESALE',
      }, entityId2);

      // Verificar aislamiento
      const entity1Customers = await customersService.findAll(1, 10, undefined, entityId1);
      expect(entity1Customers.items).toHaveLength(1);
      expect(entity1Customers.items[0].code).toBe('CUST001');

      const entity2Customers = await customersService.findAll(1, 10, undefined, entityId2);
      expect(entity2Customers.items).toHaveLength(1);
      expect(entity2Customers.items[0].code).toBe('CUST002');
    });
  });

  describe('Products Data Isolation', () => {
    it('should only return products from the specified entity', async () => {
      // Crear categorías de prueba para cada entidad
      const category1 = await prismaService.category.create({
        data: {
          name: 'Test Category 1',
          description: 'Test Description 1',
          entityId: entityId1,
        },
      });

      const category2 = await prismaService.category.create({
        data: {
          name: 'Test Category 2',
          description: 'Test Description 2',
          entityId: entityId2,
        },
      });

      // Crear productos para cada entidad
      await productsService.create({
        sku: 'PROD001',
        name: 'Product Entity 1',
        description: 'Product for Entity 1',
        type: ProductType.UNIT,
        unit: 'PZA',
        costPrice: '100.00',
        retailPrice: '150.00',
        wholesalePrice: '120.00',
        currentStock: '50',
        minStock: '10',
        maxStock: '100',
        isActive: true,
        isTaxable: true,
        taxRate: '16.00',
        categoryId: category1.id,
      }, entityId1);

      await productsService.create({
        sku: 'PROD002',
        name: 'Product Entity 2',
        description: 'Product for Entity 2',
        type: ProductType.UNIT,
        unit: 'PZA',
        costPrice: '200.00',
        retailPrice: '300.00',
        wholesalePrice: '240.00',
        currentStock: '25',
        minStock: '5',
        maxStock: '50',
        isActive: true,
        isTaxable: true,
        taxRate: '16.00',
        categoryId: category2.id,
      }, entityId2);

      // Verificar aislamiento
      const entity1Products = await productsService.findAll(1, 10, undefined, undefined, entityId1);
      expect((entity1Products as any).data).toHaveLength(1);
      expect((entity1Products as any).data[0].sku).toBe('PROD001');

      const entity2Products = await productsService.findAll(1, 10, undefined, undefined, entityId2);
      expect((entity2Products as any).data).toHaveLength(1);
      expect((entity2Products as any).data[0].sku).toBe('PROD002');
    });
  });
});
