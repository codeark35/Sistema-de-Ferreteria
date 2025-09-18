import { Injectable, Logger } from '@nestjs/common';
import { Request } from 'express';

export interface SecurityEvent {
  type: 'AUTH_ATTEMPT' | 'AUTH_SUCCESS' | 'AUTH_FAILURE' | 'UNAUTHORIZED_ACCESS' | 
        'RATE_LIMIT_EXCEEDED' | 'SUSPICIOUS_ACTIVITY' | 'DATA_ACCESS' | 'ADMIN_ACTION' |
        'SYSTEM_START' | 'SYSTEM_SHUTDOWN' | 'CONFIG_CHANGE';
  level: 'INFO' | 'WARN' | 'ERROR' | 'CRITICAL';
  message: string;
  ip: string;
  userAgent?: string;
  userId?: string;
  entityId?: string;
  endpoint?: string;
  method?: string;
  payload?: any;
  timestamp: Date;
  metadata?: Record<string, any>;
}

@Injectable()
export class SecurityLoggerService {
  private readonly logger = new Logger(SecurityLoggerService.name);
  private securityLogs: SecurityEvent[] = [];
  private readonly maxLogs = 10000; // Mantener últimos 10k logs en memoria

  /**
   * Registrar evento de seguridad
   */
  logSecurityEvent(event: Omit<SecurityEvent, 'timestamp'>): void {
    const securityEvent: SecurityEvent = {
      ...event,
      timestamp: new Date()
    };

    // Agregar a memoria
    this.securityLogs.push(securityEvent);

    // Mantener límite de logs
    if (this.securityLogs.length > this.maxLogs) {
      this.securityLogs = this.securityLogs.slice(-this.maxLogs);
    }

    // Log basado en nivel
    const logMessage = this.formatLogMessage(securityEvent);
    
    switch (event.level) {
      case 'INFO':
        this.logger.log(logMessage);
        break;
      case 'WARN':
        this.logger.warn(logMessage);
        break;
      case 'ERROR':
        this.logger.error(logMessage);
        break;
      case 'CRITICAL':
        this.logger.error(`🚨 CRITICAL SECURITY EVENT: ${logMessage}`);
        // Aquí se podría enviar alertas adicionales
        break;
    }
  }

  /**
   * Log de intento de autenticación
   */
  logAuthAttempt(req: Request, email: string, success: boolean): void {
    this.logSecurityEvent({
      type: success ? 'AUTH_SUCCESS' : 'AUTH_FAILURE',
      level: success ? 'INFO' : 'WARN',
      message: `Authentication ${success ? 'successful' : 'failed'} for email: ${email}`,
      ip: this.getClientIP(req),
      userAgent: req.headers['user-agent'],
      endpoint: req.path,
      method: req.method,
      metadata: { email }
    });
  }

  /**
   * Log de acceso no autorizado
   */
  logUnauthorizedAccess(req: Request, userId?: string, reason?: string): void {
    this.logSecurityEvent({
      type: 'UNAUTHORIZED_ACCESS',
      level: 'ERROR',
      message: `Unauthorized access attempt${reason ? `: ${reason}` : ''}`,
      ip: this.getClientIP(req),
      userAgent: req.headers['user-agent'],
      userId,
      endpoint: req.path,
      method: req.method,
      metadata: { reason }
    });
  }

  /**
   * Log de rate limiting excedido
   */
  logRateLimitExceeded(req: Request, userId?: string): void {
    this.logSecurityEvent({
      type: 'RATE_LIMIT_EXCEEDED',
      level: 'WARN',
      message: 'Rate limit exceeded',
      ip: this.getClientIP(req),
      userAgent: req.headers['user-agent'],
      userId,
      endpoint: req.path,
      method: req.method
    });
  }

  /**
   * Log de actividad sospechosa
   */
  logSuspiciousActivity(req: Request, description: string, userId?: string): void {
    this.logSecurityEvent({
      type: 'SUSPICIOUS_ACTIVITY',
      level: 'CRITICAL',
      message: `Suspicious activity detected: ${description}`,
      ip: this.getClientIP(req),
      userAgent: req.headers['user-agent'],
      userId,
      endpoint: req.path,
      method: req.method,
      metadata: { description }
    });
  }

  /**
   * Log de acceso a datos sensibles
   */
  logDataAccess(req: Request, dataType: string, userId: string, entityId: string): void {
    this.logSecurityEvent({
      type: 'DATA_ACCESS',
      level: 'INFO',
      message: `Data access: ${dataType}`,
      ip: this.getClientIP(req),
      userAgent: req.headers['user-agent'],
      userId,
      entityId,
      endpoint: req.path,
      method: req.method,
      metadata: { dataType }
    });
  }

  /**
   * Log de acción administrativa
   */
  logAdminAction(req: Request, action: string, userId: string, targetData?: any): void {
    this.logSecurityEvent({
      type: 'ADMIN_ACTION',
      level: 'WARN',
      message: `Admin action: ${action}`,
      ip: this.getClientIP(req),
      userAgent: req.headers['user-agent'],
      userId,
      endpoint: req.path,
      method: req.method,
      metadata: { action, targetData }
    });
  }

  /**
   * Obtener logs de seguridad recientes
   */
  getRecentSecurityLogs(limit: number = 100): SecurityEvent[] {
    return this.securityLogs
      .slice(-limit)
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }

  /**
   * Obtener estadísticas de seguridad
   */
  getSecurityStats() {
    const now = new Date();
    const last24h = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const last1h = new Date(now.getTime() - 60 * 60 * 1000);

    const recent24h = this.securityLogs.filter(log => log.timestamp >= last24h);
    const recent1h = this.securityLogs.filter(log => log.timestamp >= last1h);

    return {
      totalLogs: this.securityLogs.length,
      last24Hours: {
        total: recent24h.length,
        authFailures: recent24h.filter(log => log.type === 'AUTH_FAILURE').length,
        unauthorizedAccess: recent24h.filter(log => log.type === 'UNAUTHORIZED_ACCESS').length,
        rateLimitExceeded: recent24h.filter(log => log.type === 'RATE_LIMIT_EXCEEDED').length,
        criticalEvents: recent24h.filter(log => log.level === 'CRITICAL').length
      },
      lastHour: {
        total: recent1h.length,
        authFailures: recent1h.filter(log => log.type === 'AUTH_FAILURE').length,
        unauthorizedAccess: recent1h.filter(log => log.type === 'UNAUTHORIZED_ACCESS').length,
        criticalEvents: recent1h.filter(log => log.level === 'CRITICAL').length
      },
      topIPs: this.getTopIPs(recent24h),
      suspiciousPatterns: this.detectSuspiciousPatterns(recent24h)
    };
  }

  /**
   * Formatear mensaje de log
   */
  private formatLogMessage(event: SecurityEvent): string {
    return `[${event.type}] ${event.message} | IP: ${event.ip} | User: ${event.userId || 'anonymous'} | ${event.endpoint || 'N/A'}`;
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

  /**
   * Obtener IPs más activas
   */
  private getTopIPs(logs: SecurityEvent[]): Array<{ip: string, count: number}> {
    const ipCounts = logs.reduce((acc, log) => {
      acc[log.ip] = (acc[log.ip] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(ipCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .map(([ip, count]) => ({ ip, count }));
  }

  /**
   * Detectar patrones sospechosos
   */
  private detectSuspiciousPatterns(logs: SecurityEvent[]): string[] {
    const patterns: string[] = [];

    // Múltiples fallos de autenticación desde la misma IP
    const authFailuresByIP = logs
      .filter(log => log.type === 'AUTH_FAILURE')
      .reduce((acc, log) => {
        acc[log.ip] = (acc[log.ip] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

    for (const [ip, count] of Object.entries(authFailuresByIP)) {
      if (count >= 5) {
        patterns.push(`Multiple auth failures from IP ${ip} (${count} attempts)`);
      }
    }

    // Acceso desde múltiples IPs para el mismo usuario
    const userIPs = logs
      .filter(log => log.userId)
      .reduce((acc, log) => {
        if (!acc[log.userId!]) acc[log.userId!] = new Set();
        acc[log.userId!].add(log.ip);
        return acc;
      }, {} as Record<string, Set<string>>);

    for (const [userId, ips] of Object.entries(userIPs)) {
      if (ips.size >= 3) {
        patterns.push(`User ${userId} accessed from ${ips.size} different IPs`);
      }
    }

    return patterns;
  }
}