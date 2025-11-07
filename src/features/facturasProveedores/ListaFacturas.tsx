"use client";

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, Edit2, Trash2 } from 'lucide-react';
import { useFacturasProveedoresStore, IFiltrosFacturas } from '@/stores/facturasProveedoresStore';
import { EstadoFacturaProveedor, IFacturaProveedorEncabezado } from '@/types/models';
import { formatCurrency } from '@/helpers/formatCurrency';
import { formatDateShort } from '@/helpers/formatDate';
import { useAuthStore } from '@/stores/authStore';
import Spinner from '@/components/feedback/Spinner';
import Pagination from '@/components/ui/Pagination';
import ConfirmModal from '@/components/modals/ConfirmModal';
import ModalCambiarEstadoFactura from '@/components/modals/ModalCambiarEstadoFactura';
import { ORANGE, FONDO_COMPONENTES } from '@/styles/colors';

interface ListaFacturasProps {
  filtros: IFiltrosFacturas;
  onPageChange: (newPage: number) => void;
  onLimitChange: (newLimit: number) => void;
}

const ListaFacturas: React.FC<ListaFacturasProps> = ({ filtros, onPageChange, onLimitChange }) => {
  const router = useRouter();
  const { user } = useAuthStore();
  const { 
    facturas, 
    loading, 
    paginacion, 
    listarFacturas,
    actualizarEstado,
    anularFactura
  } = useFacturasProveedoresStore();

  // Estados para los modales
  const [selectedFactura, setSelectedFactura] = useState<IFacturaProveedorEncabezado | null>(null);
  const [showEstadoModal, setShowEstadoModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    listarFacturas(filtros);
  }, [filtros]);

  const handlePageChange = (newPage: number) => {
    onPageChange(newPage);
  };

  const handleLimitChange = (newLimit: number) => {
    onLimitChange(newLimit);
  };

  const handleVerDetalle = (id: string) => {
    router.push(`/compras/detalle/${id}`);
  };

  // Abrir modal de cambio de estado
  const handleOpenEstadoModal = (factura: IFacturaProveedorEncabezado) => {
    setSelectedFactura(factura);
    setShowEstadoModal(true);
  };

  // Manejar cambio de estado
  const handleEstadoChanged = async (nuevoEstado: EstadoFacturaProveedor): Promise<boolean> => {
    if (!selectedFactura) return false;
    
    const success = await actualizarEstado(selectedFactura.id, nuevoEstado);
    if (success) {
      setShowEstadoModal(false);
      setSelectedFactura(null);
      listarFacturas(filtros); // Recargar lista
    }
    return success;
  };

  // Abrir modal de confirmación para anular
  const handleOpenDeleteModal = (factura: IFacturaProveedorEncabezado) => {
    setSelectedFactura(factura);
    setShowDeleteModal(true);
  };

  // Anular factura
  const handleAnular = async () => {
    if (!selectedFactura) return;
    
    setIsDeleting(true);
    const success = await anularFactura(selectedFactura.id);
    setIsDeleting(false);
    
    if (success) {
      setShowDeleteModal(false);
      setSelectedFactura(null);
      listarFacturas(filtros); // Recargar lista
    }
  };

  const getEstadoBadge = (estado: EstadoFacturaProveedor) => {
    const configs = {
      REGISTRADA: {
        bg: 'bg-blue-100',
        text: 'text-blue-800',
        label: 'Registrada',
        icon: '📝'
      },
      PAGADA: {
        bg: 'bg-green-100',
        text: 'text-green-800',
        label: 'Pagada',
        icon: '✅'
      },
      ANULADA: {
        bg: 'bg-red-100',
        text: 'text-red-800',
        label: 'Anulada',
        icon: '❌'
      }
    };

    const config = configs[estado] || {
      bg: 'bg-gray-100',
      text: 'text-gray-800',
      label: estado || 'Sin estado',
      icon: '❓'
    };
    
    return (
      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${config.bg} ${config.text}`}>
        <span>{config.icon}</span>
        <span>{config.label}</span>
      </span>
    );
  };

  const puedeActualizarEstado = ['ADMIN', 'SUPERVISOR'].includes(user?.rol || '');
  const puedeAnular = user?.rol === 'ADMIN';

  if (loading && facturas.length === 0) {
    return (
      <div className="flex justify-center items-center py-20">
        <Spinner />
      </div>
    );
  }

  return (
    <div>
      {/* Tabla */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden min-h-[750px]">
        <div className="overflow-x-auto h-full">
          <table className="w-full">
            <thead className="table-header-primary sticky top-0 z-10">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-semibold">
                  Número Factura
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold">
                  Proveedor
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold">
                  Fecha Emisión
                </th>
                <th className="px-6 py-4 text-right text-sm font-semibold">
                  Monto Total
                </th>
                <th className="px-6 py-4 text-center text-sm font-semibold">
                  Estado
                </th>
                <th className="px-6 py-4 text-center text-sm font-semibold">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 align-top">
              {facturas.length === 0 ? (
                <tr>
                  <td colSpan={6} className="h-[650px]">
                    <div className="h-full flex flex-col items-center justify-center gap-3 text-center px-6">
                      <div className="text-6xl">📋</div>
                      <p className="text-lg font-medium text-gray-700">No hay facturas registradas</p>
                      <p className="text-sm text-gray-500">Crea tu primera factura usando el botón "Nueva Factura"</p>
                    </div>
                  </td>
                </tr>
              ) : (
                Array.isArray(facturas) && facturas.map((factura) => (
                  <tr key={factura.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                      {factura.numero_factura_proveedor}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">
                      <div>
                        <div className="font-medium">{factura.proveedor?.nombre || 'N/A'}</div>
                        {factura.proveedor?.documento && (
                          <div className="text-xs text-gray-500">{factura.proveedor.documento}</div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">
                      {formatDateShort(factura.fecha_emision)}
                    </td>
                    <td className="px-6 py-4 text-sm font-semibold text-right text-[var(--color-orange)]">
                      {formatCurrency(factura.monto_total)}
                    </td>
                    <td className="px-6 py-4 text-center">
                      {getEstadoBadge(factura.estado || EstadoFacturaProveedor.REGISTRADA)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        {/* Ver Detalle */}
                        <button
                          onClick={() => handleVerDetalle(factura.id)}
                          className="action-button action-button-view"
                          title="Ver detalle"
                        >
                          <Eye size={18} />
                        </button>

                        {/* Cambiar Estado */}
                        <button
                          onClick={() => handleOpenEstadoModal(factura)}
                          disabled={factura.estado === EstadoFacturaProveedor.ANULADA}
                          className={`action-button ${
                            factura.estado === EstadoFacturaProveedor.ANULADA
                              ? 'action-button-edit cursor-not-allowed opacity-40'
                              : 'action-button-edit'
                          }`}
                          title={factura.estado === EstadoFacturaProveedor.ANULADA 
                            ? 'No se puede cambiar estado de factura anulada' 
                            : 'Cambiar estado de factura'}
                        >
                          <Edit2 size={18} />
                        </button>

                        {/* Anular */}
                        <button
                          onClick={() => handleOpenDeleteModal(factura)}
                          disabled={factura.estado === EstadoFacturaProveedor.ANULADA}
                          className={`action-button ${
                            factura.estado === EstadoFacturaProveedor.ANULADA
                              ? 'action-button-delete cursor-not-allowed opacity-40'
                              : 'action-button-delete'
                          }`}
                          title={factura.estado === EstadoFacturaProveedor.ANULADA 
                            ? 'Factura ya está anulada' 
                            : 'Anular factura'}
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Paginación - fuera de la tabla para mantener consistencia con productos */}
      {paginacion.total > 0 && (
        <Pagination
          currentPage={paginacion.page}
          totalPages={paginacion.totalPages}
          totalItems={paginacion.total}
          itemsPerPage={paginacion.limit}
          onPageChange={handlePageChange}
          loading={loading}
          variant="full"
          showPageNumbers={true}
          showFirstLast={true}
          showPageJump={true}
        />
      )}

      {/* Modal de Cambio de Estado */}
      {selectedFactura && (
        <ModalCambiarEstadoFactura
          isOpen={showEstadoModal}
          onClose={() => {
            setShowEstadoModal(false);
            setSelectedFactura(null);
          }}
          factura={selectedFactura}
          onEstadoChanged={handleEstadoChanged}
        />
      )}

      {/* Modal de Confirmación para Anular */}
      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setSelectedFactura(null);
        }}
        onConfirm={handleAnular}
        title="Anular Factura"
        message={
          selectedFactura
            ? `¿Está seguro de anular la factura "${selectedFactura.numero_factura_proveedor}"? Esta acción no se puede revertir.`
            : ''
        }
        variant="danger"
        confirmText={isDeleting ? "Anulando..." : "Sí, Anular"}
        cancelText="Cancelar"
        isLoading={isDeleting}
      />
    </div>
  );
};

export default ListaFacturas;
