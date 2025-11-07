"use client";

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { FileText, User, Calendar, DollarSign } from 'lucide-react';
import { useFacturasProveedoresStore } from '@/stores/facturasProveedoresStore';
import { EstadoFacturaProveedor } from '@/types/models';
import { formatCurrency } from '@/helpers/formatCurrency';
import { formatDate, formatDateShort } from '@/helpers/formatDate';
import { useAuthStore } from '@/stores/authStore';
import Spinner from '@/components/feedback/Spinner';
import BotonRestaurante from '@/components/ui/Boton';
import BackButton from '@/components/ui/BackButton';
import { ORANGE, FONDO_COMPONENTES } from '@/styles/colors';

interface IDetalleFacturaProps {
  facturaId: string;
}

const DetalleFactura: React.FC<IDetalleFacturaProps> = ({ facturaId }) => {
  const router = useRouter();
  const { user } = useAuthStore();
  const { facturaActual, loading, obtenerFactura, actualizarEstado, anularFactura } = useFacturasProveedoresStore();

  useEffect(() => {
    obtenerFactura(facturaId);
  }, [facturaId, obtenerFactura]);

  const handleMarcarComoPagada = async () => {
    if (confirm('¿Está seguro de marcar esta factura como PAGADA?')) {
      const success = await actualizarEstado(facturaId, EstadoFacturaProveedor.PAGADA);
      if (success) {
        obtenerFactura(facturaId);
      }
    }
  };

  const handleAnular = async () => {
    if (confirm('¿Está seguro de anular esta factura? Esta acción no se puede revertir.')) {
      const success = await anularFactura(facturaId);
      if (success) {
        router.push('/compras');
      }
    }
  };

  const getEstadoBadge = (estado: EstadoFacturaProveedor) => {
    const configs = {
      PENDIENTE_PAGO: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'Pendiente Pago', icon: '📝' },
      REGISTRADA: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'Pendiente Pago', icon: '📝' },
      PAGADA: { bg: 'bg-green-100', text: 'text-green-800', label: 'Pagada', icon: '✅' },
      ANULADA: { bg: 'bg-red-100', text: 'text-red-800', label: 'Anulada', icon: '❌' }
    };
    const config = configs[estado] || { bg: 'bg-gray-100', text: 'text-gray-800', label: estado || 'Sin estado', icon: '❓' };
    return (
      <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-lg font-medium ${config.bg} ${config.text}`}>
        <span>{config.icon}</span>
        <span>{config.label}</span>
      </span>
    );
  };

  if (loading || !facturaActual) {
    return (
      <div className="flex justify-center items-center py-20">
        <Spinner />
      </div>
    );
  }

  const estadoActual = facturaActual.estado || facturaActual.estado_pago || EstadoFacturaProveedor.PENDIENTE_PAGO;
  const puedeMarcarComoPagada = ['ADMIN', 'SUPERVISOR'].includes(user?.rol || '') && 
    (estadoActual === EstadoFacturaProveedor.REGISTRADA || estadoActual === EstadoFacturaProveedor.PENDIENTE_PAGO);
  const puedeAnular = user?.rol === 'ADMIN' && 
    (estadoActual === EstadoFacturaProveedor.REGISTRADA || estadoActual === EstadoFacturaProveedor.PENDIENTE_PAGO);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="flex items-center justify-between mb-4">
          <BackButton />
          {getEstadoBadge(estadoActual)}
        </div>

        <div className="flex items-center gap-3 mb-6">
          <FileText size={32} style={{ color: ORANGE }} />
          <h1 className="text-3xl font-bold text-gray-900">
            Factura {facturaActual.numero_factura_proveedor}
          </h1>
        </div>

        {/* Botones de acción */}
        <div className="flex gap-3">
          {puedeMarcarComoPagada && (
            <BotonRestaurante
              label="Marcar como Pagada"
              variacion="verde"
              onClick={handleMarcarComoPagada}
            />
          )}
          {puedeAnular && (
            <button
              onClick={handleAnular}
              className="px-6 py-2 rounded-full border-2 border-red-500 text-red-500 hover:bg-red-50 font-medium transition-colors"
            >
              Anular Factura
            </button>
          )}
        </div>
      </div>

      {/* Información Principal */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Card Proveedor */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <User size={24} style={{ color: ORANGE }} />
            Información del Proveedor
          </h2>
          <div className="space-y-3">
            <div>
              <span className="text-sm text-gray-500">Nombre:</span>
              <p className="font-semibold">{facturaActual.proveedor?.nombre || 'N/A'}</p>
            </div>
            {facturaActual.proveedor?.documento && (
              <div>
                <span className="text-sm text-gray-500">Documento:</span>
                <p className="font-semibold">{facturaActual.proveedor.documento}</p>
              </div>
            )}
            {facturaActual.proveedor?.telefono && (
              <div>
                <span className="text-sm text-gray-500">Teléfono:</span>
                <p className="font-semibold">{facturaActual.proveedor.telefono}</p>
              </div>
            )}
            {facturaActual.proveedor?.email && (
              <div>
                <span className="text-sm text-gray-500">Email:</span>
                <p className="font-semibold">{facturaActual.proveedor.email}</p>
              </div>
            )}
          </div>
        </div>

        {/* Card Información Factura */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Calendar size={24} style={{ color: ORANGE }} />
            Información de la Factura
          </h2>
          <div className="space-y-3">
            <div>
              <span className="text-sm text-gray-500">Fecha de Emisión:</span>
              <p className="font-semibold">{formatDate(facturaActual.fecha_emision)}</p>
            </div>
            <div>
              <span className="text-sm text-gray-500">Fecha de Registro:</span>
              <p className="font-semibold">{formatDateShort(facturaActual.fecha_registro || facturaActual.created_at)}</p>
            </div>
            <div>
              <span className="text-sm text-gray-500">Cantidad Total de Items:</span>
              <p className="font-semibold">{facturaActual.cantidad_total_productos || 0}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Card Totales */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <DollarSign size={24} style={{ color: ORANGE }} />
          Totales
        </h2>
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-gray-700">Subtotal:</span>
            <span className="font-semibold">{formatCurrency(facturaActual.monto_subtotal)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-700">IVA:</span>
            <span className="font-semibold">{formatCurrency(facturaActual.monto_iva)}</span>
          </div>
          <div className="flex justify-between items-center pt-3 border-t-2 border-gray-200">
            <span className="text-xl font-bold">Total:</span>
            <span className="text-2xl font-bold" style={{ color: ORANGE }}>
              {formatCurrency(facturaActual.monto_total)}
            </span>
          </div>
        </div>
      </div>

      {/* Tabla de Detalles */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold">Detalle de Items</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead style={{ backgroundColor: FONDO_COMPONENTES }}>
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Tipo</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Item</th>
                <th className="px-6 py-3 text-right text-sm font-semibold text-gray-700">Cantidad</th>
                <th className="px-6 py-3 text-right text-sm font-semibold text-gray-700">Valor Unitario</th>
                <th className="px-6 py-3 text-right text-sm font-semibold text-gray-700">Valor Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {facturaActual.detalles?.map((detalle) => (
                <tr key={detalle.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                      detalle.tipo_item === 'PRODUCTO' ? 'bg-blue-100 text-blue-800' : ''
                    }`}
                    style={detalle.tipo_item !== 'PRODUCTO' ? { backgroundColor: 'var(--color-yellow-100)', color: 'var(--color-yellow-800)' } : {}}>
                      {detalle.tipo_item === 'PRODUCTO' ? '🍽️ Producto' : '🥕 Ingrediente'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">
                    {detalle.producto?.nombre || detalle.ingrediente?.nombre || 'N/A'}
                  </td>
                  <td className="px-6 py-4 text-sm text-right text-gray-700">
                    {detalle.cantidad}
                  </td>
                  <td className="px-6 py-4 text-sm text-right text-gray-700">
                    {formatCurrency(detalle.valor_unitario)}
                  </td>
                  <td className="px-6 py-4 text-sm text-right font-semibold" style={{ color: ORANGE }}>
                    {formatCurrency(detalle.valor_total)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot style={{ backgroundColor: FONDO_COMPONENTES }}>
              <tr>
                <td colSpan={4} className="px-6 py-4 text-right font-bold text-gray-900">
                  Total General:
                </td>
                <td className="px-6 py-4 text-right text-lg font-bold" style={{ color: ORANGE }}>
                  {formatCurrency(facturaActual.monto_total)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DetalleFactura;
