import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { PrismaService } from '../../src/common/prisma/prisma.service';
import { AppModule } from '../../src/app.module';
import { JwtService } from '@nestjs/jwt';

describe('Tenant Interceptor Integration', () => {
  let app: INestApplication;
  let prismaService: PrismaService;
  let jwtService: JwtService;

  // IDs de entidades de prueba
  let entityId1: string;
  let entityId2: string;
  let user1Token: string;
  let user2Token: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    prismaService = moduleFixture.get<PrismaService>(PrismaService);
    jwtService = moduleFixture.get<JwtService>(JwtService);

    await app.init();

    // Crear entidades de prueba
    const entity1 = await prismaService.entity.create({
      data: {
        name: 'Entity 1 Interceptor Test',
        address: 'Test Address 1',
        phone: '123456789',
        email: 'test1@interceptor.com',
      },
    });

    const entity2 = await prismaService.entity.create({
      data: {
        name: 'Entity 2 Interceptor Test',
        address: 'Test Address 2',
        phone: '987654321',
        email: 'test2@interceptor.com',
      },
    });

    entityId1 = entity1.id;
    entityId2 = entity2.id;

    // Crear usuarios para cada entidad
    const user1 = await prismaService.user.create({
      data: {
        email: 'user1@interceptor.com',
        username: 'user1interceptor',
        password: 'hashedPassword123',
        firstName: 'User',
        lastName: 'One',
        role: 'admin',
        entity: {
          connect: { id: entityId1 }
        },
      },
    });

    const user2 = await prismaService.user.create({
      data: {
        email: 'user2@interceptor.com',
        username: 'user2interceptor', 
        password: 'hashedPassword456',
        firstName: 'User',
        lastName: 'Two',
        role: 'admin',
        entity: {
          connect: { id: entityId2 }
        },
      },
    });

    // Generar tokens JWT
    user1Token = jwtService.sign({
      sub: user1.id,
      email: user1.email,
      entityId: entityId1,
    });

    user2Token = jwtService.sign({
      sub: user2.id,
      email: user2.email,
      entityId: entityId2,
    });
  });

  afterAll(async () => {
    // Limpiar datos de prueba
    await prismaService.user.deleteMany({
      where: {
        entityId: {
          in: [entityId1, entityId2],
        },
      },
    });

    await prismaService.entity.deleteMany({
      where: {
        OR: [
          { id: entityId1 },
          { id: entityId2 },
        ],
      },
    });

    await app.close();
  });

  describe('Suppliers API with Tenant Context', () => {
    it('should only return suppliers from user entity', async () => {
      // Crear proveedores para cada entidad usando la API
      await request(app.getHttpServer())
        .post('/suppliers')
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          name: 'API Supplier Entity 1',
          businessName: 'API Supplier Entity 1 Business',
          taxId: 'APITAX001',
          email: 'apisupplier1@test.com',
          phone: '111111111',
          address: 'API Address 1',
          city: 'API City 1',
          postalCode: '12345',
          contactPerson: 'API Contact 1',
          paymentTerms: 30,
        })
        .expect(201);

      await request(app.getHttpServer())
        .post('/suppliers')
        .set('Authorization', `Bearer ${user2Token}`)
        .send({
          name: 'API Supplier Entity 2',
          businessName: 'API Supplier Entity 2 Business',
          taxId: 'APITAX002', 
          email: 'apisupplier2@test.com',
          phone: '222222222',
          address: 'API Address 2',
          city: 'API City 2',
          postalCode: '54321',
          contactPerson: 'API Contact 2',
          paymentTerms: 15,
        })
        .expect(201);

      // Verificar que cada usuario solo ve sus proveedores
      const response1 = await request(app.getHttpServer())
        .get('/suppliers')
        .set('Authorization', `Bearer ${user1Token}`)
        .expect(200);

      expect(response1.body.items).toHaveLength(1);
      expect(response1.body.items[0].name).toBe('API Supplier Entity 1');

      const response2 = await request(app.getHttpServer())
        .get('/suppliers')
        .set('Authorization', `Bearer ${user2Token}`)
        .expect(200);

      expect(response2.body.items).toHaveLength(1);
      expect(response2.body.items[0].name).toBe('API Supplier Entity 2');
    });

    it('should prevent access to suppliers from different entity', async () => {
      // Crear un proveedor con user1
      const createResponse = await request(app.getHttpServer())
        .post('/suppliers')
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          name: 'Protected Supplier',
          businessName: 'Protected Supplier Business',
          taxId: 'PROTAX001',
          email: 'protected@test.com',
          phone: '333333333',
          address: 'Protected Address',
          city: 'Protected City',
          postalCode: '99999',
          contactPerson: 'Protected Contact',
          paymentTerms: 45,
        })
        .expect(201);

      const supplierId = createResponse.body.id;

      // Intentar acceder al proveedor con user2 (debería fallar)
      await request(app.getHttpServer())
        .get(`/suppliers/${supplierId}`)
        .set('Authorization', `Bearer ${user2Token}`)
        .expect(404);
    });
  });

  describe('Authentication Required', () => {
    it('should require authentication for all endpoints', async () => {
      await request(app.getHttpServer())
        .get('/suppliers')
        .expect(401);

      await request(app.getHttpServer())
        .post('/suppliers')
        .send({
          name: 'Unauthorized Supplier',
        })
        .expect(401);
    });
  });
});
