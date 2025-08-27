import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TenantInterceptor implements NestInterceptor {
  constructor(private prisma: PrismaService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (user && user.entityId) {
      // Aquí podríamos implementar lógica adicional para el tenant
      // Por ejemplo, modificar las consultas automáticamente
      request.entityId = user.entityId;
    }

    return next.handle();
  }
}
