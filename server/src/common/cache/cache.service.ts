import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

interface CacheItem<T> {
  value: T;
  timestamp: number;
  ttl: number;
}

@Injectable()
export class CacheService {
  private cache: Map<string, CacheItem<any>> = new Map();
  private readonly logger = new Logger(CacheService.name);
  private readonly defaultTTL = 5 * 60 * 1000; // 5 minutos

  constructor(private configService: ConfigService) {
    // Limpiar cache expirado cada 10 minutos
    setInterval(() => this.clearExpiredCache(), 10 * 60 * 1000);
  }

  /**
   * Obtener valor del cache
   */
  async get<T>(key: string): Promise<T | null> {
    const item = this.cache.get(key);
    
    if (!item) {
      return null;
    }

    const now = Date.now();
    if (now - item.timestamp > item.ttl) {
      this.cache.delete(key);
      this.logger.debug(`Cache expired for key: ${key}`);
      return null;
    }

    this.logger.debug(`Cache hit for key: ${key}`);
    return item.value;
  }

  /**
   * Establecer valor en cache
   */
  async set<T>(key: string, value: T, ttl?: number): Promise<void> {
    const cacheTTL = ttl || this.defaultTTL;
    
    this.cache.set(key, {
      value,
      timestamp: Date.now(),
      ttl: cacheTTL
    });

    this.logger.debug(`Cache set for key: ${key}, TTL: ${cacheTTL}ms`);
  }

  /**
   * Eliminar clave específica
   */
  async del(key: string): Promise<void> {
    const deleted = this.cache.delete(key);
    if (deleted) {
      this.logger.debug(`Cache deleted for key: ${key}`);
    }
  }

  /**
   * Eliminar múltiples claves por patrón
   */
  async delPattern(pattern: string): Promise<void> {
    const regex = new RegExp(pattern.replace('*', '.*'));
    const keysToDelete: string[] = [];

    for (const key of this.cache.keys()) {
      if (regex.test(key)) {
        keysToDelete.push(key);
      }
    }

    for (const key of keysToDelete) {
      this.cache.delete(key);
    }

    this.logger.debug(`Cache pattern deleted: ${pattern}, keys: ${keysToDelete.length}`);
  }

  /**
   * Limpiar todo el cache
   */
  async clear(): Promise<void> {
    this.cache.clear();
    this.logger.debug('Cache cleared');
  }

  /**
   * Obtener estadísticas del cache
   */
  getStats() {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys()),
      memory: JSON.stringify(Array.from(this.cache.entries())).length
    };
  }

  /**
   * Wrapper para cachear funciones
   */
  async cacheFunction<T>(
    key: string,
    fn: () => Promise<T>,
    ttl?: number
  ): Promise<T> {
    const cached = await this.get<T>(key);
    
    if (cached !== null) {
      return cached;
    }

    const result = await fn();
    await this.set(key, result, ttl);
    
    return result;
  }

  /**
   * Limpiar cache expirado
   */
  private clearExpiredCache(): void {
    const now = Date.now();
    const expiredKeys: string[] = [];

    for (const [key, item] of this.cache.entries()) {
      if (now - item.timestamp > item.ttl) {
        expiredKeys.push(key);
      }
    }

    for (const key of expiredKeys) {
      this.cache.delete(key);
    }

    if (expiredKeys.length > 0) {
      this.logger.debug(`Cleared ${expiredKeys.length} expired cache entries`);
    }
  }
}

// Decorador para cachear métodos automáticamente
export function Cacheable(keyPrefix: string, ttl?: number) {
  return function (target: any, propertyName: string, descriptor: PropertyDescriptor) {
    const method = descriptor.value;

    descriptor.value = async function (...args: any[]) {
      const cacheService = this.cacheService as CacheService;
      
      if (!cacheService) {
        return method.apply(this, args);
      }

      const cacheKey = `${keyPrefix}:${JSON.stringify(args)}`;
      
      return await cacheService.cacheFunction(
        cacheKey,
        () => method.apply(this, args),
        ttl
      );
    };

    return descriptor;
  };
}