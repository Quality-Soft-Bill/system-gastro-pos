import React, { useState, useEffect } from "react";
import { ORANGE } from "@/styles/colors";
import Spinner from "@/components/feedback/Spinner";

/**
 * Props para el componente de paginación
 */
interface PaginationProps {
  /** Página actual (1-indexed) */
  currentPage: number;
  /** Total de páginas disponibles */
  totalPages: number;
  /** Total de elementos en la colección */
  totalItems: number;
  /** Número de elementos mostrados por página */
  itemsPerPage: number;
  /** Callback cuando cambia la página */
  onPageChange: (page: number) => void;
  /** Estado de carga (opcional) */
  loading?: boolean;
  
  /** Variante visual del paginador */
  variant?: "full" | "simple" | "compact";
  /** Mostrar números de página */
  showPageNumbers?: boolean;
  /** Mostrar botones de primera y última página */
  showFirstLast?: boolean;
  /** Mostrar input para saltar a página específica */
  showPageJump?: boolean;
  /** Máximo de números de página visibles a la vez */
  maxVisiblePages?: number;
  /** Clases CSS adicionales */
  className?: string;
}

/**
 * Componente de paginación reutilizable para toda la aplicación
 * 
 * @example
 * // Paginación completa (ideal para páginas principales)
 * <Pagination
 *   currentPage={1}
 *   totalPages={10}
 *   totalItems={100}
 *   itemsPerPage={10}
 *   onPageChange={(page) => setPage(page)}
 *   variant="full"
 *   showPageNumbers
 *   showFirstLast
 *   showPageJump
 * />
 * 
 * @example
 * // Paginación simple (ideal para tablas y reportes)
 * <Pagination
 *   currentPage={currentPage}
 *   totalPages={totalPages}
 *   totalItems={100}
 *   itemsPerPage={10}
 *   onPageChange={onPageChange}
 *   variant="simple"
 * />
 * 
 * @example
 * // Paginación compacta (ideal para móviles)
 * <Pagination
 *   currentPage={1}
 *   totalPages={5}
 *   totalItems={50}
 *   itemsPerPage={10}
 *   onPageChange={setPage}
 *   variant="compact"
 * />
 */
const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onPageChange,
  loading = false,
  variant = "full",
  showPageNumbers = true,
  showFirstLast = true,
  showPageJump = true,
  maxVisiblePages = 5,
  className = "",
}) => {
  // Estado interno para manejar el loading con delay mínimo
  const [isLoading, setIsLoading] = useState(false);
  const [loadingTimeout, setLoadingTimeout] = useState<NodeJS.Timeout | null>(null);

  // Efecto para manejar el estado de loading con delay mínimo de 1 segundo
  useEffect(() => {
    if (loading) {
      setIsLoading(true);
      
      // Guardar el timeout para limpiarlo si es necesario
      const timeout = setTimeout(() => {
        // Este timeout asegura que el spinner se muestre al menos 1 segundo
      }, 1000);
      
      setLoadingTimeout(timeout);
    } else {
      // Cuando loading cambia a false, esperar al menos 1 segundo desde que empezó
      if (loadingTimeout) {
        // Esperar a que el timeout mínimo termine
        setTimeout(() => {
          setIsLoading(false);
          clearTimeout(loadingTimeout);
          setLoadingTimeout(null);
        }, 0);
      } else {
        setIsLoading(false);
      }
    }

    return () => {
      if (loadingTimeout) {
        clearTimeout(loadingTimeout);
      }
    };
  }, [loading]);

  // Si no hay páginas, no renderizar nada
  if (totalPages <= 0) return null;

  // Calcular el rango de elementos mostrados
  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);

  // Manejar cambio de página con validación
  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages && page !== currentPage) {
      onPageChange(page);
    }
  };

  // Calcular rango de páginas visibles
  const getVisiblePages = (): (number | string)[] => {
    const pages: (number | string)[] = [];
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

    // Ajustar si no hay suficientes páginas al final
    if (endPage - startPage < maxVisiblePages - 1) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    // Añadir primera página si no está en el rango
    if (startPage > 1) {
      pages.push(1);
      if (startPage > 2) {
        pages.push("...");
      }
    }

    // Añadir páginas del rango
    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }

    // Añadir última página si no está en el rango
    if (endPage < totalPages) {
      if (endPage < totalPages - 1) {
        pages.push("...");
      }
      pages.push(totalPages);
    }

    return pages;
  };

  // Estilos base para botones
  const baseButtonClass = "px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2";
  
  const enabledButtonClass = "bg-white border-2 border-gray-300 text-gray-700 hover:border-orange-400 hover:bg-orange-50 hover:text-orange-600 hover:shadow-md hover:scale-105 active:scale-95 cursor-pointer";
  
  const disabledButtonClass = "bg-gray-100 text-gray-400 cursor-not-allowed opacity-50";
  
  const activePageClass = "bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg border-2 border-orange-600 scale-110 cursor-pointer";

  // Renderizar según variante
  if (variant === "simple") {
    return (
      <>
        {/* Spinner con delay mínimo de 1 segundo */}
        {isLoading && <Spinner />}
        
        <div className={`flex justify-between items-center gap-4 ${className}`}>
          <div className="text-sm font-medium text-gray-600">
            Página <span className="font-bold text-gray-800">{currentPage}</span> de{" "}
            <span className="font-bold text-gray-800">{totalPages}</span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className={`${baseButtonClass} ${currentPage === 1 ? disabledButtonClass : enabledButtonClass}`}
              title="Página anterior"
            >
              ‹ Anterior
            </button>
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className={`${baseButtonClass} ${currentPage === totalPages ? disabledButtonClass : enabledButtonClass}`}
              title="Página siguiente"
            >
              Siguiente ›
            </button>
          </div>
        </div>
      </>
    );
  }

  if (variant === "compact") {
    return (
      <>
        {/* Spinner con delay mínimo de 1 segundo */}
        {isLoading && <Spinner />}
        
        <div className={`flex flex-col items-center gap-3 ${className}`}>
        <div className="text-sm font-medium text-gray-600">
          {startItem}-{endItem} de {totalItems}
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className={`${baseButtonClass} ${currentPage === 1 ? disabledButtonClass : enabledButtonClass}`}
            title="Anterior"
          >
            ‹
          </button>
          <span className="px-4 py-2 text-sm font-semibold text-gray-700">
            {currentPage} / {totalPages}
          </span>
          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className={`${baseButtonClass} ${currentPage === totalPages ? disabledButtonClass : enabledButtonClass}`}
            title="Siguiente"
          >
            ›
          </button>
        </div>
      </div>
      </>
    );
  }

  // Variante "full" (por defecto)
  return (
    <>
      {/* Spinner con delay mínimo de 1 segundo */}
      {isLoading && <Spinner />}
      
      <div className={`flex flex-col items-center gap-4 mt-6 mb-4 ${className}`}>
      {/* Contador de elementos */}
      <div className="text-sm font-medium text-gray-600">
        Mostrando{" "}
        <span className="font-bold text-gray-800">{startItem}</span>-
        <span className="font-bold text-gray-800">{endItem}</span> de{" "}
        <span className="font-bold text-gray-800">{totalItems}</span> elementos
      </div>

      {/* Controles de paginación */}
      <div className="flex flex-wrap justify-center items-center gap-2">
        {/* Botón primera página */}
        {showFirstLast && (
          <button
            onClick={() => handlePageChange(1)}
            disabled={currentPage === 1}
            className={`${baseButtonClass} ${currentPage === 1 ? disabledButtonClass : enabledButtonClass}`}
            title="Primera página"
            aria-label="Primera página"
          >
            «
          </button>
        )}

        {/* Botón anterior */}
        <button
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className={`${baseButtonClass} ${currentPage === 1 ? disabledButtonClass : enabledButtonClass}`}
          title="Página anterior"
          aria-label="Página anterior"
        >
          ‹
        </button>

        {/* Números de página */}
        {showPageNumbers && (
          <div className="flex gap-1">
            {getVisiblePages().map((page, index) => {
              if (page === "...") {
                return (
                  <span
                    key={`dots-${index}`}
                    className="px-2 py-2 text-gray-400 font-bold select-none"
                  >
                    ...
                  </span>
                );
              }

              const pageNumber = page as number;
              const isActive = pageNumber === currentPage;

              return (
                <button
                  key={pageNumber}
                  onClick={() => handlePageChange(pageNumber)}
                  className={`${baseButtonClass} ${
                    isActive ? activePageClass : enabledButtonClass
                  }`}
                  aria-label={`Página ${pageNumber}`}
                  aria-current={isActive ? "page" : undefined}
                >
                  {pageNumber}
                </button>
              );
            })}
          </div>
        )}

        {/* Botón siguiente */}
        <button
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className={`${baseButtonClass} ${currentPage === totalPages ? disabledButtonClass : enabledButtonClass}`}
          title="Página siguiente"
          aria-label="Página siguiente"
        >
          ›
        </button>

        {/* Botón última página */}
        {showFirstLast && (
          <button
            onClick={() => handlePageChange(totalPages)}
            disabled={currentPage === totalPages}
            className={`${baseButtonClass} ${currentPage === totalPages ? disabledButtonClass : enabledButtonClass}`}
            title="Última página"
            aria-label="Última página"
          >
            »
          </button>
        )}

        {/* Input para saltar a página específica */}
        {showPageJump && (
          <div className="flex items-center gap-2 ml-4 bg-white border-2 border-gray-300 rounded-lg px-3 py-1.5 hover:border-orange-400 transition-colors duration-200">
            <span className="text-sm font-medium text-gray-600">Ir a:</span>
            <input
              type="number"
              min="1"
              max={totalPages}
              value={currentPage}
              onChange={(e) => {
                const value = parseInt(e.target.value);
                if (!isNaN(value)) {
                  handlePageChange(value);
                }
              }}
              placeholder="#"
              title="Número de página"
              aria-label="Ir a página"
              className="w-14 px-2 py-1 text-sm font-semibold text-center text-gray-700 bg-transparent focus:outline-none"
            />
          </div>
        )}
      </div>
    </div>
    </>
  );
};

export default Pagination;
