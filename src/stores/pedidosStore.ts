import { create } from "zustand";
import toast from "react-hot-toast";
import { getTokenFromCookies } from "@/helpers/cookies";
import { RUTA } from "@/helpers/rutas";

// Tipos de datos para los pedidos
export type IItemsPedidos = {
  id: string;
  nombre: string;
  cantidad: number;
  precio: number;
  notas: string;
};

export interface IFormPedidos {
  id?: string
  origen: string
  telefono: string
  nombre: string
  direccion: string
  idOrdenExterna: string
  mesa: string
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
  created_at: Date; // Agregamos created_at para la ordenación
};

// Tipo para el estado de la store
type PedidosState = {
  loading: boolean;
  pedidos: IPedidos[];
  traerPedidos: () => Promise<void>;
  crearPedido: (data: IFormPedidos) => Promise<boolean>;
  actualizarPedido: (data: IFormPedidos) => Promise<void>;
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

// Transforma la data del back-end para el front-end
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
      precio: parseFloat(item.precio_unitario_al_momento_venta),
      notas: item.notas_item || "",
    })),
    created_at: new Date(pedido.created_at),
  }));
};

// Store de Zustand
export const usePedidosStore = create<PedidosState>((set, get) => ({
  loading: false,
  pedidos: [],

  traerPedidos: async () => {
    set({ loading: true });
    const token = getTokenFromCookies();

    try {
      const res = await fetch(`${RUTA}/pedidos`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const responseData = await res.json();
      if (!res.ok) {
        throw new Error(responseData.message);
      }

      const pedidosFormateados = formatearPedidos(responseData.data);
      const pedidosFiltrados = pedidosFormateados.filter(
        (pedido: any) => pedido.estado !== "PAGADO" && pedido.estado !== "CANCELADO"
      );
      
      const PedidosOrdenados = pedidosFiltrados.sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );

      set({ pedidos: PedidosOrdenados, loading: false });
    } catch (error: any) {
      const mensajeDelDev = "No se pudo traer los pedidos";
      console.error(mensajeDelDev, error);
      toast.error(error.message || mensajeDelDev);
      set({ loading: false });
    }
  },

  crearPedido: async (data) => {
    const token = getTokenFromCookies();
    set({ loading: true });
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
      if (!res.ok) {
        throw new Error(responseData.message);
      }

      toast.success(responseData.message);

      await get().traerPedidos();
      set({ loading: false });
      return true;
    } catch (error: any) {
      const mensajeDev = "Error al generar el pedido";
      console.error(mensajeDev, error);
      toast.error(error.message || mensajeDev);
      set({ loading: false });
      return false;
    }
  },

  actualizarPedido: async (data) => {
    const token = getTokenFromCookies();
    set({ loading: true });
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
      if (!res.ok) {
        throw new Error(responseData.message);
      }
      
      toast.success(responseData.message); // El toast debe mostrar un mensaje, no el objeto entero.
      await get().traerPedidos();
      set({ loading: false });
    } catch (error: any) {
      const mensajeDev = "Error al actualizar el pedido";
      console.error(mensajeDev, error);
      toast.error(error.message || mensajeDev);
      set({ loading: false });
    }
  },
}));


// import { create } from "zustand";
// import toast from "react-hot-toast";
// import { getTokenFromCookies } from "@/helpers/cookies";
// import { RUTA } from "@/helpers/rutas";

// export type IPedidos = {
//   id: string;
//   nombre: string;
//   unidad_medida: string;
//   stock_actual: string;
//   stock_minimo: string;
//   costo_unitario: string;
//   observaciones: string;
//   created_at: Date;
// };

// type PedidosState = {
//   loading: boolean;
//   pedidos: IPedidos[];
//   traerPedidos: () => Promise<void>;
// };

// export const usePedidosStore = create<PedidosState>((set, get) => ({
//   loading: false,
//   pedidos: [],

//   traerPedidos: async () => {
//     set({ loading: true });
//     const token = getTokenFromCookies();

//     try {
//       const res = await fetch(`${RUTA}/pedidos`, {
//         method: "GET",
//         headers: {
//           "Content-Type": "application/json",
//           Authorization: `Bearer ${token}`,
//         },
//       });

//       const responseData = await res.json();
//       console.log(responseData);
//       if (!res.ok) {
//         throw new Error(responseData.message);
//       }
//       const PedidosOrdenados = responseData.data.sort(
//         (a: IPedidos, b: IPedidos) =>
//           new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
//       );
//       set({ pedidos: PedidosOrdenados, loading: false });
//     } catch (error: any) {
//       const mensajeDelDev = "No se pudo traer los Pedidos";
//       console.error(mensajeDelDev, error);
//       toast.error(error.message || mensajeDelDev);
//       set({ loading: false });
//     }
//   },
// }));
