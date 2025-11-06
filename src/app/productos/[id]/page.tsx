"use client";
import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Edit, Package, Tag, DollarSign, Barcode, Hash, Image as ImageIcon, Check, X } from "lucide-react";
import { useProductosStore, Producto } from "@/stores/productosStore";
import Spinner from "@/components/feedback/Spinner";
import BotonRestaurante from "@/components/ui/Boton";
import { FONDO, FONDO_COMPONENTES, ORANGE } from "@/styles/colors";
import toast from "react-hot-toast";
import FormProducto from "@/features/Menu/FormProducto";

export default function DetalleProducto() {
  const params = useParams();
  const router = useRouter();
  const { traerProductoPorID } = useProductosStore();
  const [producto, setProducto] = useState<Producto | null>(null);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);

  useEffect(() => {
    const cargarProducto = async () => {
      if (!params.id || typeof params.id !== "string") {
        toast.error("ID de producto inválido");
        router.push("/productos");
        return;
      }

      setLoading(true);
      
      // Intentar primero como simple, si falla como configurable
      let productoData = await traerProductoPorID(params.id, "simple", false);
      
      if (!productoData) {
        productoData = await traerProductoPorID(params.id, "configurable", false);
      }

      if (productoData) {
        setProducto(productoData);
      } else {
        toast.error("No se pudo cargar el producto");
        router.push("/productos");
      }
      
      setLoading(false);
    };

    cargarProducto();
  }, [params.id]);

  const handleEditar = () => {
    setIsFormOpen(true);
  };

  const handleCloseForm = async () => {
    setIsFormOpen(false);
    // Recargar el producto después de editar
    if (params.id && typeof params.id === "string") {
      const productoActualizado = await traerProductoPorID(params.id, producto?.tipo || "simple", false);
      if (productoActualizado) {
        setProducto(productoActualizado);
      }
    }
  };

  const handleVolver = () => {
    router.push("/productos");
  };

  if (loading) {
    return <Spinner />;
  }

  if (!producto) {
    return (
      <div className="p-6 min-h-screen flex items-center justify-center" style={{ backgroundColor: FONDO }}>
        <div className="text-center">
          <p className="text-gray-500 text-lg mb-4">Producto no encontrado</p>
          <BotonRestaurante onClick={handleVolver} label="Volver a Productos" />
        </div>
      </div>
    );
  }

  const precio = producto.tipo === "configurable" 
    ? parseFloat(String(producto.precio_base ?? "0"))
    : parseFloat(String(producto.precio ?? "0"));

  return (
    <div className="p-4 md:p-6 min-h-screen font-lato" style={{ backgroundColor: FONDO }}>
      {/* Header */}
      <div className="mb-6">
        <button
          onClick={handleVolver}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="font-medium">Volver a Productos</span>
        </button>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h1 className="text-2xl md:text-3xl font-semibold text-gray-900">
            Detalle del Producto
          </h1>
          <button
            onClick={handleEditar}
            className="flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg font-semibold text-white transition-colors duration-200 hover:opacity-90 focus:outline-none focus:opacity-80 cursor-pointer"
            style={{ backgroundColor: ORANGE }}
          >
            <Edit className="w-4 h-4" />
            <span>Editar Producto</span>
          </button>
        </div>
      </div>

      {/* Contenido Principal */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Columna Principal - Información General */}
        <div className="lg:col-span-2 space-y-6">
          {/* Card Principal */}
          <div className="rounded-lg shadow-md border border-gray-200 overflow-hidden" style={{ backgroundColor: FONDO_COMPONENTES }}>
            <div className="p-6">
              <div className="flex items-start gap-4 mb-6">
                <div className="p-3 rounded-lg" style={{ backgroundColor: `${ORANGE}20` }}>
                  <Package className="w-6 h-6" style={{ color: ORANGE }} />
                </div>
                <div className="flex-1">
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">{producto.nombre}</h2>
                  <p className="text-gray-600 text-sm">
                    {producto.descripcion || "Sin descripción"}
                  </p>
                </div>
              </div>

              {/* Grid de Información */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Categoría */}
                <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                  <Tag className="w-5 h-5 text-gray-500" />
                  <div>
                    <p className="text-xs text-gray-500 font-medium">Categoría</p>
                    <p className="text-sm font-semibold text-gray-900">
                      {producto.categoria?.nombre || "Sin categoría"}
                    </p>
                  </div>
                </div>

                {/* Precio */}
                <div className="flex items-center gap-3 p-4 bg-green-50 rounded-lg">
                  <DollarSign className="w-5 h-5 text-green-600" />
                  <div>
                    <p className="text-xs text-green-600 font-medium">
                      {producto.tipo === "configurable" ? "Precio Base" : "Precio"}
                    </p>
                    <p className="text-lg font-bold text-green-600">
                      $ {precio.toLocaleString('es-CO', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                    </p>
                  </div>
                </div>

                {/* Código de Barras */}
                {producto.codigo_barras && (
                  <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                    <Barcode className="w-5 h-5 text-gray-500" />
                    <div>
                      <p className="text-xs text-gray-500 font-medium">Código de Barras</p>
                      <p className="text-sm font-semibold text-gray-900 font-mono">
                        {producto.codigo_barras}
                      </p>
                    </div>
                  </div>
                )}

                {/* Tipo */}
                <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                  <Hash className="w-5 h-5 text-gray-500" />
                  <div>
                    <p className="text-xs text-gray-500 font-medium">Tipo de Producto</p>
                    <p className="text-sm font-semibold text-gray-900 capitalize">
                      {producto.tipo === "configurable" ? "Configurable" : "Simple"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Códigos Alternativos */}
              {producto.codigosAlternativos && producto.codigosAlternativos.length > 0 && (
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                    <Barcode className="w-4 h-4" />
                    Códigos Alternativos
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {producto.codigosAlternativos.map((cod, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1.5 bg-gray-100 text-gray-700 text-xs font-mono rounded-full border border-gray-300"
                      >
                        {cod.codigo_barras_alternativo}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Estados e Impuestos */}
              <div className="mt-6 pt-6 border-t border-gray-200">
                <h3 className="text-sm font-semibold text-gray-700 mb-3">Estado e Impuestos</h3>
                <div className="flex flex-wrap gap-3">
                  <div className={`flex items-center gap-2 px-4 py-2 rounded-lg ${producto.activo ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                    {producto.activo ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
                    <span className="text-sm font-medium">
                      {producto.activo ? "Activo" : "Inactivo"}
                    </span>
                  </div>

                  {producto.iva && (
                    <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-50 text-blue-700">
                      <Check className="w-4 h-4" />
                      <span className="text-sm font-medium">IVA</span>
                    </div>
                  )}

                  {producto.ic && (
                    <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-purple-50 text-purple-700">
                      <Check className="w-4 h-4" />
                      <span className="text-sm font-medium">IC</span>
                    </div>
                  )}

                  {producto.inc && (
                    <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-orange-50 text-orange-700">
                      <Check className="w-4 h-4" />
                      <span className="text-sm font-medium">INC</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Receta (si existe) */}
          {producto.receta && producto.receta.length > 0 && (
            <div className="rounded-lg shadow-md border border-gray-200 overflow-hidden" style={{ backgroundColor: FONDO_COMPONENTES }}>
              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Receta</h3>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Ingrediente
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Cantidad
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Unidad
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Stock Actual
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {producto.receta.map((item) => (
                        <tr key={item.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3 text-sm font-medium text-gray-900">
                            {item.ingrediente.nombre}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">
                            {parseFloat(item.cantidad_necesaria).toFixed(2)}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">
                            {item.ingrediente.unidad_medida}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">
                            {parseFloat(item.ingrediente.stock_actual).toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Opciones (para productos configurables) */}
          {producto.tipo === "configurable" && producto.opciones && producto.opciones.length > 0 && (
            <div className="rounded-lg shadow-md border border-gray-200 overflow-hidden" style={{ backgroundColor: FONDO_COMPONENTES }}>
              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Opciones Configurables</h3>
                <div className="space-y-4">
                  {producto.opciones.map((opcion, idx) => (
                    <div key={idx} className="border border-gray-200 rounded-lg p-4">
                      <h4 className="font-semibold text-gray-800 mb-3">{opcion.nombre}</h4>
                      {opcion.valores && opcion.valores.length > 0 && (
                        <div className="space-y-2">
                          {opcion.valores.map((valor: any, vidx: number) => (
                            <div key={vidx} className="flex justify-between items-center py-2 px-3 bg-gray-50 rounded">
                              <span className="text-sm text-gray-700">{valor.nombre}</span>
                              <span className="text-sm font-semibold text-green-600">
                                + ${parseFloat(String(valor.precio ?? "0")).toLocaleString('es-CO')}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Columna Lateral - Imagen */}
        <div className="lg:col-span-1">
          <div className="rounded-lg shadow-md border border-gray-200 overflow-hidden sticky top-6" style={{ backgroundColor: FONDO_COMPONENTES }}>
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <ImageIcon className="w-5 h-5" />
                Imagen del Producto
              </h3>
              {producto.imagen_url ? (
                <div className="relative aspect-square rounded-lg overflow-hidden bg-gray-100">
                  <img
                    src={producto.imagen_url}
                    alt={producto.nombre}
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div className="aspect-square rounded-lg bg-gray-100 flex items-center justify-center">
                  <div className="text-center">
                    <ImageIcon className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-500">Sin imagen</p>
                  </div>
                </div>
              )}
            </div>

            {/* Información Adicional */}
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
              <div className="space-y-2 text-xs text-gray-600">
                <div className="flex justify-between">
                  <span>Creado:</span>
                  <span className="font-medium">
                    {new Date(producto.created_at).toLocaleDateString('es-CO')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Actualizado:</span>
                  <span className="font-medium">
                    {new Date(producto.updated_at).toLocaleDateString('es-CO')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>ID:</span>
                  <span className="font-mono font-medium text-xs truncate max-w-[150px]" title={producto.id}>
                    {producto.id}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal de Edición */}
      <FormProducto
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        producto={producto}
      />
    </div>
  );
}
