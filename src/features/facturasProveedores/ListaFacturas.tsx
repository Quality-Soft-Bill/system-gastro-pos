"use client";

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, Edit, Trash2 } from 'lucide-react';
import { useFacturasProveedoresStore, IFiltrosFacturas } from '@/stores/facturasProveedoresStore';
import { EstadoFacturaProveedor } from '@/types/models';
import { formatCurrency } from '@/helpers/formatCurrency';
import { formatDateShort } from '@/helpers/formatDate';
import { useAuthStore } from '@/stores/authStore';
import Spinner from '@/components/feedback/Spinner';
import Pagination from '@/components/ui/Pagination';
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

  const handleMarcarComoPagada = async (id: string) => {
    if (confirm('¿Está seguro de marcar esta factura como PAGADA?')) {
      const success = await actualizarEstado(id, EstadoFacturaProveedor.PAGADA);
      if (success) {
        listarFacturas(filtros); // Recargar lista
      }
    }
  };

  const handleAnular = async (id: string) => {
    if (confirm('¿Está seguro de anular esta factura? Esta acción no se puede revertir.')) {
      const success = await anularFactura(id);
      if (success) {
        listarFacturas(filtros); // Recargar lista
      }
    }
  };

  const getEstadoBadge = (estado: EstadoFacturaProveedor) => {
    const configs = {
      PENDIENTE_PAGO: {
        bg: 'bg-yellow-100',
        text: 'text-yellow-800',
        label: 'Pendiente Pago',
        icon: '📝'
      },
      REGISTRADA: {
        bg: 'bg-yellow-100',
        text: 'text-yellow-800',
        label: 'Pendiente Pago',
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
                    <td className="px-6 py-4 text-sm font-semibold text-right" style={{ color: ORANGE }}>
                      {formatCurrency(factura.monto_total)}
                    </td>
                    <td className="px-6 py-4 text-center">
                      {getEstadoBadge(factura.estado || factura.estado_pago || EstadoFacturaProveedor.PENDIENTE_PAGO)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        {/* Ver Detalle */}
                        <button
                          onClick={() => handleVerDetalle(factura.id)}
                          className="action-button action-button-view cursor-pointer"
                          title="Ver detalle"
                        >
                          <Eye size={18} />
                        </button>

                        {/* Marcar como Pagada */}
                        {(factura.estado === EstadoFacturaProveedor.REGISTRADA || 
                          factura.estado === EstadoFacturaProveedor.PENDIENTE_PAGO ||
                          factura.estado_pago === EstadoFacturaProveedor.PENDIENTE_PAGO) && puedeActualizarEstado && (
                          <button
                            onClick={() => handleMarcarComoPagada(factura.id)}
                            className="action-button action-button-success cursor-pointer"
                            title="Marcar como pagada"
                          >
                            <Edit size={18} />
                          </button>
                        )}

                        {/* Anular */}
                        {(factura.estado === EstadoFacturaProveedor.REGISTRADA || 
                          factura.estado === EstadoFacturaProveedor.PENDIENTE_PAGO ||
                          factura.estado_pago === EstadoFacturaProveedor.PENDIENTE_PAGO) && puedeAnular && (
                          <button
                            onClick={() => handleAnular(factura.id)}
                            className="action-button action-button-delete cursor-pointer"
                            title="Anular factura"
                          >
                            <Trash2 size={18} />
                          </button>
                        )}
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
    </div>
  );
};

export default ListaFacturas;
