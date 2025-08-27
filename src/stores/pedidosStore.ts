import { create } from "zustand";
import toast from "react-hot-toast";
import { RUTA } from "@/helpers/rutas";
import { useAuthStore } from "./authStore";

export type IItemsPedidos = {
  id: string;
  nombre: string;
  cantidad: number;
  precio: number;
  notas: string;
};

export interface IFormPedidos {
  id?: string;
  origen: string;
  telefono: string;
  nombre: string;
  direccion: string;
  idOrdenExterna: string;
  mesa: string;
  productos: Array<{
    id: string;
    cantidad: number;
    nota?: string;
  }>;
}

export type IPedidos = {
  id: string;
  mesa_id: string;
  mesa_numero: string;
  usuario_domiciliario_id?: string;
  estado: string;
  tipo_pedido: string;
  cliente_nombre?: string;
  cliente_telefono?: string;
  cliente_direccion?: string;
  total_estimado: string;
  descuentos_aplicados: string;
  notas?: string;
  pedidoItems: IItemsPedidos[];
  created_at: Date;
  idOrdenExterna?: string;
};

type PedidosState = {
  loading: boolean;
  pedidos: IPedidos[];
  pedidosPendientes: any[];
  traerPedidos: () => Promise<void>;
  traerPedidoPorId: (id: string) => Promise<IPedidos | null>;

  crearPedido: (data: IFormPedidos) => Promise<boolean>;
  actualizarPedido: (data: IFormPedidos) => Promise<void>;

  cambiarEstadoPedido: (id: string, estado: string) => Promise<boolean>;
  eliminarPedido: (id: string) => Promise<boolean>;
  transferirMesa: (id: string, newMesaId: string) => Promise<boolean>;

  agregarItem: (pedidoId: string, itemData: any) => Promise<boolean>;
  actualizarItem: (pedidoId: string, itemId: string, itemData: any) => Promise<boolean>;
  eliminarItem: (pedidoId: string, itemId: string) => Promise<boolean>;
};

const transformarPedido = (dataOriginal: IFormPedidos) => {
  return {
    mesa_id: dataOriginal.mesa || null,
    tipo_pedido: dataOriginal.origen,
    cliente_nombre: dataOriginal.nombre || "",
    cliente_telefono: dataOriginal.telefono || "",
    cliente_direccion: dataOriginal.direccion || "",
    notas: dataOriginal.idOrdenExterna || "",
    pedidoItems: dataOriginal.productos.map((prod) => ({
      producto_id: prod.id,
      cantidad: prod.cantidad,
      notas_item: prod.nota || "",
      tipo_producto: "SIMPLE",
    })),
  };
};

export const formatearPedidos = (dataOriginal: any[]): IPedidos[] => {
  return dataOriginal.map((pedido) => ({
    id: pedido.id,
    mesa_id: pedido.mesa?.id || "",
    mesa_numero: pedido.mesa?.numero || "",
    usuario_domiciliario_id: pedido.usuario_domiciliario_id || "",
    estado: pedido.estado,
    tipo_pedido: pedido.tipo_pedido,
    cliente_nombre: pedido.cliente_nombre || "",
    cliente_telefono: pedido.cliente_telefono || "",
    cliente_direccion: pedido.cliente_direccion || "",
    total_estimado: pedido.total_estimado,
    descuentos_aplicados: pedido.descuentos_aplicados,
    notas: pedido.notas || "",
    pedidoItems: (pedido.pedidoItems || []).map((item: any) => ({
      id: item.id,
      nombre: item.producto?.nombre || "",
      cantidad: item.cantidad,
      precio: parseFloat(item.precio_unitario_al_momento_venta || "0"),
      notas: item.notas_item || "",
    })),
    created_at: new Date(pedido.created_at),
  }));
};

export const usePedidosStore = create<PedidosState>((set, get) => ({
  loading: false,
  pedidos: [],
  pedidosPendientes: [],

  traerPedidos: async () => {
    set({ loading: true });
    const token = useAuthStore.getState().token;

    try {
      const res = await fetch(`${RUTA}/pedidos`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const responseData = await res.json();
      if (!res.ok) throw new Error(responseData.message);

      const pedidosFormateados = formatearPedidos(responseData.data);
      const pedidosFiltrados = pedidosFormateados.filter(
        (pedido) => pedido.estado !== "PAGADO" && pedido.estado !== "CANCELADO"
      );

      const pedidosOrdenados = pedidosFiltrados.sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );

      set({ pedidos: pedidosOrdenados, loading: false });
    } catch (error: any) {
      console.error("No se pudo traer los pedidos", error);
      toast.error(error.message || "No se pudo traer los pedidos");
      set({ loading: false });
    }
  },

  crearPedido: async (data) => {
    set({ loading: true });
    const token = useAuthStore.getState().token;
    const payload = transformarPedido(data);

    try {
      const res = await fetch(`${RUTA}/pedidos`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const responseData = await res.json();
      if (!res.ok) throw new Error(responseData.message);

      toast.success(responseData.message);
      await get().traerPedidos();
      set({ loading: false });
      return true;
    } catch (error: any) {
      console.error("Error al generar el pedido", error);
      toast.error(error.message || "Error al generar el pedido");
      set({ loading: false });
      return false;
    }
  },

  actualizarPedido: async (data) => {
    set({ loading: true });
    const token = useAuthStore.getState().token;
    const payload = transformarPedido(data);

    try {
      const res = await fetch(`${RUTA}/pedidos/${data.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const responseData = await res.json();
      if (!res.ok) throw new Error(responseData.message);

      toast.success(responseData.message);
      await get().traerPedidos();
      set({ loading: false });
    } catch (error: any) {
      console.error("Error al actualizar el pedido", error);
      toast.error(error.message || "Error al actualizar el pedido");
      set({ loading: false });
    }
  },

  traerPedidoPorId: async (id: string) => {
    set({ loading: true });
    const token = useAuthStore.getState().token;

    try {
      const res = await fetch(`${RUTA}/pedidos/${id}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const responseData = await res.json();
      if (!res.ok) throw new Error(responseData.message || "Pedido no encontrado.");

      const pedidoFormateado = formatearPedidos([responseData.data])[0];
      set({ loading: false });
      return pedidoFormateado;
    } catch (error: any) {
      console.error("No se pudo traer el pedido:", error);
      toast.error(error.message || "No se pudo encontrar el pedido.");
      set({ loading: false });
      return null;
    }
  },

  cambiarEstadoPedido: async (id, estado) => {
    set({ loading: true });
    const token = useAuthStore.getState().token;

    try {
      const res = await fetch(`${RUTA}/pedidos/${id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ estado }),
      });

      const responseData = await res.json();
      if (!res.ok) throw new Error(responseData.message);

      toast.success(responseData.message || `Estado del pedido #${id} actualizado.`);
      await get().traerPedidos();
      set({ loading: false });
      return true;
    } catch (error: any) {
      console.error("Error al cambiar el estado del pedido:", error);
      toast.error(error.message || "No se pudo actualizar el estado del pedido.");
      set({ loading: false });
      return false;
    }
  },

  eliminarPedido: async (id) => {
    set({ loading: true });
    const token = useAuthStore.getState().token;

    try {
      const res = await fetch(`${RUTA}/pedidos/${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const responseData = await res.json();
      if (!res.ok) throw new Error(responseData.message);

      toast.success(responseData.message || `Pedido #${id} eliminado exitosamente.`);
      await get().traerPedidos();
      set({ loading: false });
      return true;
    } catch (error: any) {
      console.error("Error al eliminar el pedido:", error);
      toast.error(error.message || "No se pudo eliminar el pedido.");
      set({ loading: false });
      return false;
    }
  },

  transferirMesa: async (id, newMesaId) => {
    set({ loading: true });
    const token = useAuthStore.getState().token;

    try {
      const res = await fetch(`${RUTA}/pedidos/${id}/transfer-table`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ newMesaId }),
      });

      const responseData = await res.json();
      if (!res.ok) throw new Error(responseData.message);

      toast.success(responseData.message || "Pedido transferido de mesa exitosamente.");
      await get().traerPedidos();
      set({ loading: false });
      return true;
    } catch (error: any) {
      console.error("Error al transferir la mesa:", error);
      toast.error(error.message || "No se pudo transferir la mesa.");
      set({ loading: false });
      return false;
    }
  },

  agregarItem: async (pedidoId, itemData) => {
    set({ loading: true });
    const token = useAuthStore.getState().token;

    try {
      const res = await fetch(`${RUTA}/pedidos/${pedidoId}/items`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(itemData),
      });

      const responseData = await res.json();
      if (!res.ok) throw new Error(responseData.message);

      toast.success(responseData.message || "Ítem agregado exitosamente.");
      await get().traerPedidos();
      set({ loading: false });
      return true;
    } catch (error: any) {
      console.error("Error al agregar el ítem:", error);
      toast.error(error.message || "No se pudo agregar el ítem.");
      set({ loading: false });
      return false;
    }
  },

  actualizarItem: async (pedidoId, itemId, itemData) => {
    set({ loading: true });
    const token = useAuthStore.getState().token;

    try {
      const res = await fetch(`${RUTA}/pedidos/${pedidoId}/items/${itemId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(itemData),
      });

      const responseData = await res.json();
      if (!res.ok) throw new Error(responseData.message);

      toast.success(responseData.message || "Ítem actualizado exitosamente.");
      await get().traerPedidos();
      set({ loading: false });
      return true;
    } catch (error: any) {
      console.error("Error al actualizar el ítem:", error);
      toast.error(error.message || "No se pudo actualizar el ítem.");
      set({ loading: false });
      return false;
    }
  },

  eliminarItem: async (pedidoId, itemId) => {
    set({ loading: true });
    const token = useAuthStore.getState().token;

    try {
      const res = await fetch(`${RUTA}/pedidos/${pedidoId}/items/${itemId}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const responseData = await res.json();
      if (!res.ok) throw new Error(responseData.message);

      toast.success(responseData.message || "Ítem eliminado exitosamente.");
      await get().traerPedidos();
      set({ loading: false });
      return true;
    } catch (error: any) {
      console.error("Error al eliminar el ítem:", error);
      toast.error(error.message || "No se pudo eliminar el ítem.");
      set({ loading: false });
      return false;
    }
  },
}));
