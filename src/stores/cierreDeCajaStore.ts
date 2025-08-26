import { create } from "zustand";
import toast from "react-hot-toast";
import { RUTA } from "@/helpers/rutas";
import { useAuthStore } from "./authStore";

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

export type IDataParaCierreDeCaja = {
  establecimientoId: string;
  usuarioCajeroId: string;
  saldoFinalContado: number;
  observaciones: string;
};

export type IDataParaAperturaDeCaja = {
  establecimientoId: string;
  usuarioCajeroId: string;
  saldoInicialCaja: number;
};

type CajaState = {
  loading: boolean;
  caja: CajaData | null;
  traerCierresDeCaja: () => Promise<void>;
  cierreDeCaja: (data: IDataParaCierreDeCaja) => Promise<void>;
  aperturaDeCaja: (data: IDataParaAperturaDeCaja) => Promise<void>;
};

const getTokenFromStore = () => {
  return useAuthStore.getState().token;
};

export const useCajaStore = create<CajaState>((set, get) => ({
  loading: false,
  caja: null,

  traerCierresDeCaja: async () => {
    set({ loading: true });
    const token = getTokenFromStore();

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

  cierreDeCaja: async (data) => {
    const token = getTokenFromStore();
    set({ loading: true });
    console.warn("Raw lo que mando para cerrar caja:", data);

    try {
      const res = await fetch(`${RUTA}/cierres-caja/cierre`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });

      const responseData = await res.json();
      console.log(responseData);

      if (!res.ok) {
        throw new Error(responseData.message);
      }

      toast.success(responseData.message);
      set({ loading: false });
    } catch (error: any) {
      const mensajeDev = "No se pudo cerrar la caja";
      console.error(mensajeDev, error);
      toast.error(error.message || mensajeDev);
      set({ loading: false });
    }
  },

  aperturaDeCaja: async (data) => {
    const token = getTokenFromStore();
    set({ loading: true });
    console.warn("Lo que mando", data);

    try {
      const res = await fetch(`${RUTA}/cierres-caja/apertura`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });

      const responseData = await res.json();
      console.log(responseData);

      if (!res.ok) {
        throw new Error(responseData.message);
      }

      toast.success(responseData.message);
      set({ loading: false });
    } catch (error: any) {
      const mensajeDev = "No se pudo realizar la apertura de caja";
      console.error(mensajeDev, error);
      toast.error(error.message || mensajeDev);
      set({ loading: false });
    }
  },
}));






// import { create } from "zustand";
// import toast from "react-hot-toast";
// import { RUTA } from "@/helpers/rutas";
// import { useAuthStore } from "./authStore";

// interface CajaData {
//   id: string;
//   establecimiento_id: string;
//   usuario_cajero_id: string;
//   fecha_hora_apertura: string;
//   fecha_hora_cierre: string | null;
//   saldo_inicial_caja: string;
//   saldo_final_contado: string;
//   total_ventas_brutas: string;
//   total_descuentos: string;
//   total_impuestos: string;
//   total_propina: string;
//   total_neto_ventas: string;
//   total_pagos_efectivo: string;
//   total_pagos_tarjeta: string;
//   total_pagos_otros: string;
//   total_recaudado: string;
//   diferencia_caja: string;
//   cerrado: boolean;
//   observaciones: string | null;
//   created_at: string;
//   updated_at: string;
// }

// type CajaState = {
//   loading: boolean;
//   caja: CajaData | null;
//   traerCierresDeCaja: () => Promise<void>;
// };

// export const useCajaStore = create<CajaState>((set, get) => ({
//   loading: false,
//   caja: null,

//   traerCierresDeCaja: async () => {
//     set({ loading: true });
//     const token = useAuthStore.getState().token; 

//     try {
//       const res = await fetch(`${RUTA}/cierres-caja`, {
//         method: "GET",
//         headers: {
//           "Content-Type": "application/json",
//           Authorization: `Bearer ${token}`,
//         },
//       });

//       const responseData = await res.json();
//       console.log("RAW Caja: ", responseData);

//       if (!res.ok) {
//         throw new Error(responseData.message);
//       }

//       set({
//         caja: responseData.data,
//         loading: false,
//       });
//     } catch (error: any) {
//       const mensajeDev = "Fetch Caja fallido";
//       console.error(mensajeDev, error);
//       toast.error(error.message || mensajeDev);
//       set({ loading: false });
//     }
//   },
  
// }));
