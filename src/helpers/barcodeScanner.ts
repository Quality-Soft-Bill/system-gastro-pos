import { RUTA } from './rutas';

/**
 * Valida si un string es un código de barras válido
 * Formatos típicos: EAN-8 (8 dígitos), EAN-13 (13 dígitos), UPC (12 dígitos)
 * @param value - String a validar
 * @returns true si es un código de barras válido
 */
export function isValidBarcode(value: string): boolean {
  return /^\d{8,13}$/.test(value);
}

/**
 * Busca un ingrediente por código de barras
 * @param codigo - Código de barras a buscar
 * @param token - Token de autenticación
 * @returns Ingrediente encontrado o null
 */
export async function buscarIngredientePorCodigoBarras(
  codigo: string, 
  token: string
): Promise<any | null> {
  try {
    const res = await fetch(
      `${RUTA}/ingredientes?codigo_barras=${codigo}`,
      {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );

    if (!res.ok) return null;
    
    const data = await res.json();
    return data.data?.[0] || null;
  } catch (error) {
    console.error('Error buscando ingrediente:', error);
    return null;
  }
}

/**
 * Busca un producto por código de barras o SKU
 * @param codigo - Código de barras o SKU a buscar
 * @param token - Token de autenticación
 * @returns Producto encontrado o null
 */
export async function buscarProductoPorCodigoBarras(
  codigo: string, 
  token: string
): Promise<any | null> {
  try {
    const res = await fetch(
      `${RUTA}/productos?sku=${codigo}`,
      {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );

    if (!res.ok) return null;
    
    const data = await res.json();
    return data.data?.[0] || null;
  } catch (error) {
    console.error('Error buscando producto:', error);
    return null;
  }
}

/**
 * Busca un item (producto o ingrediente) por código de barras
 * Intenta primero buscar como ingrediente, luego como producto
 * @param codigo - Código de barras a buscar
 * @param token - Token de autenticación
 * @returns Objeto con tipo y item encontrado, o null
 */
export async function buscarItemPorCodigoBarras(
  codigo: string,
  token: string
): Promise<{ tipo: 'PRODUCTO' | 'INGREDIENTE'; item: any } | null> {
  // Intentar primero como ingrediente
  const ingrediente = await buscarIngredientePorCodigoBarras(codigo, token);
  if (ingrediente) {
    return { tipo: 'INGREDIENTE', item: ingrediente };
  }

  // Luego intentar como producto
  const producto = await buscarProductoPorCodigoBarras(codigo, token);
  if (producto) {
    return { tipo: 'PRODUCTO', item: producto };
  }

  return null;
}
