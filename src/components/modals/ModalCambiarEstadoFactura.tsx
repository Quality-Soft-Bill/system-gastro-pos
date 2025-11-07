"use client";

import React, { useState, useEffect } from 'react';
import { FileText, AlertCircle, CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import { EstadoFacturaProveedor, IFacturaProveedorEncabezado } from '@/types/models';
import { formatCurrency } from '@/helpers/formatCurrency';
import { ORANGE } from '@/styles/colors';

interface ModalCambiarEstadoFacturaProps {
  isOpen: boolean;
  onClose: () => void;
  factura: IFacturaProveedorEncabezado | null;
  onEstadoChanged: (nuevoEstado: EstadoFacturaProveedor) => Promise<boolean>;
}

const ModalCambiarEstadoFactura: React.FC<ModalCambiarEstadoFacturaProps> = ({
  isOpen,
  onClose,
  factura,
  onEstadoChanged
}) => {
  const [nuevoEstado, setNuevoEstado] = useState<EstadoFacturaProveedor | ''>('');
  const [isUpdating, setIsUpdating] = useState(false);

  // Resetear estado cuando se abre el modal
  useEffect(() => {
    if (isOpen && factura && factura.estado) {
      setNuevoEstado(factura.estado);
    }
  }, [isOpen, factura]);

  if (!isOpen || !factura) return null;

  const estadoActual = factura.estado;

  // Configuración de estados con colores y descripciones
  const estadosConfig = {
    REGISTRADA: {
      label: 'Registrada',
      color: 'bg-blue-100 text-blue-800 border-blue-300',
      icon: <FileText size={18} className="text-blue-600" />,
      descripcion: 'Factura registrada, pendiente de pago'
    },
    PAGADA: {
      label: 'Pagada',
      color: 'bg-green-100 text-green-800 border-green-300',
      icon: <CheckCircle2 size={18} className="text-green-600" />,
      descripcion: 'Factura pagada y procesada'
    },
    ANULADA: {
      label: 'Anulada',
      color: 'bg-red-100 text-red-800 border-red-300',
      icon: <XCircle size={18} className="text-red-600" />,
      descripcion: 'Factura anulada, sin efecto contable'
    }
  } as const;

  // Obtener configuración del estado actual de forma segura
  const estadoConfig = estadoActual ? estadosConfig[estadoActual as keyof typeof estadosConfig] : null;

  // Determinar si el cambio es válido
  const cambioNoValido = nuevoEstado === estadoActual || !nuevoEstado;

  // Determinar advertencias según el cambio de estado
  const obtenerAdvertencia = () => {
    if (estadoActual === 'ANULADA') {
      return {
        tipo: 'error' as const,
        mensaje: 'No se puede cambiar el estado de una factura ANULADA'
      };
    }

    // REGISTRADA → PAGADA
    if (nuevoEstado === 'PAGADA' && estadoActual === 'REGISTRADA') {
      return {
        tipo: 'warning' as const,
        mensaje: 'Al marcar como PAGADA, se procesará el pago. Esta acción afecta el registro contable.'
      };
    }

    // Cualquier estado → ANULADA
    if (nuevoEstado === 'ANULADA') {
      return {
        tipo: 'error' as const,
        mensaje: 'Al ANULAR esta factura, quedará sin efecto. Esta acción es irreversible y se mantendrá registro para auditoría.'
      };
    }

    // PAGADA → REGISTRADA
    if (nuevoEstado === 'REGISTRADA' && estadoActual === 'PAGADA') {
      return {
        tipo: 'warning' as const,
        mensaje: 'Cambiar de PAGADA a REGISTRADA revertirá el registro de pago. Use con precaución.'
      };
    }

    return null;
  };

  const advertencia = obtenerAdvertencia();

  const handleConfirmar = async () => {
    if (cambioNoValido) return;
    if (estadoActual === 'ANULADA') return;
    if (!nuevoEstado) return;

    setIsUpdating(true);
    try {
      const success = await onEstadoChanged(nuevoEstado as EstadoFacturaProveedor);
      
      if (success) {
        onClose();
      }
    } finally {
      setIsUpdating(false);
    }
  };

  const handleCancel = () => {
    if (!isUpdating) {
      onClose();
    }
  };

  return (
    <div 
      className="fixed inset-0 flex items-center justify-center backdrop-blur-md bg-white/30 dark:bg-black/20 z-[201]"
      onClick={handleCancel}
    >
      <div 
        className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-xl mx-4 overflow-hidden animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div 
          className="px-6 py-4 border-b border-gray-200 dark:border-gray-700"
          style={{ backgroundColor: ORANGE }}
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-lg">
              <FileText size={24} className="text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">
                Cambiar Estado de Factura
              </h2>
              <p className="text-sm text-white/90 mt-1">
                Factura #{factura.numero_factura_proveedor}
              </p>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="px-6 py-5 space-y-5">
          {/* Información de la Factura */}
          <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4 space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600 dark:text-gray-400">Proveedor:</span>
              <span className="text-sm font-semibold text-gray-900 dark:text-white">
                {factura.proveedor?.nombre || 'N/A'}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600 dark:text-gray-400">Total Factura:</span>
              <span className="text-sm font-bold" style={{ color: ORANGE }}>
                {formatCurrency(factura.monto_total)}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600 dark:text-gray-400">Estado Actual:</span>
              <span className={`text-sm font-medium px-3 py-1 rounded-full border ${estadoConfig?.color || 'bg-gray-100 text-gray-800 border-gray-300'}`}>
                {estadoConfig?.label || estadoActual}
              </span>
            </div>
          </div>

          {/* Selector de Nuevo Estado */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
              Seleccionar Nuevo Estado *
            </label>
            <div className="space-y-2">
              {Object.entries(estadosConfig).map(([estado, config]) => {
                const isDisabled = estadoActual === 'ANULADA' || estado === estadoActual;
                const isSelected = nuevoEstado === estado;

                return (
                  <button
                    key={estado}
                    type="button"
                    onClick={() => !isDisabled && setNuevoEstado(estado as EstadoFacturaProveedor)}
                    disabled={isDisabled || isUpdating}
                    className={`
                      w-full p-4 rounded-lg border-2 transition-all text-left
                      ${isSelected 
                        ? 'border-orange-500 bg-orange-50 dark:bg-orange-900/20' 
                        : 'border-gray-200 dark:border-gray-600 hover:border-orange-300'
                      }
                      ${isDisabled 
                        ? 'opacity-50 cursor-not-allowed' 
                        : 'cursor-pointer hover:shadow-md'
                      }
                    `}
                  >
                    <div className="flex items-center gap-3">
                      {/* Radio Button */}
                      <div className={`
                        w-5 h-5 rounded-full border-2 flex items-center justify-center
                        ${isSelected 
                          ? 'border-orange-500' 
                          : 'border-gray-300 dark:border-gray-500'
                        }
                      `}>
                        {isSelected && (
                          <div 
                            className="w-3 h-3 rounded-full" 
                            style={{ backgroundColor: ORANGE }}
                          />
                        )}
                      </div>

                      {/* Icon */}
                      {config.icon}

                      {/* Content */}
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-gray-900 dark:text-white">
                            {config.label}
                          </span>
                          {estado === estadoActual && (
                            <span className="text-xs px-2 py-0.5 bg-gray-200 dark:bg-gray-600 rounded-full text-gray-600 dark:text-gray-300">
                              Actual
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                          {config.descripcion}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Advertencia si aplica */}
          {advertencia && nuevoEstado && nuevoEstado !== estadoActual && (
            <div className={`
              rounded-lg p-4 border-l-4
              ${advertencia.tipo === 'error' 
                ? 'bg-red-50 border-red-500 dark:bg-red-900/20' 
                : 'bg-yellow-50 border-yellow-500 dark:bg-yellow-900/20'
              }
            `}>
              <div className="flex gap-3">
                <AlertCircle 
                  size={20} 
                  className={advertencia.tipo === 'error' ? 'text-red-600' : 'text-yellow-600'}
                />
                <div className="flex-1">
                  <p className={`text-sm font-medium ${
                    advertencia.tipo === 'error' 
                      ? 'text-red-800 dark:text-red-200' 
                      : 'text-yellow-800 dark:text-yellow-200'
                  }`}>
                    {advertencia.tipo === 'error' ? '⚠️ Advertencia' : 'ℹ️ Información'}
                  </p>
                  <p className={`text-sm mt-1 ${
                    advertencia.tipo === 'error' 
                      ? 'text-red-700 dark:text-red-300' 
                      : 'text-yellow-700 dark:text-yellow-300'
                  }`}>
                    {advertencia.mensaje}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer - Botones */}
        <div className="px-6 py-4 bg-gray-50 dark:bg-gray-700/50 border-t border-gray-200 dark:border-gray-600 flex gap-3 justify-end">
          <button
            type="button"
            onClick={handleCancel}
            disabled={isUpdating}
            className="btn-base btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleConfirmar}
            disabled={cambioNoValido || isUpdating || estadoActual === 'ANULADA'}
            className="btn-base btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isUpdating ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Actualizando...
              </>
            ) : (
              <>
                <CheckCircle2 size={18} />
                Confirmar Cambio
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModalCambiarEstadoFactura;
