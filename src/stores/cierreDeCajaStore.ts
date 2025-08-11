import { create } from "zustand";
import toast from "react-hot-toast";
import { getTokenFromCookies } from "@/helpers/cookies";
import { RUTA } from "@/helpers/rutas";

interface CajaData {
  id: string;
  establecimiento_id: string;
  usuario_cajero_id: string;
  fecha_hora_apertura: string;
  fecha_hora_cierre: string | null;
  saldo_inicial_caja: string;
  saldo_final_contado: string;
  total_ventas_brutas: string;
  total_descuentos: string;
  total_impuestos: string;
  total_propina: string;
  total_neto_ventas: string;
  total_pagos_efectivo: string;
  total_pagos_tarjeta: string;
  total_pagos_otros: string;
  total_recaudado: string;
  diferencia_caja: string;
  cerrado: boolean;
  observaciones: string | null;
  created_at: string;
  updated_at: string;
}

type CajaState = {
  loading: boolean;
  caja: CajaData | null;
  traerCierresDeCaja: () => Promise<void>;
};

export const useCajaStore = create<CajaState>((set, get) => ({
  loading: false,
  caja: null,

  traerCierresDeCaja: async () => {
    set({ loading: true });
    const token = getTokenFromCookies();

    try {
      const res = await fetch(`${RUTA}/cierres-caja`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const responseData = await res.json();
      console.log("RAW Caja: ", responseData);

      if (!res.ok) {
        throw new Error(responseData.message);
      }

      set({
        caja: responseData.data,
        loading: false,
      });
    } catch (error: any) {
      const mensajeDev = "Fetch Caja fallido";
      console.error(mensajeDev, error);
      toast.error(error.message || mensajeDev);
      set({ loading: false });
    }
  },
}));
