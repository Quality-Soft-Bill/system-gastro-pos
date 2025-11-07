import { create } from "zustand";
import toast from "react-hot-toast";
import { RUTA } from "@/helpers/rutas";
import { useAuthStore } from "./authStore";
import {
  IFacturaProveedorEncabezado,
  ICreateFacturaProveedor,
  IPaginatedResponse,
  EstadoFacturaProveedor
} from "@/types/models";

interface IFiltrosFacturas {
  page?: number;
  limit?: number;
  proveedor_id?: string;
  estado?: EstadoFacturaProveedor;
  fecha_inicio?: string;
  fecha_fin?: string;
  numero_factura?: string;
}

interface IFacturasProveedoresStore {
  // Estado
  facturas: IFacturaProveedorEncabezado[];
  facturaActual: IFacturaProveedorEncabezado | null;
  loading: boolean;
  error: string | null;
  paginacion: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  
  // Acciones
  listarFacturas: (filtros?: IFiltrosFacturas) => Promise<void>;
  obtenerFactura: (id: string) => Promise<void>;
  crearFactura: (data: ICreateFacturaProveedor) => Promise<boolean>;
  actualizarEstado: (id: string, estado: EstadoFacturaProveedor) => Promise<boolean>;
  anularFactura: (id: string) => Promise<boolean>;
  limpiarFacturaActual: () => void;
}

export const useFacturasProveedoresStore = create<IFacturasProveedoresStore>((set, get) => ({
  facturas: [],
  facturaActual: null,
  loading: false,
  error: null,
  paginacion: {
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0
  },

  listarFacturas: async (filtros = {}) => {
    set({ loading: true, error: null });
    const token = useAuthStore.getState().token;
    
    try {
      const params = new URLSearchParams();
      Object.entries(filtros).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          params.append(key, String(value));
        }
      });

      const url = `${RUTA}/facturas-proveedores?${params.toString()}`;
      const res = await fetch(url, {
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || 'Error al cargar facturas');
      }

      const response = await res.json();
      // El backend devuelve { status, message, data: { data, total, page, limit } }
      const paginatedData = response.data || response;
      
      // Normalizar facturas para compatibilidad
      const facturasNormalizadas = (Array.isArray(paginatedData.data) ? paginatedData.data : []).map((factura: IFacturaProveedorEncabezado) => ({
        ...factura,
        monto_subtotal: typeof factura.monto_subtotal === 'string' ? parseFloat(factura.monto_subtotal) : factura.monto_subtotal,
        monto_iva: typeof factura.monto_iva === 'string' ? parseFloat(factura.monto_iva) : factura.monto_iva,
        monto_total: typeof factura.monto_total === 'string' ? parseFloat(factura.monto_total) : factura.monto_total,
        estado: factura.estado || factura.estado_pago || EstadoFacturaProveedor.PENDIENTE_PAGO,
        estado_pago: factura.estado || factura.estado_pago || EstadoFacturaProveedor.PENDIENTE_PAGO,
        fecha_registro: factura.fecha_registro || factura.created_at,
        usuario_registro_id: factura.usuario_registro_id || factura.registrado_por_usuario_id,
        cantidad_total_productos: factura.cantidad_total_productos || 0
      }));
      
      set({
        facturas: facturasNormalizadas,
        paginacion: {
          total: paginatedData.total || 0,
          page: paginatedData.page || 1,
          limit: paginatedData.limit || 10,
          totalPages: paginatedData.totalPages || Math.ceil((paginatedData.total || 0) / (paginatedData.limit || 10))
        },
        loading: false
      });
    } catch (error: any) {
      set({ 
        facturas: [],
        error: error.message, 
        loading: false 
      });
      toast.error(error.message || 'Error al cargar facturas', { duration: 15000 });
    }
  },

  obtenerFactura: async (id: string) => {
    set({ loading: true, error: null });
    const token = useAuthStore.getState().token;

    try {
      const res = await fetch(`${RUTA}/facturas-proveedores/${id}`, {
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || 'Factura no encontrada');
      }

      const response = await res.json();
      // El backend devuelve { status, message, data: { factura con detalles } }
      const facturaData: IFacturaProveedorEncabezado = response.data || response;
      
      // Convertir strings a números para los montos
      const monto_subtotal = typeof facturaData.monto_subtotal === 'string' 
        ? parseFloat(facturaData.monto_subtotal) 
        : facturaData.monto_subtotal;
      const monto_iva = typeof facturaData.monto_iva === 'string' 
        ? parseFloat(facturaData.monto_iva) 
        : facturaData.monto_iva;
      const monto_total = typeof facturaData.monto_total === 'string' 
        ? parseFloat(facturaData.monto_total) 
        : facturaData.monto_total;
      
      // Normalizar detalles
      const detallesNormalizados = facturaData.detalles?.map(detalle => ({
        ...detalle,
        valor_unitario: typeof detalle.valor_unitario === 'string' 
          ? parseFloat(detalle.valor_unitario) 
          : detalle.valor_unitario,
        valor_total: typeof detalle.valor_total === 'string' 
          ? parseFloat(detalle.valor_total) 
          : detalle.valor_total
      }));
      
      // Cargar ingredientes para los detalles que son de tipo INGREDIENTE
      const ingredienteIds = detallesNormalizados
        ?.filter(d => d.tipo_item === 'INGREDIENTE')
        .map(d => d.item_id) || [];
      
      let ingredientesMap: Record<string, any> = {};
      if (ingredienteIds.length > 0) {
        try {
          const resIngredientes = await fetch(`${RUTA}/ingredientes`, {
            headers: {
              "Authorization": `Bearer ${token}`,
              "Content-Type": "application/json"
            }
          });
          if (resIngredientes.ok) {
            const ingredientesData = await resIngredientes.json();
            const ingredientes = ingredientesData.data || ingredientesData || [];
            ingredientesMap = ingredientes.reduce((acc: any, ing: any) => {
              acc[ing.id] = ing;
              return acc;
            }, {});
          }
        } catch (err) {
          console.error('Error cargando ingredientes:', err);
        }
      }
      
      // Enriquecer detalles con información de ingredientes
      const detallesEnriquecidos = detallesNormalizados?.map(detalle => ({
        ...detalle,
        ingrediente: detalle.tipo_item === 'INGREDIENTE' ? ingredientesMap[detalle.item_id] : undefined
      }));
      
      // Normalizar campos para compatibilidad
      const facturaNormalizada = {
        ...facturaData,
        monto_subtotal,
        monto_iva,
        monto_total,
        estado: facturaData.estado || facturaData.estado_pago || EstadoFacturaProveedor.PENDIENTE_PAGO,
        estado_pago: facturaData.estado || facturaData.estado_pago || EstadoFacturaProveedor.PENDIENTE_PAGO,
        fecha_registro: facturaData.fecha_registro || facturaData.created_at,
        usuario_registro_id: facturaData.usuario_registro_id || facturaData.registrado_por_usuario_id,
        cantidad_total_productos: facturaData.cantidad_total_productos || 
          (detallesEnriquecidos?.reduce((sum, d) => sum + d.cantidad, 0) || 0),
        detalles: detallesEnriquecidos
      };
      
      set({ facturaActual: facturaNormalizada, loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
      toast.error(error.message || 'Error al cargar factura', { duration: 15000 });
    }
  },

  crearFactura: async (data: ICreateFacturaProveedor) => {
    set({ loading: true, error: null });
    const token = useAuthStore.getState().token;

    try {
      const res = await fetch(`${RUTA}/facturas-proveedores`, {
        method: 'POST',
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
      });

      if (!res.ok) {
        const errorData = await res.json();
        const mensajes = Array.isArray(errorData.message) 
          ? errorData.message.join(', ') 
          : errorData.message;
        throw new Error(mensajes || 'Error al crear factura');
      }

      const response = await res.json();
      const factura: IFacturaProveedorEncabezado = response.data || response;
      
      // Agregar a la lista local
      set(state => ({
        facturas: [factura, ...state.facturas],
        loading: false
      }));

      return true;
    } catch (error: any) {
      set({ error: error.message, loading: false });
      toast.error(error.message || 'Error al crear factura', { duration: 15000 });
      return false;
    }
  },

  actualizarEstado: async (id: string, estado: EstadoFacturaProveedor) => {
    set({ loading: true, error: null });
    const token = useAuthStore.getState().token;

    try {
      const res = await fetch(`${RUTA}/facturas-proveedores/${id}/estado`, {
        method: 'PATCH',
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ estado })
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || 'Error al actualizar estado');
      }

      const facturaActualizada: IFacturaProveedorEncabezado = await res.json();
      
      // Actualizar en la lista y en facturaActual si es la misma
      set(state => ({
        facturas: state.facturas.map(f => f.id === id ? facturaActualizada : f),
        facturaActual: state.facturaActual?.id === id ? facturaActualizada : state.facturaActual,
        loading: false
      }));

      toast.success('Estado actualizado exitosamente');
      return true;
    } catch (error: any) {
      set({ error: error.message, loading: false });
      toast.error(error.message || 'Error al actualizar estado');
      return false;
    }
  },

  anularFactura: async (id: string) => {
    set({ loading: true, error: null });
    const token = useAuthStore.getState().token;

    try {
      const res = await fetch(`${RUTA}/facturas-proveedores/${id}`, {
        method: 'DELETE',
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || 'Error al anular factura');
      }

      const data = await res.json();
      
      // Actualizar estado local - la factura fue anulada
      set(state => ({
        facturas: state.facturas.map(f => 
          f.id === id ? { ...f, estado: EstadoFacturaProveedor.ANULADA } : f
        ),
        facturaActual: state.facturaActual?.id === id 
          ? { ...state.facturaActual, estado: EstadoFacturaProveedor.ANULADA }
          : state.facturaActual,
        loading: false
      }));

      toast.success(data.message || 'Factura anulada exitosamente');
      return true;
    } catch (error: any) {
      set({ error: error.message, loading: false });
      toast.error(error.message || 'Error al anular factura');
      return false;
    }
  },

  limpiarFacturaActual: () => set({ facturaActual: null })
}));

export type { IFiltrosFacturas };
