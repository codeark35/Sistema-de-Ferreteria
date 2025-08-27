/**
 * Formatea un número como precio en guaraníes paraguayos
 * @param amount - El monto a formatear
 * @returns El precio formateado con símbolo de guaraníes
 */
export const formatPrice = (amount: number | string): string => {
  const numericAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
  
  // Verificar si es un número válido
  if (isNaN(numericAmount)) {
    return '₲0';
  }
  
  // Formatear como número entero con separadores de miles
  return `₲${Math.round(numericAmount).toLocaleString('es-PY')}`;
};

/**
 * Formatea un número como precio simple sin símbolo
 * @param amount - El monto a formatear
 * @returns El precio formateado sin símbolo
 */
export const formatAmount = (amount: number | string): string => {
  const numericAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
  
  if (isNaN(numericAmount)) {
    return '0';
  }
  
  return Math.round(numericAmount).toLocaleString('es-PY');
};
