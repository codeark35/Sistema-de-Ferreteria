import { Injectable } from '@nestjs/common';
import { validate as validateClass, ValidationError } from 'class-validator';
import { plainToClass } from 'class-transformer';

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  sanitizedData?: any;
}

@Injectable()
export class ValidationService {
  
  /**
   * Validar y sanitizar DTO usando class-validator
   */
  async validateDto<T extends object>(
    dtoClass: new () => T,
    data: any
  ): Promise<ValidationResult> {
    try {
      // Transformar datos planos a instancia de clase
      const dtoInstance = plainToClass(dtoClass, data);
      
      // Validar usando decoradores de class-validator
      const errors = await validateClass(dtoInstance as object);
      
      if (errors.length > 0) {
        return {
          isValid: false,
          errors: this.formatValidationErrors(errors)
        };
      }

      return {
        isValid: true,
        errors: [],
        sanitizedData: dtoInstance
      };
    } catch (error) {
      return {
        isValid: false,
        errors: [`Validation error: ${error.message}`]
      };
    }
  }

  /**
   * Sanitizar string básico (XSS, SQL injection)
   */
  sanitizeString(input: string): string {
    if (typeof input !== 'string') return '';

    return input
      // Remover scripts
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      // Remover on* events
      .replace(/\s*on\w+=("[^"]*"|'[^']*'|\S+)/gi, '')
      // Remover javascript: protocols
      .replace(/javascript:/gi, '')
      // Escapar caracteres HTML básicos
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;')
      .replace(/\//g, '&#x2F;')
      // Limpiar caracteres de control
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
      .trim();
  }

  /**
   * Validar email
   */
  validateEmail(email: string): boolean {
    const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
    return emailRegex.test(email);
  }

  /**
   * Validar contraseña segura
   */
  validatePassword(password: string): ValidationResult {
    const errors: string[] = [];

    if (!password || password.length < 8) {
      errors.push('La contraseña debe tener al menos 8 caracteres');
    }

    if (!/[a-z]/.test(password)) {
      errors.push('La contraseña debe contener al menos una letra minúscula');
    }

    if (!/[A-Z]/.test(password)) {
      errors.push('La contraseña debe contener al menos una letra mayúscula');
    }

    if (!/[0-9]/.test(password)) {
      errors.push('La contraseña debe contener al menos un número');
    }

    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
      errors.push('La contraseña debe contener al menos un carácter especial');
    }

    // Detectar patrones comunes débiles
    const weakPatterns = [
      /password/i,
      /123456/,
      /qwerty/i,
      /admin/i,
      /letmein/i,
      /welcome/i
    ];

    for (const pattern of weakPatterns) {
      if (pattern.test(password)) {
        errors.push('La contraseña no debe contener patrones comunes');
        break;
      }
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Validar número de teléfono
   */
  validatePhone(phone: string): boolean {
    // Formato internacional o local argentino
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$|^[0-9]{10,11}$/;
    const cleaned = phone.replace(/[\s\-\(\)]/g, '');
    return phoneRegex.test(cleaned);
  }

  /**
   * Validar CUIT/CUIL argentino
   */
  validateCUIT(cuit: string): boolean {
    const cleaned = cuit.replace(/[\-\s]/g, '');
    
    if (!/^\d{11}$/.test(cleaned)) {
      return false;
    }

    // Verificar dígito verificador
    const digits = cleaned.split('').map(Number);
    const multipliers = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];
    
    let sum = 0;
    for (let i = 0; i < 10; i++) {
      sum += digits[i] * multipliers[i];
    }

    const remainder = sum % 11;
    const checkDigit = remainder < 2 ? remainder : 11 - remainder;

    return checkDigit === digits[10];
  }

  /**
   * Sanitizar datos de producto
   */
  sanitizeProductData(productData: any): any {
    return {
      ...productData,
      name: this.sanitizeString(productData.name || ''),
      description: this.sanitizeString(productData.description || ''),
      sku: this.sanitizeString(productData.sku || '').toUpperCase(),
      barcode: this.sanitizeString(productData.barcode || ''),
      manufacturerCode: this.sanitizeString(productData.manufacturerCode || ''),
      // Asegurar que los precios sean números válidos
      costPrice: this.sanitizeNumber(productData.costPrice),
      retailPrice: this.sanitizeNumber(productData.retailPrice),
      wholesalePrice: this.sanitizeNumber(productData.wholesalePrice),
      // Asegurar que el stock sea entero positivo
      currentStock: this.sanitizeInteger(productData.currentStock, 0),
      minStock: this.sanitizeInteger(productData.minStock, 0),
      maxStock: productData.maxStock ? this.sanitizeInteger(productData.maxStock, 0) : null
    };
  }

  /**
   * Sanitizar número decimal
   */
  private sanitizeNumber(value: any, defaultValue: number = 0): number {
    const parsed = parseFloat(value);
    return isNaN(parsed) || parsed < 0 ? defaultValue : Math.round(parsed * 100) / 100;
  }

  /**
   * Sanitizar número entero
   */
  private sanitizeInteger(value: any, defaultValue: number = 0): number {
    const parsed = parseInt(value, 10);
    return isNaN(parsed) || parsed < 0 ? defaultValue : parsed;
  }

  /**
   * Detectar inyección SQL básica
   */
  detectSqlInjection(input: string): boolean {
    const sqlPatterns = [
      /(\b(ALTER|CREATE|DELETE|DROP|EXEC(UTE){0,1}|INSERT|MERGE|SELECT|UPDATE|UNION( ALL){0,1})\b)/i,
      /((\b(AND|OR)\b\s*)(\w+\s*)=\s*\w+(\s*--|\s*;))/i,
      /'(\s*(OR|AND)\s*)'?(\d+|'?\w+'?)\s*=\s*\2/i,
      /\b(AND|OR)\s+\d+\s*=\s*\d+/i
    ];

    return sqlPatterns.some(pattern => pattern.test(input));
  }

  /**
   * Formatear errores de validación
   */
  private formatValidationErrors(errors: ValidationError[]): string[] {
    const formattedErrors: string[] = [];

    for (const error of errors) {
      if (error.constraints) {
        formattedErrors.push(...Object.values(error.constraints));
      }

      // Recursivo para errores anidados
      if (error.children && error.children.length > 0) {
        formattedErrors.push(...this.formatValidationErrors(error.children));
      }
    }

    return formattedErrors;
  }
}