import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

beforeAll(async () => {
  // Conectar a la base de datos de pruebas
  await prisma.$connect();
});

afterAll(async () => {
  // Limpiar datos de prueba y desconectar
  await prisma.$disconnect();
});

export { prisma };
