/**
 * Formatea un número como moneda colombiana (COP)
 * @param amount - Monto a formatear (número o string)
 * @returns String formateado con símbolo $ y separadores
 * @example formatCurrency(119000) => "$119.000,00"
 */
export function formatCurrency(amount: number | string): string {
  const numericAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
  
  if (isNaN(numericAmount)) {
    return '$0,00';
  }
  
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(numericAmount);
}

/**
 * Parsea un string de moneda a número
 * @param currencyString - String con formato de moneda
 * @returns Número parseado
 * @example parseCurrency("$119.000,00") => 119000
 */
export function parseCurrency(currencyString: string): number {
  const cleaned = currencyString.replace(/[^\d,]/g, '').replace(',', '.');
  return parseFloat(cleaned) || 0;
}

/**
 * Formatea un número como moneda sin símbolo
 * @param amount - Monto a formatear
 * @returns String formateado sin símbolo
 * @example formatCurrencyNoSymbol(119000) => "119.000,00"
 */
export function formatCurrencyNoSymbol(amount: number): string {
  return new Intl.NumberFormat('es-CO', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount);
}
