import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../common/prisma/prisma.service';
import * as bcrypt from 'bcryptjs';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async login(loginDto: LoginDto) {
    const { email, password } = loginDto;

    // Buscar usuario por email con entidad
    const user = await this.prisma.user.findUnique({
      where: { email },
      include: {
        entity: true,
      },
    });

    if (!user) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    // Verificar contraseña
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    // Generar token JWT
    const payload = {
      sub: user.id,
      email: user.email,
      username: user.username,
      role: user.role,
    };

    const token = this.jwtService.sign(payload);

    return {
      access_token: token,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
      },
    };
  }

  async register(registerDto: RegisterDto) {
    const { firstName, lastName, email, password, phone, businessName } = registerDto;

    // Verificar si el email ya existe
    const existingUser = await this.prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new ConflictException('Este email ya está registrado');
    }

    // Hash de la contraseña
    const hashedPassword = await bcrypt.hash(password, 10);

    // Crear entidad para el usuario (su propia ferretería/negocio)
    const entityName = businessName || `Negocio de ${firstName} ${lastName}`;
    const entity = await this.prisma.entity.create({
      data: {
        name: entityName,
        businessName: businessName,
        status: 'ACTIVE',
      },
    });

    // Crear el usuario
    const username = email.split('@')[0]; // Usar la parte del email antes del @ como username
    const user = await this.prisma.user.create({
      data: {
        firstName,
        lastName,
        email,
        username,
        password: hashedPassword,
        phone,
        role: 'manager', // El usuario registrado es gerente con membresía demo
        status: 'ACTIVE',
        entityId: entity.id,
      },
      include: {
        entity: true,
      },
    });

    // Obtener el plan demo
    const demoPlan = await this.prisma.membershipPlan.findUnique({
      where: { name: 'Demo' },
    });

    if (demoPlan) {
      // Crear membresía demo para el usuario
      const startDate = new Date();
      const expireDate = new Date();
      expireDate.setDate(startDate.getDate() + demoPlan.durationDays);

      await this.prisma.membership.create({
        data: {
          userId: user.id,
          planId: demoPlan.id,
          status: 'ACTIVE',
          startDate: startDate,
          expirationDate: expireDate,
          price: 0,
        },
      });
    }

    // Generar token JWT
    const payload = {
      sub: user.id,
      email: user.email,
      username: user.username,
      role: user.role,
    };

    const token = this.jwtService.sign(payload);

    return {
      access_token: token,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        entity: user.entity,
      },
    };
  }

  async validateUser(payload: any) {
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      include: {
        entity: true,
      },
    });

    if (!user || user.status !== 'ACTIVE') {
      throw new UnauthorizedException('Usuario no autorizado');
    }

    return user;
  }
}
