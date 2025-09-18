import { Injectable, NestMiddleware, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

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
export class RateLimitMiddleware implements NestMiddleware {
  private readonly logger = new Logger(RateLimitMiddleware.name);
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
    
    // Reportes (más costosos)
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

  use(req: Request, res: Response, next: NextFunction): void {
    // Los administradores no tienen limitaciones de rate limiting
    const user = (req as any).user;
    if (user?.role === 'admin') {
      return next();
    }

    const key = this.generateKey(req);
    const path = req.path || req.url || '/';
    const config = this.getConfigForPath(path);
    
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
      this.logger.warn(`Rate limit exceeded for ${req.ip} on ${req.path}: ${record.count}/${config.maxRequests}`);
      
      // Headers informativos
      try {
        const setHeaderMethod = res.header || res.setHeader;
        if (setHeaderMethod) {
          setHeaderMethod.call(res, 'X-RateLimit-Limit', config.maxRequests.toString());
          setHeaderMethod.call(res, 'X-RateLimit-Remaining', '0');
          setHeaderMethod.call(res, 'X-RateLimit-Reset', new Date(record.resetTime).toISOString());
          setHeaderMethod.call(res, 'Retry-After', Math.round((record.resetTime - now) / 1000).toString());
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
      const setHeaderMethod = res.header || res.setHeader;
      if (setHeaderMethod) {
        setHeaderMethod.call(res, 'X-RateLimit-Limit', config.maxRequests.toString());
        setHeaderMethod.call(res, 'X-RateLimit-Remaining', Math.max(0, config.maxRequests - record.count).toString());
        setHeaderMethod.call(res, 'X-RateLimit-Reset', new Date(record.resetTime).toISOString());
      }
    } catch (error) {
      console.warn('Error setting rate limit headers:', error.message);
    }

    next();
  }

  /**
   * Generar clave única por IP y usuario (si está autenticado)
   */
  private generateKey(req: Request): string {
    // Intentar obtener la IP de diferentes fuentes
    const ip = req.ip || 
              req.connection?.remoteAddress || 
              req.socket?.remoteAddress ||
              (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
              'unknown';
    
    const userId = (req as any).user?.id || 'anonymous';
    return `${ip}:${userId}`;
  }

  /**
   * Obtener configuración para una ruta específica
   */
  private getConfigForPath(path: string): RateLimitConfig {
    // Validar que path existe
    if (!path || typeof path !== 'string') {
      return this.configs.get('default')!;
    }

    // Buscar configuración exacta
    if (this.configs.has(path)) {
      return this.configs.get(path)!;
    }

    // Buscar por prefijo
    for (const [configPath, config] of this.configs.entries()) {
      if (configPath !== 'default' && path.startsWith(configPath)) {
        return config;
      }
    }

    // Retornar configuración por defecto
    return this.configs.get('default')!;
  }

  /**
   * Limpiar registros expirados
   */
  private cleanupExpiredRecords(): void {
    const now = Date.now();
    const expiredKeys: string[] = [];

    for (const [key, record] of this.store.entries()) {
      if (now > record.resetTime) {
        expiredKeys.push(key);
      }
    }

    for (const key of expiredKeys) {
      this.store.delete(key);
    }

    if (expiredKeys.length > 0) {
      this.logger.debug(`Cleaned up ${expiredKeys.length} expired rate limit records`);
    }
  }

  /**
   * Obtener estadísticas del rate limiting
   */
  getStats() {
    return {
      totalRecords: this.store.size,
      configs: Array.from(this.configs.entries()),
      activeIPs: Array.from(this.store.keys()).map(key => key.split(':')[0])
    };
  }

  /**
   * Resetear límites para una IP específica (para testing o admin)
   */
  resetLimitsForIP(ip: string): void {
    const keysToDelete: string[] = [];
    
    for (const key of this.store.keys()) {
      if (key.startsWith(ip + ':')) {
        keysToDelete.push(key);
      }
    }

    for (const key of keysToDelete) {
      this.store.delete(key);
    }

    this.logger.debug(`Reset rate limits for IP: ${ip}`);
  }
}