"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Calendar, FileText, User, Package, DollarSign, AlertCircle, Edit2, Trash2 } from "lucide-react";
import { useFacturasProveedoresStore } from "@/stores/facturasProveedoresStore";
import { formatCurrency } from "@/helpers/formatCurrency";
import { formatDateShort } from "@/helpers/formatDate";
import { EstadoFacturaProveedor, TipoItemFacturaProveedor } from "@/types/models";
import { ORANGE } from "@/styles/colors";
import BackButton from "@/components/ui/BackButton";
import ConfirmModal from "@/components/modals/ConfirmModal";

export default function DetalleFacturaPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const { facturaActual, loading, obtenerFactura, limpiarFacturaActual, anularFactura } = useFacturasProveedoresStore();
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (id) {
      obtenerFactura(id);
    }

    return () => {
      limpiarFacturaActual();
    };
  }, [id]);

  const handleEdit = () => {
    router.push(`/compras/editar/${id}`);
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const success = await anularFactura(id);
      
      if (success) {
        // Cerrar modal
        setShowDeleteModal(false);
        
        // Esperar un momento para que el usuario vea el toast
        setTimeout(() => {
          router.push('/compras');
        }, 1500);
      }
    } catch (error) {
      console.error('Error al eliminar factura:', error);
    } finally {
      setIsDeleting(false);
    }
  };

  const getEstadoBadge = (estado: EstadoFacturaProveedor) => {
    const configs = {
      [EstadoFacturaProveedor.PENDIENTE_PAGO]: {
        bg: "bg-yellow-100",
        text: "text-yellow-800",
        label: "Pendiente Pago"
      },
      [EstadoFacturaProveedor.REGISTRADA]: {
        bg: "bg-yellow-100",
        text: "text-yellow-800",
        label: "Pendiente Pago"
      },
      [EstadoFacturaProveedor.PAGADA]: {
        bg: "bg-green-100",
        text: "text-green-800",
        label: "Pagada"
      },
      [EstadoFacturaProveedor.ANULADA]: {
        bg: "bg-red-100",
        text: "text-red-800",
        label: "Anulada"
      }
    };

    const config = configs[estado] || {
      bg: "bg-gray-100",
      text: "text-gray-800",
      label: estado
    };

    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${config.bg} ${config.text}`}>
        {config.label}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 mx-auto mb-4" style={{ borderColor: ORANGE }}></div>
          <p className="text-gray-600">Cargando detalle de factura...</p>
        </div>
      </div>
    );
  }

  if (!facturaActual) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <AlertCircle size={48} className="mx-auto mb-4 text-gray-400" />
          <p className="text-gray-600 mb-4">No se encontró la factura</p>
          <button
            onClick={() => router.push("/compras")}
            className="px-4 py-2 rounded-lg text-white transition-colors"
            style={{ backgroundColor: ORANGE }}
          >
            Volver a Compras
          </button>
        </div>
      </div>
    );
  }

  const factura = facturaActual;

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <BackButton route="/compras" />
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Detalle de Factura
            </h1>
            <p className="text-sm text-gray-500">
              Factura #{factura.numero_factura_proveedor}
            </p>
          </div>
        </div>
        {getEstadoBadge(factura.estado || factura.estado_pago || EstadoFacturaProveedor.PENDIENTE_PAGO)}
      </div>

      {/* Información General */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Información de la Factura */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <FileText size={20} style={{ color: ORANGE }} />
            Información de la Factura
          </h2>
          <div className="space-y-3">
            <div className="flex justify-between py-2 border-b border-gray-100">
              <span className="text-gray-600">Número de Factura:</span>
              <span className="font-medium">{factura.numero_factura_proveedor}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-100">
              <span className="text-gray-600 flex items-center gap-2">
                <Calendar size={16} />
                Fecha de Emisión:
              </span>
              <span className="font-medium">{formatDateShort(factura.fecha_emision)}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-100">
              <span className="text-gray-600 flex items-center gap-2">
                <Calendar size={16} />
                Fecha de Registro:
              </span>
              <span className="font-medium">{formatDateShort(factura.fecha_registro || factura.created_at)}</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-gray-600 flex items-center gap-2">
                <Package size={16} />
                Cantidad Total de Items:
              </span>
              <span className="font-medium">{factura.cantidad_total_productos || 0}</span>
            </div>
          </div>
        </div>

        {/* Información del Proveedor */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <User size={20} style={{ color: ORANGE }} />
            Información del Proveedor
          </h2>
          {factura.proveedor ? (
            <div className="space-y-3">
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-gray-600">Nombre:</span>
                <span className="font-medium">{factura.proveedor.nombre}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-gray-600">Contacto:</span>
                <span className="font-medium">{factura.proveedor.contacto || 'N/A'}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-gray-600">Teléfono:</span>
                <span className="font-medium">{factura.proveedor.telefono || 'N/A'}</span>
              </div>
              {factura.proveedor.email && (
                <div className="flex justify-between py-2">
                  <span className="text-gray-600">Email:</span>
                  <span className="font-medium">{factura.proveedor.email}</span>
                </div>
              )}
            </div>
          ) : (
            <p className="text-gray-500">No hay información del proveedor</p>
          )}
        </div>
      </div>

      {/* Detalle de Items */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden mb-6">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Package size={20} style={{ color: ORANGE }} />
            Detalle de Items
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="table-header-primary">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-semibold">Tipo</th>
                <th className="px-6 py-4 text-left text-sm font-semibold">Descripción</th>
                <th className="px-6 py-4 text-right text-sm font-semibold">Cantidad</th>
                <th className="px-6 py-4 text-right text-sm font-semibold">Valor Unitario</th>
                <th className="px-6 py-4 text-right text-sm font-semibold">Valor Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 align-top">
              {factura.detalles && factura.detalles.length > 0 ? (
                factura.detalles.map((detalle) => {
                  const nombre = detalle.tipo_item === TipoItemFacturaProveedor.PRODUCTO
                    ? detalle.producto?.nombre
                    : detalle.ingrediente?.nombre;

                  const unidad = detalle.tipo_item === TipoItemFacturaProveedor.INGREDIENTE
                    ? detalle.ingrediente?.unidad_medida
                    : null;

                  return (
                    <tr key={detalle.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 text-sm">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                          detalle.tipo_item === TipoItemFacturaProveedor.PRODUCTO
                            ? 'bg-blue-100 text-blue-800'
                            : ''
                        }`}
                        style={detalle.tipo_item !== TipoItemFacturaProveedor.PRODUCTO ? { backgroundColor: 'var(--color-yellow-100)', color: 'var(--color-yellow-800)' } : {}}>
                          {detalle.tipo_item === TipoItemFacturaProveedor.PRODUCTO ? 'Producto' : 'Ingrediente'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">
                        {nombre || 'N/A'}
                        {unidad && <span className="text-gray-500 ml-1">({unidad})</span>}
                      </td>
                      <td className="px-6 py-4 text-sm text-right font-medium">
                        {detalle.cantidad}
                      </td>
                      <td className="px-6 py-4 text-sm text-right">
                        {formatCurrency(detalle.valor_unitario)}
                      </td>
                      <td className="px-6 py-4 text-sm text-right font-semibold" style={{ color: ORANGE }}>
                        {formatCurrency(detalle.valor_total)}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                    No hay items en esta factura
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Resumen Financiero */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <DollarSign size={20} style={{ color: ORANGE }} />
          Resumen Financiero
        </h2>
        <div className="max-w-md ml-auto space-y-3">
          <div className="flex justify-between py-2 border-b border-gray-100">
            <span className="text-gray-600">Subtotal:</span>
            <span className="font-medium">{formatCurrency(factura.monto_subtotal)}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-gray-100">
            <span className="text-gray-600">IVA:</span>
            <span className="font-medium">{formatCurrency(factura.monto_iva)}</span>
          </div>
          <div className="flex justify-between py-3 border-t-2 border-gray-300">
            <span className="text-lg font-bold text-gray-800">Total:</span>
            <span className="text-2xl font-bold" style={{ color: ORANGE }}>
              {formatCurrency(factura.monto_total)}
            </span>
          </div>
        </div>
      </div>

      {/* Botones de Acción */}
      <div className="mt-6 flex justify-between items-center">
        <BackButton route="/compras" className="px-6 py-2.5" />
        
        <div className="flex gap-3">
          {/* Botón Editar */}
          <button
            onClick={handleEdit}
            disabled={factura.estado === EstadoFacturaProveedor.ANULADA || factura.estado === EstadoFacturaProveedor.PAGADA}
            className={`
              inline-flex items-center gap-2 px-6 py-2.5 rounded-lg
              font-medium text-sm transition-all duration-200
              ${factura.estado === EstadoFacturaProveedor.ANULADA || factura.estado === EstadoFacturaProveedor.PAGADA
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                : 'text-white hover:opacity-90 hover:shadow-lg active:scale-95 cursor-pointer'
              }
            `}
            style={factura.estado === EstadoFacturaProveedor.ANULADA || factura.estado === EstadoFacturaProveedor.PAGADA
              ? {}
              : { backgroundColor: ORANGE }
            }
            title={
              factura.estado === EstadoFacturaProveedor.ANULADA 
                ? 'No se puede editar una factura anulada'
                : factura.estado === EstadoFacturaProveedor.PAGADA
                ? 'No se puede editar una factura pagada'
                : 'Editar factura'
            }
          >
            <Edit2 size={18} />
            <span>Editar</span>
          </button>

          {/* Botón Eliminar */}
          <button
            onClick={() => setShowDeleteModal(true)}
            disabled={factura.estado === EstadoFacturaProveedor.PAGADA}
            className={`
              inline-flex items-center gap-2 px-6 py-2.5 rounded-lg
              font-medium text-sm transition-all duration-200
              ${factura.estado === EstadoFacturaProveedor.PAGADA
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                : 'bg-red-600 text-white hover:bg-red-700 hover:shadow-lg active:scale-95 cursor-pointer'
              }
            `}
            title={
              factura.estado === EstadoFacturaProveedor.PAGADA
                ? 'No se puede eliminar una factura pagada'
                : 'Eliminar factura'
            }
          >
            <Trash2 size={18} />
            <span>Eliminar</span>
          </button>
        </div>
      </div>

      {/* Modal de Confirmación usando componente reutilizable */}
      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDelete}
        variant="danger"
        title="Confirmar Anulación"
        message={
          <>
            ¿Está seguro que desea <strong className="text-red-600">anular</strong> esta factura?
          </>
        }
        confirmText="Sí, Anular Factura"
        cancelText="Cancelar"
        isLoading={isDeleting}
        loadingText="Anulando..."
        icon={<Trash2 size={24} />}
        details={
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Factura:</span>
              <span className="text-sm font-semibold text-gray-800">
                #{factura.numero_factura_proveedor}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Proveedor:</span>
              <span className="text-sm font-semibold text-gray-800">
                {factura.proveedor?.nombre}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Total:</span>
              <span className="text-sm font-bold" style={{ color: ORANGE }}>
                {formatCurrency(factura.monto_total)}
              </span>
            </div>
          </div>
        }
        warning={
          <div className="flex gap-2">
            <AlertCircle className="flex-shrink-0" size={20} />
            <div>
              <p className="text-sm font-semibold mb-1">
                ⚠️ Advertencia Importante
              </p>
              <ul className="text-sm space-y-1 list-disc list-inside">
                <li>La factura será marcada como <strong>ANULADA</strong></li>
                <li>Esta acción <strong>NO se puede deshacer</strong></li>
                <li>Se mantendrá el registro para auditoría</li>
              </ul>
            </div>
          </div>
        }
      />
    </div>
  );
}
