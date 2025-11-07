import { useState, useEffect, useCallback } from "react";

/**
 * Props para el hook usePagination
 */
interface UsePaginationProps {
  /** Página inicial (default: 1) */
  initialPage?: number;
  /** Elementos por página inicial (default: 10) */
  initialLimit?: number;
  /** Total de elementos en la colección */
  totalItems: number;
  /** Callback cuando cambia la página o el límite */
  onPageChange?: (page: number, limit: number) => void;
}

/**
 * Valores retornados por el hook usePagination
 */
interface UsePaginationReturn {
  /** Página actual (1-indexed) */
  currentPage: number;
  /** Elementos mostrados por página */
  itemsPerPage: number;
  /** Total de páginas calculadas */
  totalPages: number;
  /** Establecer página específica */
  setPage: (page: number) => void;
  /** Ir a la siguiente página */
  nextPage: () => void;
  /** Ir a la página anterior */
  prevPage: () => void;
  /** Ir a la primera página */
  firstPage: () => void;
  /** Ir a la última página */
  lastPage: () => void;
  /** Cambiar cantidad de elementos por página */
  setItemsPerPage: (limit: number) => void;
  /** Indica si se puede avanzar a la siguiente página */
  canGoNext: boolean;
  /** Indica si se puede retroceder a la página anterior */
  canGoPrev: boolean;
  /** Índice del primer elemento en la página actual (0-indexed) */
  startIndex: number;
  /** Índice del último elemento en la página actual (0-indexed) */
  endIndex: number;
  /** Resetear paginación a valores iniciales */
  reset: () => void;
}

/**
 * Hook personalizado para manejar la lógica de paginación
 * 
 * Encapsula toda la lógica de estado y cálculos relacionados con paginación,
 * facilitando su reutilización en cualquier componente que necesite paginar datos.
 * 
 * @example
 * // Uso básico
 * const pagination = usePagination({
 *   totalItems: 100,
 *   initialPage: 1,
 *   initialLimit: 10
 * });
 * 
 * // Usar con callback
 * const pagination = usePagination({
 *   totalItems: productos.length,
 *   onPageChange: (page, limit) => {
 *     fetchProductos(page, limit);
 *   }
 * });
 * 
 * @example
 * // Uso en componente
 * function MiComponente() {
 *   const [data, setData] = useState([]);
 *   const pagination = usePagination({
 *     totalItems: data.length,
 *     initialLimit: 20
 *   });
 *   
 *   // Obtener datos paginados
 *   const paginatedData = data.slice(
 *     pagination.startIndex,
 *     pagination.endIndex + 1
 *   );
 *   
 *   return (
 *     <div>
 *       {paginatedData.map(item => <Item key={item.id} {...item} />)}
 *       <Pagination
 *         currentPage={pagination.currentPage}
 *         totalPages={pagination.totalPages}
 *         onPageChange={pagination.setPage}
 *       />
 *     </div>
 *   );
 * }
 */
export const usePagination = ({
  initialPage = 1,
  initialLimit = 10,
  totalItems,
  onPageChange,
}: UsePaginationProps): UsePaginationReturn => {
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [itemsPerPage, setItemsPerPageState] = useState(initialLimit);

  // Calcular total de páginas
  const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));

  // Validar que la página actual no exceda el total de páginas
  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  // Calcular índices de inicio y fin
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage - 1, totalItems - 1);

  // Estados de navegación
  const canGoNext = currentPage < totalPages;
  const canGoPrev = currentPage > 1;

  // Función para cambiar de página con validación
  const setPage = useCallback(
    (page: number) => {
      const validPage = Math.max(1, Math.min(page, totalPages));
      if (validPage !== currentPage) {
        setCurrentPage(validPage);
        onPageChange?.(validPage, itemsPerPage);
      }
    },
    [currentPage, totalPages, itemsPerPage, onPageChange]
  );

  // Ir a la siguiente página
  const nextPage = useCallback(() => {
    if (canGoNext) {
      setPage(currentPage + 1);
    }
  }, [canGoNext, currentPage, setPage]);

  // Ir a la página anterior
  const prevPage = useCallback(() => {
    if (canGoPrev) {
      setPage(currentPage - 1);
    }
  }, [canGoPrev, currentPage, setPage]);

  // Ir a la primera página
  const firstPage = useCallback(() => {
    setPage(1);
  }, [setPage]);

  // Ir a la última página
  const lastPage = useCallback(() => {
    setPage(totalPages);
  }, [totalPages, setPage]);

  // Cambiar elementos por página
  const setItemsPerPage = useCallback(
    (limit: number) => {
      const validLimit = Math.max(1, limit);
      setItemsPerPageState(validLimit);
      // Resetear a página 1 cuando cambia el límite
      setCurrentPage(1);
      onPageChange?.(1, validLimit);
    },
    [onPageChange]
  );

  // Resetear a valores iniciales
  const reset = useCallback(() => {
    setCurrentPage(initialPage);
    setItemsPerPageState(initialLimit);
    onPageChange?.(initialPage, initialLimit);
  }, [initialPage, initialLimit, onPageChange]);

  return {
    currentPage,
    itemsPerPage,
    totalPages,
    setPage,
    nextPage,
    prevPage,
    firstPage,
    lastPage,
    setItemsPerPage,
    canGoNext,
    canGoPrev,
    startIndex,
    endIndex,
    reset,
  };
};

/**
 * Hook simplificado para paginación básica sin cálculo de índices
 * Útil cuando la paginación se maneja en el backend
 */
export const useSimplePagination = (
  initialPage = 1,
  totalPages: number,
  onPageChange?: (page: number) => void
) => {
  const [currentPage, setCurrentPage] = useState(initialPage);

  const setPage = useCallback(
    (page: number) => {
      const validPage = Math.max(1, Math.min(page, totalPages));
      if (validPage !== currentPage) {
        setCurrentPage(validPage);
        onPageChange?.(validPage);
      }
    },
    [currentPage, totalPages, onPageChange]
  );

  return {
    currentPage,
    setPage,
    nextPage: () => setPage(currentPage + 1),
    prevPage: () => setPage(currentPage - 1),
    canGoNext: currentPage < totalPages,
    canGoPrev: currentPage > 1,
  };
};
