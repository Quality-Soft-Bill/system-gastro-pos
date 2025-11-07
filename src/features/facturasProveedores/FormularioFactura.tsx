"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { useForm, useFieldArray, SubmitHandler } from "react-hook-form";
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { Trash2, Plus, AlertCircle, Package, Calculator, Barcode } from 'lucide-react';
import { useFacturasProveedoresStore } from '@/stores/facturasProveedoresStore';
import { useProveedoresStore } from '@/stores/proveedoresStore';
import { useIngredientesStore } from '@/stores/ingredientesStore';
import { useProductosStore } from '@/stores/productosStore';
import { ICreateFacturaProveedor, ICreateFacturaProveedorDetalle, IProveedor } from '@/types/models';
import SelectConSearch from '@/components/ui/SelectConSearch';
import DatePickerInput from '@/components/ui/DatePickerInput';
import BotonRestaurante from '@/components/ui/Boton';
import ProveedorSearchInput from '@/components/ui/ProveedorSearchInput';
import BarcodeInput from '@/components/ui/BarcodeInput';
import { InputWithError, ValidationError } from '@/components/ui/ValidationError';
import { getTodayISO } from '@/helpers/formatDate';
import { formatCurrency } from '@/helpers/formatCurrency';
import { ORANGE, COLOR_INPUT_BG, FONDO_COMPONENTES } from '@/styles/colors';

interface IFormFactura {
  proveedor_id: string;
  numero_factura_proveedor: string;
  fecha_emision: string;
  monto_subtotal: number;
  monto_iva: number;
  detalles: (ICreateFacturaProveedorDetalle & { valor_total: number })[];
}

interface FormularioFacturaProps {
  onClose?: () => void; // Ahora es opcional
}

const FormularioFactura: React.FC<FormularioFacturaProps> = ({ onClose }) => {
  const router = useRouter();
  const { crearFactura, loading } = useFacturasProveedoresStore();
  const { crearProveedor } = useProveedoresStore();
  const { ingredientes, traerIngredientes } = useIngredientesStore();
  const { productos, traerProductos } = useProductosStore();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedProveedor, setSelectedProveedor] = useState<IProveedor | null>(null);
  const [porcentajeIVA, setPorcentajeIVA] = useState(19); // IVA por defecto 19%

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    watch,
    setValue,
    setError,
    clearErrors
  } = useForm<IFormFactura>({
    defaultValues: {
      proveedor_id: "",
      numero_factura_proveedor: "",
      fecha_emision: getTodayISO(),
      monto_subtotal: 0,
      monto_iva: 0,
      detalles: []
    },
    mode: "onChange" // Valida en tiempo real mientras el usuario escribe
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "detalles",
  });

  useEffect(() => {
    traerIngredientes();
    traerProductos();
  }, [traerIngredientes, traerProductos]);

  const detalles = watch("detalles") || [];
  const subtotal = watch("monto_subtotal");
  const iva = watch("monto_iva");

  // Calcular subtotal automáticamente desde la suma de detalles (AC-10)
  // Usamos JSON.stringify para asegurar que se recalcula cuando cambian valores internos
  const subtotalCalculado = useMemo(() => {
    const total = detalles.reduce((acc, det) => {
      const valorTotal = Number(det.valor_total) || 0;
      return acc + valorTotal;
    }, 0);
    return total;
  }, [JSON.stringify(detalles)]);

  // Calcular IVA automáticamente (AC-10)
  const ivaCalculado = useMemo(() => {
    return subtotalCalculado * (porcentajeIVA / 100);
  }, [subtotalCalculado, porcentajeIVA]);

  // Calcular total final automáticamente (AC-10)
  const totalFactura = useMemo(() => {
    return subtotalCalculado + ivaCalculado;
  }, [subtotalCalculado, ivaCalculado]);

  // Contar el número de items (filas) en lugar de sumar cantidades
  const numeroDeItems = useMemo(() => {
    return detalles.length;
  }, [detalles]);

  const ingredienteOptions = useMemo(() => 
    ingredientes.map(i => ({ id: i.id, nombre: i.nombre })), 
    [ingredientes]
  );

  const productoOptions = useMemo(() => 
    productos.map(p => ({ id: p.id, nombre: p.nombre })), 
    [productos]
  );

  // Manejar selección de proveedor
  const handleProveedorSelected = (proveedor: IProveedor | null) => {
    setSelectedProveedor(proveedor);
    setValue("proveedor_id", proveedor?.id || "");
    
    // Limpiar o establecer error de validación
    if (proveedor?.id) {
      clearErrors("proveedor_id");
    } else {
      setError("proveedor_id", {
        type: "manual",
        message: "Debe seleccionar un proveedor"
      });
    }
  };

  // Manejar creación de nuevo proveedor
  const handleProveedorCreated = async (newProveedor: IProveedor) => {
    try {
      await crearProveedor(newProveedor);
      toast.success('Proveedor creado exitosamente');
      // El componente ProveedorSearchInput manejará la selección automática
    } catch (error) {
      console.error('Error al crear proveedor:', error);
      toast.error('Error al crear el proveedor', { duration: 15000 });
    }
  };

  // Handler: cuando cambia la cantidad (recalcular total automáticamente)
  const handleCantidadChange = (index: number, newCantidad: string) => {
    const cantidad = Number(newCantidad) || 0;
    const valorUnitario = Number(detalles[index]?.valor_unitario) || 0;
    const nuevoTotal = cantidad * valorUnitario;
    setValue(`detalles.${index}.valor_total`, Number(nuevoTotal.toFixed(2)));
  };

  // Handler: cuando cambia el valor unitario (recalcular total automáticamente)
  const handleValorUnitarioChange = (index: number, newUnitario: string) => {
    const unitario = Number(newUnitario) || 0;
    const cantidad = Number(detalles[index]?.cantidad) || 0;
    const nuevoTotal = cantidad * unitario;
    setValue(`detalles.${index}.valor_total`, Number(nuevoTotal.toFixed(2)));
  };

  // Handler: cuando se escanea un código de barras (AC-4)
  const handleBarcodeScanned = (result: { tipo: 'PRODUCTO' | 'INGREDIENTE'; item: any }) => {
    console.log('📦 Item escaneado:', result);
    
    // Buscar si el item ya existe en la tabla
    const existingIndex = detalles.findIndex(
      det => det.tipo_item === result.tipo && det.item_id === result.item.id
    );

    if (existingIndex >= 0) {
      // Incrementar cantidad del item existente
      const currentQty = Number(detalles[existingIndex]?.cantidad) || 0;
      const newQty = currentQty + 1;
      setValue(`detalles.${existingIndex}.cantidad`, newQty);
      
      // Recalcular total automáticamente
      const valorUnitario = Number(detalles[existingIndex]?.valor_unitario) || 0;
      setValue(`detalles.${existingIndex}.valor_total`, Number((newQty * valorUnitario).toFixed(2)));
      
      toast(` Cantidad actualizada: ${newQty}`, { 
        icon: 'ℹ️',
        duration: 1500 
      });
      console.log(`✅ Cantidad actualizada en índice ${existingIndex}: ${newQty}`);
    } else {
      // Agregar nuevo item con precio del catálogo
      const precioInicial = Number(result.item.precio_compra || result.item.precio || 0);
      append({
        tipo_item: result.tipo,
        item_id: result.item.id,
        cantidad: 1,
        valor_unitario: precioInicial,
        valor_total: precioInicial
      });
      toast.success('Item agregado a la factura', { duration: 1500 });
      console.log('✅ Nuevo item agregado:', { tipo: result.tipo, item: result.item.nombre, precio: precioInicial });
    }
  };

  const agregarItem = () => {
    append({
      tipo_item: 'INGREDIENTE',
      item_id: '',
      cantidad: 1,
      valor_unitario: 0,
      valor_total: 0
    });
  };

  const onSubmit: SubmitHandler<IFormFactura> = async (data) => {
    // ✅ Validación 1: Proveedor seleccionado
    if (!data.proveedor_id || !selectedProveedor) {
      toast.error('❌ Debe seleccionar un proveedor válido', { duration: 15000 });
      return;
    }

    // ✅ Validación 2: Número de factura (mínimo 2 caracteres)
    if (!data.numero_factura_proveedor || data.numero_factura_proveedor.trim().length < 2) {
      toast.error('❌ El número de factura debe tener al menos 2 caracteres', { duration: 15000 });
      return;
    }

    // ✅ Validación 3: Fecha de emisión seleccionada
    if (!data.fecha_emision) {
      toast.error('❌ Debe seleccionar una fecha de emisión', { duration: 15000 });
      return;
    }

    // Validación extra: Fecha de emisión no futura (advertencia)
    const fechaEmision = new Date(data.fecha_emision);
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    
    if (fechaEmision > hoy) {
      const confirmFuturo = window.confirm(
        '⚠️ La fecha de emisión es futura. ¿Desea continuar de todos modos?'
      );
      if (!confirmFuturo) return;
    }

    // ✅ Validación 4: Debe tener al menos un item
    if (!data.detalles || data.detalles.length === 0) {
      toast.error('❌ Debe agregar al menos un item a la factura', { duration: 15000 });
      return;
    }

    // Validación 5: Items completos (todos los campos requeridos)
    const itemsIncompletos = data.detalles.some(
      det => !det.item_id || !det.cantidad || det.cantidad <= 0 || !det.valor_unitario || det.valor_unitario <= 0
    );

    if (itemsIncompletos) {
      toast.error('❌ Todos los items deben tener producto/ingrediente seleccionado, cantidad y valor unitario válidos', { duration: 15000 });
      return;
    }

    // ✅ Validación 6: Total debe ser mayor a 0
    if (!totalFactura || totalFactura <= 0) {
      toast.error('❌ El total de la factura debe ser mayor a cero', { duration: 15000 });
      return;
    }

    // Validación 7: Subtotal debe ser mayor a 0
    if (!subtotalCalculado || subtotalCalculado <= 0) {
      toast.error('❌ El subtotal debe ser mayor a cero. Verifique los valores de los items', { duration: 15000 });
      return;
    }

    // Validación extra: Montos razonables (alerta si el total es muy alto)
    if (totalFactura > 100000000) { // 100 millones
      const confirmAlto = window.confirm(
        `⚠️ El monto total (${formatCurrency(totalFactura)}) es muy alto. ¿Está seguro de continuar?`
      );
      if (!confirmAlto) return;
    }

    setIsSubmitting(true);

    try {
      const payload: ICreateFacturaProveedor = {
        proveedor_id: data.proveedor_id,
        numero_factura_proveedor: data.numero_factura_proveedor.trim(),
        fecha_emision: data.fecha_emision,
        monto_subtotal: Number(subtotalCalculado.toFixed(2)),
        monto_iva: Number(ivaCalculado.toFixed(2)),
        detalles: data.detalles.map(det => ({
          tipo_item: det.tipo_item,
          item_id: det.item_id,
          cantidad: Number(det.cantidad),
          valor_unitario: Number(det.valor_unitario)
        }))
      };

      const success = await crearFactura(payload);
      
      if (success) {
        toast.success('Factura registrada exitosamente');
        
        // Si existe onClose (modal), usarlo; si no, navegar a /compras
        if (onClose) {
          onClose();
        } else {
          router.push('/compras');
        }
      }
    } catch (error: any) {
      toast.error(error.message || 'Error al registrar la factura', { duration: 15000 });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-h-[80vh] overflow-y-auto px-2">
      {/* Sección 1: Información General */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
          <Package size={20} style={{ color: ORANGE }} />
          Información General
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2 relative">
            <ProveedorSearchInput
              selectedProveedor={selectedProveedor}
              onProveedorSelected={handleProveedorSelected}
              onProveedorCreated={handleProveedorCreated}
              error={!!errors.proveedor_id}
              disabled={isSubmitting}
            />
            <ValidationError
              message={errors.proveedor_id?.message}
              show={!!errors.proveedor_id}
              position="bottom"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 text-gray-700">
              Número de Factura *
            </label>
            <InputWithError error={errors.numero_factura_proveedor?.message}>
              <input
                {...register("numero_factura_proveedor", { 
                  required: "El número de factura es requerido",
                  minLength: {
                    value: 2,
                    message: "El número de factura debe tener al menos 2 caracteres"
                  },
                  validate: value => value.trim().length >= 2 || "El número de factura no puede estar vacío"
                })}
                type="text"
                placeholder="Ej: FAC-2025-001"
                className={`w-full px-4 py-2 rounded-lg border ${
                  errors.numero_factura_proveedor ? 'input-error' : 'border-gray-300'
                } focus:outline-none focus:ring-2 focus:ring-orange-500`}
                style={{ backgroundColor: COLOR_INPUT_BG }}
              />
            </InputWithError>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 text-gray-700">
              Fecha de Emisión *
            </label>
            <DatePickerInput
              value={watch("fecha_emision")}
              onChange={(value) => setValue("fecha_emision", value)}
              error={!!errors.fecha_emision}
            />
          </div>
        </div>
      </div>

      {/* Sección 2: Detalles/Items */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
          <Package size={20} style={{ color: ORANGE }} />
          Agregar Items a la Factura
        </h3>

        {/* AC-4 y AC-5: Dos formas de agregar items */}
        <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Opción 1: Código de Barras (AC-4) */}
          <div className="p-4 rounded-xl border-2 border-dashed border-orange-300 bg-orange-50">
            <h4 className="text-sm font-semibold mb-3 flex items-center gap-2 text-orange-800">
              <Barcode size={18} className="text-orange-600" />
              Opción 1: Escanear Código de Barras
            </h4>
            <BarcodeInput
              onItemFound={handleBarcodeScanned}
              disabled={isSubmitting}
            />
          </div>

          {/* Opción 2: Búsqueda Manual (AC-5) */}
          <div className="p-4 rounded-xl border-2 border-dashed border-orange-300 bg-orange-50">
            <h4 className="text-sm font-semibold mb-3 flex items-center gap-2 text-orange-800">
              <Package size={18} className="text-orange-600" />
              Opción 2: Buscar por Nombre
            </h4>
            <button
              type="button"
              onClick={agregarItem}
              className="w-full px-4 py-2 rounded-lg hover:opacity-90 text-white transition-colors flex items-center justify-center gap-2 cursor-pointer"
              style={{ backgroundColor: ORANGE }}
            >
              <Plus size={18} />
              Agregar Item Manualmente
            </button>
          </div>
        </div>

        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold">Detalle de Items</h3>
        </div>

        {fields.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <p>No hay items agregados. Haz clic en "Agregar Item" para comenzar.</p>
          </div>
        ) : (
          <div>
            <table className="w-full table-fixed">
              <thead style={{ backgroundColor: FONDO_COMPONENTES }}>
                <tr>
                  <th className="w-[15%] px-4 py-3 text-left text-sm font-semibold">Tipo</th>
                  <th className="w-[30%] px-4 py-3 text-left text-sm font-semibold">Item</th>
                  <th className="w-[12%] px-4 py-3 text-right text-sm font-semibold">Cantidad</th>
                  <th className="w-[15%] px-4 py-3 text-right text-sm font-semibold">Valor Unit.</th>
                  <th className="w-[15%] px-4 py-3 text-right text-sm font-semibold">Subtotal</th>
                  <th className="w-[13%] px-4 py-3 text-center text-sm font-semibold">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {fields.map((field, index) => (
                  <tr key={field.id} className="hover:bg-gray-50">
                    <td className="w-[15%] px-4 py-3">
                      <select
                        {...register(`detalles.${index}.tipo_item` as const)}
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
                      >
                        <option value="INGREDIENTE">Ingrediente</option>
                        <option value="PRODUCTO">Producto</option>
                      </select>
                    </td>
                    <td className="w-[30%] px-4 py-3">
                      <SelectConSearch
                        options={watch(`detalles.${index}.tipo_item`) === 'PRODUCTO' ? productoOptions : ingredienteOptions}
                        value={watch(`detalles.${index}.item_id`)}
                        onChange={(value) => setValue(`detalles.${index}.item_id`, value)}
                        placeholder="Buscar o seleccionar..."
                      />
                    </td>
                    <td className="w-[12%] px-4 py-3">
                      <input
                        {...register(`detalles.${index}.cantidad` as const)}
                        type="number"
                        min="1"
                        step="1"
                        onChange={(e) => handleCantidadChange(index, e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-orange-500 text-right text-sm"
                      />
                    </td>
                    <td className="w-[15%] px-4 py-3">
                      <input
                        {...register(`detalles.${index}.valor_unitario` as const)}
                        type="number"
                        min="0"
                        step="0.01"
                        onChange={(e) => handleValorUnitarioChange(index, e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-orange-500 text-right text-sm"
                      />
                    </td>
                    <td className="w-[15%] px-4 py-3">
                      <div className="w-full px-3 py-2 rounded-lg bg-gray-50 text-right text-sm font-bold" style={{ color: ORANGE }}>
                        {formatCurrency(watch(`detalles.${index}.valor_total`) || 0)}
                      </div>
                    </td>
                    <td className="w-[13%] px-4 py-3 text-center">
                      <button
                        type="button"
                        onClick={() => remove(index)}
                        className="p-2 rounded-lg hover:bg-red-50 transition-colors"
                        title="Eliminar item"
                      >
                        <Trash2 size={18} className="text-red-600" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot style={{ backgroundColor: FONDO_COMPONENTES }}>
                <tr>
                  <td colSpan={2} className="px-4 py-3 text-left font-semibold">
                    Total Items: {numeroDeItems}
                  </td>
                  <td colSpan={3} className="px-4 py-3 text-right font-semibold">
                    Subtotal:
                  </td>
                  <td className="px-4 py-3 text-right font-bold text-lg" style={{ color: ORANGE }}>
                    {formatCurrency(subtotalCalculado)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>

      {/* Sección 3: Resumen de Montos (Calculados Automáticamente) */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
          <Calculator size={20} className="text-orange-600" />
          Resumen de Montos (Calculado Automáticamente)
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Subtotal - Solo lectura */}
          <div>
            <label className="block text-sm font-medium mb-2 text-gray-700">
              Subtotal
            </label>
            <div className="px-4 py-3 rounded-lg border-2 border-gray-200 bg-gray-50 text-right">
              <span className="text-lg font-bold" style={{ color: ORANGE }}>
                {formatCurrency(subtotalCalculado)}
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              ∑ Total de items agregados
            </p>
          </div>

          {/* IVA - Solo lectura con opción de cambiar % */}
          <div>
            <label className="block text-sm font-medium mb-2 text-gray-700 flex items-center justify-between">
              <span>IVA</span>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={porcentajeIVA}
                  onChange={(e) => setPorcentajeIVA(Number(e.target.value))}
                  className="w-16 px-2 py-1 text-xs border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-orange-500"
                  min="0"
                  max="100"
                  step="1"
                />
                <span className="text-xs font-semibold">%</span>
              </div>
            </label>
            <div className="px-4 py-3 rounded-lg border-2 border-gray-200 bg-gray-50 text-right">
              <span className="text-lg font-bold" style={{ color: ORANGE }}>
                {formatCurrency(ivaCalculado)}
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Subtotal × {porcentajeIVA}%
            </p>
          </div>

          {/* Total Factura - Solo lectura */}
          <div>
            <label className="block text-sm font-medium mb-2 text-gray-700">
              TOTAL FACTURA
            </label>
            <div className="px-4 py-3 rounded-lg border-4 font-bold text-2xl text-right" 
                 style={{ 
                   borderColor: ORANGE, 
                   backgroundColor: '#FFF7ED',
                   color: ORANGE 
                 }}>
              {formatCurrency(totalFactura)}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Subtotal + IVA
            </p>
          </div>
        </div>
      </div>

      {/* Botones de Acción */}
      <div className="flex gap-3 justify-end pt-4 border-t border-gray-200">
        <button
          type="button"
          onClick={() => {
            if (onClose) {
              onClose();
            } else {
              router.push('/compras');
            }
          }}
          className="px-6 py-2 rounded-full border border-orange-500 text-orange-500 hover:bg-orange-500 hover:text-white cursor-pointer transition-colors font-medium"
          disabled={isSubmitting}
        >
          Cancelar
        </button>
        <BotonRestaurante
          type="submit"
          label={isSubmitting ? "Guardando..." : "Guardar Factura"}
          disabled={isSubmitting || loading}
        />
      </div>
    </form>
  );
};

export default FormularioFactura;
