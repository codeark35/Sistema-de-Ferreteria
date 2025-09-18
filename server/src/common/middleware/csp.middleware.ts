import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { ConfigService } from '@nestjs/config';

export interface CSPDirectives {
  'default-src'?: string[];
  'script-src'?: string[];
  'style-src'?: string[];
  'img-src'?: string[];
  'font-src'?: string[];
  'connect-src'?: string[];
  'media-src'?: string[];
  'object-src'?: string[];
  'child-src'?: string[];
  'frame-src'?: string[];
  'worker-src'?: string[];
  'manifest-src'?: string[];
  'base-uri'?: string[];
  'form-action'?: string[];
  'frame-ancestors'?: string[];
  'report-uri'?: string[];
  'report-to'?: string[];
}

@Injectable()
export class CSPMiddleware implements NestMiddleware {
  private readonly isDevelopment: boolean;
  
  constructor(private configService: ConfigService) {
    this.isDevelopment = this.configService.get('NODE_ENV') !== 'production';
  }

  use(req: Request, res: Response, next: NextFunction) {
    const nonce = this.generateNonce();
    
    // Agregar nonce al request para uso en templates
    (req as any).cspNonce = nonce;

    const cspDirectives = this.buildCSPDirectives(nonce);
    const cspString = this.directivesToString(cspDirectives);

    // Headers de seguridad principales
    res.setHeader('Content-Security-Policy', cspString);
    
    // Headers adicionales de seguridad
    this.setAdditionalSecurityHeaders(res);

    next();
  }

  /**
   * Construir directivas CSP basadas en el entorno
   */
  private buildCSPDirectives(nonce: string): CSPDirectives {
    const baseDirectives: CSPDirectives = {
      'default-src': ["'self'"],
      'script-src': [
        "'self'",
        `'nonce-${nonce}'`,
        // Permitir scripts inline solo en desarrollo
        ...(this.isDevelopment ? ["'unsafe-inline'"] : [])
      ],
      'style-src': [
        "'self'",
        "'unsafe-inline'", // Necesario para muchas librerías de CSS
        'https://fonts.googleapis.com'
      ],
      'img-src': [
        "'self'",
        'data:', // Para imágenes base64
        'https:', // Para CDNs de imágenes
        'blob:' // Para imágenes generadas dinámicamente
      ],
      'font-src': [
        "'self'",
        'https://fonts.gstatic.com',
        'data:'
      ],
      'connect-src': [
        "'self'",
        // WebSocket para desarrollo
        ...(this.isDevelopment ? ['ws://localhost:*', 'wss://localhost:*'] : []),
        // API endpoints
        'https://api.sistemaferreteria.com',
        // Servicios de monitoreo (si se usan)
        'https://*.sentry.io'
      ],
      'media-src': ["'self'", 'data:', 'blob:'],
      'object-src': ["'none'"], // Bloquear Flash, Java, etc.
      'child-src': ["'self'"],
      'frame-src': ["'self'"],
      'worker-src': ["'self'", 'blob:'],
      'manifest-src': ["'self'"],
      'base-uri': ["'self'"],
      'form-action': ["'self'"],
      'frame-ancestors': ["'none'"], // Prevenir clickjacking
    };

    // Directivas específicas para desarrollo
    if (this.isDevelopment) {
      baseDirectives['connect-src']?.push(
        'http://localhost:*',
        'ws://localhost:*',
        'wss://localhost:*'
      );
    }

    // Configurar reporting si está habilitado
    const reportUri = this.configService.get('CSP_REPORT_URI');
    if (reportUri) {
      baseDirectives['report-uri'] = [reportUri];
    }

    return baseDirectives;
  }

  /**
   * Convertir directivas a string CSP
   */
  private directivesToString(directives: CSPDirectives): string {
    return Object.entries(directives)
      .map(([directive, values]) => {
        if (!values || values.length === 0) return '';
        return `${directive} ${values.join(' ')}`;
      })
      .filter(Boolean)
      .join('; ');
  }

  /**
   * Generar nonce único para scripts
   */
  private generateNonce(): string {
    return Buffer.from(Math.random().toString()).toString('base64').substring(0, 16);
  }

  /**
   * Headers adicionales de seguridad
   */
  private setAdditionalSecurityHeaders(res: Response): void {
    // Prevenir XSS
    res.setHeader('X-XSS-Protection', '1; mode=block');
    
    // Prevenir MIME sniffing
    res.setHeader('X-Content-Type-Options', 'nosniff');
    
    // Prevenir clickjacking
    res.setHeader('X-Frame-Options', 'DENY');
    
    // HSTS (solo en producción con HTTPS)
    if (!this.isDevelopment) {
      res.setHeader(
        'Strict-Transport-Security',
        'max-age=31536000; includeSubDomains; preload'
      );
    }
    
    // Referrer Policy
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    
    // Permissions Policy (antes Feature Policy)
    res.setHeader(
      'Permissions-Policy',
      'camera=(), microphone=(), geolocation=(), interest-cohort=()'
    );
    
    // Cross-Origin Embedder Policy
    res.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
    
    // Cross-Origin Opener Policy
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
    
    // Cross-Origin Resource Policy
    res.setHeader('Cross-Origin-Resource-Policy', 'same-site');

    // Remover headers que exponen información
    res.removeHeader('X-Powered-By');
    res.removeHeader('Server');
  }
}

/**
 * Configuración específica para diferentes tipos de respuesta
 */
@Injectable()
export class CSPConfigService {
  constructor(private configService: ConfigService) {}

  /**
   * CSP específico para endpoints de API
   */
  getAPICSP(): string {
    return [
      "default-src 'none'",
      "script-src 'none'",
      "object-src 'none'",
      "base-uri 'none'",
      "require-trusted-types-for 'script'"
    ].join('; ');
  }

  /**
   * CSP específico para uploads de archivos
   */
  getUploadCSP(): string {
    return [
      "default-src 'self'",
      "script-src 'none'",
      "object-src 'none'",
      "base-uri 'self'",
    ].join('; ');
  }

  /**
   * CSP específico para reportes
   */
  getReportCSP(): string {
    return [
      "default-src 'self'",
      "script-src 'self' 'unsafe-eval'", // Para generación de reportes
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob:",
      "object-src 'none'",
    ].join('; ');
  }
}