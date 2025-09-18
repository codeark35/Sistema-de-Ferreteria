import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import * as compression from 'compression';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { RateLimitMiddleware } from './common/middleware/rate-limit.middleware';
import { CSPMiddleware } from './common/middleware/csp.middleware';
import { SecurityLoggerService } from './common/security/security-logger.service';

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter({ 
      logger: process.env.NODE_ENV !== 'production',
      trustProxy: true, // Para obtener IP real detrás de proxy
    }),
  );

  // Configuración de seguridad con Helmet
  app.use(helmet({
    contentSecurityPolicy: false, // Usaremos nuestro CSP middleware personalizado
    crossOriginEmbedderPolicy: { policy: 'require-corp' },
    crossOriginOpenerPolicy: { policy: 'same-origin' },
    crossOriginResourcePolicy: { policy: 'same-site' },
    dnsPrefetchControl: { allow: false },
    frameguard: { action: 'deny' },
    hidePoweredBy: true,
    hsts: {
      maxAge: 31536000,
      includeSubDomains: true,
      preload: true
    },
    ieNoOpen: true,
    noSniff: true,
    originAgentCluster: true,
    permittedCrossDomainPolicies: false,
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    xssFilter: true,
  }));

  // Compresión de respuestas
  app.use(compression({
    filter: (req, res) => {
      if (req.headers['x-no-compression']) {
        return false;
      }
      return compression.filter(req, res);
    },
    threshold: 1024, // Solo comprimir si > 1KB
    level: 6, // Nivel de compresión balanceado
  }));

  // Middleware de seguridad personalizado
  const securityLogger = app.get(SecurityLoggerService);
  const configService = app.get(ConfigService);
  
  app.use(new CSPMiddleware(configService).use.bind(new CSPMiddleware(configService)));
  // Rate limiting se aplicará mediante guard después de la autenticación

  // Configuración CORS segura
  const corsOrigins = process.env.NODE_ENV === 'production' 
    ? ['https://sistemaferreteria.com', 'https://www.sistemaferreteria.com']
    : ['http://localhost:3000', 'http://localhost:5173', 'http://127.0.0.1:5173'];

  app.enableCors({
    origin: corsOrigins,
    methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE'],
    credentials: true,
    optionsSuccessStatus: 200,
    maxAge: 86400, // Cache preflight por 24 horas
  });

  // Validación global con sanitización
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      disableErrorMessages: process.env.NODE_ENV === 'production',
      validationError: {
        target: false,
        value: false,
      },
    }),
  );

  // Configuración de Swagger (solo en desarrollo)
  if (process.env.NODE_ENV !== 'production') {
    const config = new DocumentBuilder()
      .setTitle('Sistema Ferretería API')
      .setDescription('API completa para gestión de ferretería')
      .setVersion('1.0')
      .addBearerAuth()
      .addServer('http://127.0.0.1:3000', 'Desarrollo Local')
      .build();
    
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api', app, document, {
      swaggerOptions: {
        persistAuthorization: true,
        filter: true,
        tagsSorter: 'alpha',
        operationsSorter: 'alpha',
      },
    });
  }

  // Configuración de puerto y host
  const port = parseInt(process.env.PORT || '3000', 10);
  const host = process.env.NODE_ENV === 'production' ? '0.0.0.0' : '127.0.0.1';
  
  await app.listen(port, host);
  
  console.log(`🚀 Aplicación ejecutándose en: http://${host}:${port}`);
  console.log(`� Modo: ${process.env.NODE_ENV || 'development'}`);
  
  if (process.env.NODE_ENV !== 'production') {
    console.log(`�📚 Documentación disponible en: http://${host}:${port}/api`);
  }

  // Log de inicio de seguridad
  securityLogger.logSecurityEvent({
    type: 'SYSTEM_START',
    level: 'INFO',
    message: `Sistema iniciado en modo ${process.env.NODE_ENV || 'development'}`,
    ip: host,
    endpoint: '/',
    method: 'SYSTEM',
    metadata: { port, timestamp: new Date().toISOString() }
  });
}

bootstrap();
