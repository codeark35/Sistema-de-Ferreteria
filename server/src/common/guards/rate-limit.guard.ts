import { Injectable, CanActivate, ExecutionContext, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { Observable } from 'rxjs';
import { Request, Response } from 'express';

interface RateLimitConfig {
  windowMs: number; // Ventana de tiempo en ms
  maxRequests: number; // Máximo número de requests
  message?: string; // Mensaje personalizado
  skipSuccessfulRequests?: boolean;
  skipFailedRequests?: boolean;
}

interface RequestRecord {
  count: number;
  resetTime: number;
  firstRequestTime: number;
}

@Injectable()
export class RateLimitGuard implements CanActivate {
  private readonly logger = new Logger(RateLimitGuard.name);
  private readonly store: Map<string, RequestRecord> = new Map();

  // Configuraciones por defecto para diferentes tipos de endpoints
  private readonly configs: Map<string, RateLimitConfig> = new Map([
    // API general
    ['default', {
      windowMs: 15 * 60 * 1000, // 15 minutos
      maxRequests: 100,
      message: 'Demasiadas solicitudes, intente más tarde'
    }],
    
    // Autenticación más restrictiva
    ['/auth/login', {
      windowMs: 15 * 60 * 1000, // 15 minutos
      maxRequests: 5,
      message: 'Demasiados intentos de login, intente más tarde'
    }],
    
    // Registro de usuarios
    ['/auth/register', {
      windowMs: 60 * 60 * 1000, // 1 hora
      maxRequests: 3,
      message: 'Demasiados registros, intente más tarde'
    }],
    
    // Endpoints de creación
    ['/products', {
      windowMs: 60 * 1000, // 1 minuto
      maxRequests: 10,
      message: 'Demasiadas creaciones de productos'
    }],
    
    ['/customers', {
      windowMs: 60 * 1000, // 1 minuto
      maxRequests: 15,
      message: 'Demasiadas creaciones de clientes'
    }],
    
    ['/suppliers', {
      windowMs: 60 * 1000, // 1 minuto
      maxRequests: 10,
      message: 'Demasiadas creaciones de proveedores'
    }],
    
    // Reportes
    ['/reports', {
      windowMs: 5 * 60 * 1000, // 5 minutos
      maxRequests: 20,
      message: 'Demasiadas solicitudes de reportes'
    }]
  ]);

  constructor() {
    // Limpiar registros expirados cada 10 minutos
    setInterval(() => this.cleanupExpiredRecords(), 10 * 60 * 1000);
  }

  canActivate(context: ExecutionContext): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const response = context.switchToHttp().getResponse<Response>();
    const user = (request as any).user;

    // Los administradores no tienen limitaciones de rate limiting
    if (user?.role === 'admin') {
      return true;
    }

    // Los managers tienen límites más altos
    const isManager = user?.role === 'manager';

    // Solo aplicar rate limiting a operaciones de escritura
    const method = request.method?.toUpperCase();
    if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
      return true; // Permitir operaciones de lectura sin límite
    }

    const key = this.generateKey(request);
    const path = request.path || request.url || '/';
    const config = this.getConfigForPath(path, isManager);
    
    const record = this.store.get(key) || {
      count: 0,
      resetTime: Date.now() + config.windowMs,
      firstRequestTime: Date.now()
    };

    const now = Date.now();

    // Si pasó la ventana de tiempo, resetear
    if (now > record.resetTime) {
      record.count = 0;
      record.resetTime = now + config.windowMs;
      record.firstRequestTime = now;
    }

    // Incrementar contador
    record.count++;
    this.store.set(key, record);

    // Verificar si excedió el límite
    if (record.count > config.maxRequests) {
      this.logger.warn(`Rate limit exceeded for ${request.ip} on ${request.path}: ${record.count}/${config.maxRequests}`);
      
      // Headers informativos
      try {
        const setHeaderMethod = response.header || response.setHeader;
        if (setHeaderMethod) {
          setHeaderMethod.call(response, 'X-RateLimit-Limit', config.maxRequests.toString());
          setHeaderMethod.call(response, 'X-RateLimit-Remaining', '0');
          setHeaderMethod.call(response, 'X-RateLimit-Reset', new Date(record.resetTime).toISOString());
          setHeaderMethod.call(response, 'Retry-After', Math.round((record.resetTime - now) / 1000).toString());
        }
      } catch (error) {
        console.warn('Error setting rate limit headers:', error.message);
      }

      throw new HttpException({
        statusCode: HttpStatus.TOO_MANY_REQUESTS,
        message: config.message,
        error: 'Too Many Requests'
      }, HttpStatus.TOO_MANY_REQUESTS);
    }

    // Headers informativos para requests válidos
    try {
      const setHeaderMethod = response.header || response.setHeader;
      if (setHeaderMethod) {
        setHeaderMethod.call(response, 'X-RateLimit-Limit', config.maxRequests.toString());
        setHeaderMethod.call(response, 'X-RateLimit-Remaining', Math.max(0, config.maxRequests - record.count).toString());
        setHeaderMethod.call(response, 'X-RateLimit-Reset', new Date(record.resetTime).toISOString());
      }
    } catch (error) {
      console.warn('Error setting rate limit headers:', error.message);
    }

    return true;
  }

  /**
   * Genera una clave única para el request basada en IP y usuario
   */
  private generateKey(req: Request): string {
    const ip = req.ip || req.connection?.remoteAddress || 'unknown';
    const userId = (req as any).user?.id || 'anonymous';
    return `${ip}:${userId}`;
  }

  /**
   * Obtiene la configuración para un path específico
   */
  private getConfigForPath(path: string, isManager: boolean = false): RateLimitConfig {
    // Buscar configuración específica
    for (const [configPath, config] of this.configs) {
      if (configPath !== 'default' && path.startsWith(configPath)) {
        // Si es manager, aumentar los límites
        if (isManager) {
          return {
            ...config,
            maxRequests: Math.min(config.maxRequests * 3, 100), // Triple límite para managers, máximo 100
          };
        }
        return config;
      }
    }
    
    // Retornar configuración por defecto
    const defaultConfig = this.configs.get('default')!;
    if (isManager) {
      return {
        ...defaultConfig,
        maxRequests: Math.min(defaultConfig.maxRequests * 2, 200), // Doble límite para managers
      };
    }
    return defaultConfig;
  }

  /**
   * Limpiar registros expirados para liberar memoria
   */
  private cleanupExpiredRecords(): void {
    const now = Date.now();
    let cleanedCount = 0;

    for (const [key, record] of this.store) {
      if (now > record.resetTime) {
        this.store.delete(key);
        cleanedCount++;
      }
    }

    if (cleanedCount > 0) {
      this.logger.debug(`Cleaned up ${cleanedCount} expired rate limit records`);
    }
  }

  /**
   * Resetear límites para una IP específica (para testing o admin)
   */
  resetLimitsForIp(ip: string): void {
    const keysToDelete = Array.from(this.store.keys()).filter(key => key.startsWith(ip));
    keysToDelete.forEach(key => this.store.delete(key));
    this.logger.log(`Reset rate limits for IP: ${ip}`);
  }

  /**
   * Obtener estadísticas de rate limiting
   */
  getStats(): { totalRecords: number; activeIPs: string[] } {
    const activeIPs = Array.from(this.store.keys()).map(key => key.split(':')[0]);
    const uniqueIPs = [...new Set(activeIPs)];
    
    return {
      totalRecords: this.store.size,
      activeIPs: uniqueIPs
    };
  }
}