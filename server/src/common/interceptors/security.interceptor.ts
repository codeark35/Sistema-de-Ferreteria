import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { Request, Response } from 'express';
import { SecurityLoggerService } from '../security/security-logger.service';
import { ValidationService } from '../validation/validation.service';

@Injectable()
export class SecurityInterceptor implements NestInterceptor {
  constructor(
    private securityLogger: SecurityLoggerService,
    private validationService: ValidationService,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const req = context.switchToHttp().getRequest<Request>();
    const res = context.switchToHttp().getResponse<Response>();
    const startTime = Date.now();

    // Validaciones de seguridad pre-request
    this.validateRequest(req);

    // Agregar headers de seguridad
    this.setSecurityHeaders(res);

    return next.handle().pipe(
      map((data) => {
        // Log de acceso exitoso
        const responseTime = Date.now() - startTime;
        this.logSuccessfulRequest(req, responseTime);
        
        return data;
      }),
      catchError((error) => {
        // Log de errores de seguridad
        this.logSecurityError(req, error);
        
        // No exponer detalles internos en producción
        if (process.env.NODE_ENV === 'production') {
          return throwError(() => this.sanitizeError(error));
        }
        
        return throwError(() => error);
      }),
    );
  }

  /**
   * Validar request por patrones sospechosos
   */
  private validateRequest(req: Request): void {
    // Validar SQL injection en query parameters
    for (const [key, value] of Object.entries(req.query)) {
      if (typeof value === 'string' && this.validationService.detectSqlInjection(value)) {
        this.securityLogger.logSuspiciousActivity(
          req, 
          `SQL injection attempt in query parameter: ${key}`,
          (req as any).user?.id
        );
        throw new HttpException(
          'Invalid request parameters',
          HttpStatus.BAD_REQUEST,
        );
      }
    }

    // Validar tamaño del payload
    const contentLength = parseInt(req.headers['content-length'] || '0');
    const maxPayloadSize = 10 * 1024 * 1024; // 10MB
    
    if (contentLength > maxPayloadSize) {
      this.securityLogger.logSuspiciousActivity(
        req,
        `Oversized payload: ${contentLength} bytes`,
        (req as any).user?.id
      );
      throw new HttpException(
        'Payload too large',
        HttpStatus.PAYLOAD_TOO_LARGE,
      );
    }

    // Validar User-Agent sospechoso
    const userAgent = req.headers['user-agent'] || '';
    const suspiciousPatterns = [
      /sqlmap/i,
      /nikto/i,
      /nessus/i,
      /burp/i,
      /crawler/i,
      /bot/i,
    ];

    if (suspiciousPatterns.some(pattern => pattern.test(userAgent))) {
      this.securityLogger.logSuspiciousActivity(
        req,
        `Suspicious User-Agent: ${userAgent}`,
        (req as any).user?.id
      );
      // No bloquear automáticamente, solo logear
    }

    // Validar frecuencia de requests (básica)
    this.validateRequestFrequency(req);
  }

  /**
   * Agregar headers de seguridad
   */
  private setSecurityHeaders(res: any): void {
    try {
      // Verificar si es Fastify o Express response
      const setHeaderMethod = res.header || res.setHeader;
      if (setHeaderMethod) {
        // Prevenir XSS
        setHeaderMethod.call(res, 'X-XSS-Protection', '1; mode=block');
        
        // Prevenir MIME sniffing
        setHeaderMethod.call(res, 'X-Content-Type-Options', 'nosniff');
        
        // Prevenir clickjacking
        setHeaderMethod.call(res, 'X-Frame-Options', 'DENY');
        
        // HTTPS redirect
        setHeaderMethod.call(res, 'Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
        
        // Referrer policy
        setHeaderMethod.call(res, 'Referrer-Policy', 'strict-origin-when-cross-origin');
        
        // Content Security Policy básica
        setHeaderMethod.call(res, 'Content-Security-Policy', 
          "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'");

        // Remover header que expone tecnología (si el método existe)
        if (res.removeHeader) {
          res.removeHeader('X-Powered-By');
        }
      }
    } catch (error) {
      // Si hay error al establecer headers, no fallar silenciosamente
      console.warn('Error setting security headers:', error.message);
    }
  }

  /**
   * Log de request exitoso
   */
  private logSuccessfulRequest(req: Request, responseTime: number): void {
    const user = (req as any).user;
    
    // Solo logear operaciones sensibles
    const sensitiveOperations = ['POST', 'PUT', 'DELETE'];
    const sensitiveEndpoints = ['/auth/', '/admin/', '/users/', '/reports/'];

    const isSensitive = 
      sensitiveOperations.includes(req.method) ||
      sensitiveEndpoints.some(endpoint => req.path && req.path.includes(endpoint));

    if (isSensitive) {
      this.securityLogger.logDataAccess(
        req,
        `${req.method} ${req.path}`,
        user?.id || 'anonymous',
        user?.entityId || 'unknown'
      );
    }

    // Log de performance para requests lentos
    if (responseTime > 5000) { // > 5 segundos
      this.securityLogger.logSecurityEvent({
        type: 'SUSPICIOUS_ACTIVITY',
        level: 'WARN',
        message: `Slow request: ${req.path} (${responseTime}ms)`,
        ip: this.getClientIP(req),
        userId: user?.id,
        endpoint: req.path,
        method: req.method,
        metadata: { responseTime }
      });
    }
  }

  /**
   * Log de errores de seguridad
   */
  private logSecurityError(req: Request, error: any): void {
    const user = (req as any).user;

    // Tipos de error que son preocupantes para seguridad
    const securityErrorCodes = [401, 403, 429];
    
    if (securityErrorCodes.includes(error.status)) {
      this.securityLogger.logUnauthorizedAccess(
        req,
        user?.id,
        error.message
      );
    }

    // Log general de errores
    this.securityLogger.logSecurityEvent({
      type: 'SUSPICIOUS_ACTIVITY',
      level: error.status >= 500 ? 'ERROR' : 'WARN',
      message: `Request error: ${error.message}`,
      ip: this.getClientIP(req),
      userId: user?.id,
      endpoint: req.path,
      method: req.method,
      metadata: {
        statusCode: error.status,
        errorType: error.constructor.name
      }
    });
  }

  /**
   * Sanitizar errores para producción
   */
  private sanitizeError(error: any): HttpException {
    // Mapear errores internos a mensajes genéricos
    const errorMap: Record<number, string> = {
      500: 'Error interno del servidor',
      404: 'Recurso no encontrado',
      403: 'Acceso denegado',
      401: 'No autorizado',
      400: 'Solicitud inválida',
    };

    const message = errorMap[error.status] || 'Error en la solicitud';
    
    return new HttpException(
      {
        statusCode: error.status || 500,
        message,
        timestamp: new Date().toISOString(),
      },
      error.status || HttpStatus.INTERNAL_SERVER_ERROR,
    );
  }

  /**
   * Validar frecuencia de requests básica
   */
  private validateRequestFrequency(req: Request): void {
    // Esta es una implementación básica
    // En producción se usaría Redis o similar
    const ip = this.getClientIP(req);
    const now = Date.now();
    
    // Simulación de validación de frecuencia
    // En implementación real, esto estaría en un servicio separado
  }

  /**
   * Obtener IP del cliente
   */
  private getClientIP(req: Request): string {
    return req.ip || 
           req.headers['x-forwarded-for'] as string ||
           req.headers['x-real-ip'] as string ||
           req.connection?.remoteAddress ||
           'unknown';
  }
}