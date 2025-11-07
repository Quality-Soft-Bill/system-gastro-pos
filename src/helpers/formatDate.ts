/**
 * Formatea una fecha ISO a formato colombiano
 * @param isoDate - Fecha en formato ISO
 * @param includeTime - Si se incluye la hora
 * @returns String formateado
 * @example formatDate('2025-11-06') => "6 de noviembre de 2025"
 */
export function formatDate(isoDate: string, includeTime = false): string {
  const options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    ...(includeTime && { hour: '2-digit', minute: '2-digit' })
  };
  
  return new Date(isoDate).toLocaleDateString('es-CO', options);
}

/**
 * Formatea fecha a formato corto (DD/MM/YYYY)
 * @param isoDate - Fecha en formato ISO
 * @returns String formateado
 * @example formatDateShort('2025-11-06') => "06/11/2025"
 */
export function formatDateShort(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString('es-CO');
}

/**
 * Convierte input type="date" a formato ISO (YYYY-MM-DD)
 * @param dateString - String de fecha
 * @returns Fecha en formato ISO
 */
export function dateToISO(dateString: string): string {
  const date = new Date(dateString);
  return date.toISOString().split('T')[0];
}

/**
 * Obtiene la fecha de hoy en formato YYYY-MM-DD
 * @returns Fecha de hoy
 */
export function getTodayISO(): string {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Formatea timestamp completo con fecha y hora
 * @param isoTimestamp - Timestamp ISO
 * @returns String formateado
 * @example formatDateTime('2025-11-06T14:30:00Z') => "6 de nov. de 2025, 2:30 p.m."
 */
export function formatDateTime(isoTimestamp: string): string {
  return new Date(isoTimestamp).toLocaleString('es-CO', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}
