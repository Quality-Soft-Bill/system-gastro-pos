import { create } from "zustand";
import toast from "react-hot-toast";
import { getTokenFromCookies } from "@/helpers/cookies";
import { RUTA } from "@/helpers/rutas";

export type IPedidos = {
  id: string;
  nombre: string;
  unidad_medida: string;
  stock_actual: string;
  stock_minimo: string;
  costo_unitario: string;
  observaciones: string;
  created_at: Date;
};

type PedidosState = {
  loading: boolean;
  pedidos: IPedidos[];
  traerPedidos: () => Promise<void>;
};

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
      console.log(responseData);
      if (!res.ok) {
        throw new Error(responseData.message);
      }
      const PedidosOrdenados = responseData.data.sort(
        (a: IPedidos, b: IPedidos) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
      set({ pedidos: PedidosOrdenados, loading: false });
    } catch (error: any) {
      const mensajeDelDev = "No se pudo traer los Pedidos";
      console.error(mensajeDelDev, error);
      toast.error(error.message || mensajeDelDev);
      set({ loading: false });
    }
  },
}));
