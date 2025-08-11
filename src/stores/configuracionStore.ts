import { RUTA } from "@/helpers/rutas";
import { create } from "zustand";
import toast from "react-hot-toast";
import { getTokenFromCookies } from "@/helpers/cookies";
import { Select } from "./datosExtraStore";
import { IFormMedioDePago } from "@/app/configuracion/page";

export type IMediosDePago = {
  id: string;
  es_efectivo: boolean;
  nombre: string;
};

type ConfiguracionState = {
  loading: boolean;
  mediosDePago: IMediosDePago[];
  traerMediosDePago: () => Promise<void>;
  eliminarMedioDePago: (id: string) => Promise<void>;
  crearMedioDePago: (data: IFormMedioDePago) => Promise<void>;
  traerConfiguracionEstablecimiento: (id: string) => Promise<void>;
};

export const useConfiguracionStore = create<ConfiguracionState>((set, get) => ({
  loading: false,
  mediosDePago: [],

  traerMediosDePago: async () => {
    set({ loading: true });
    const token = getTokenFromCookies();

    try {
      const res = await fetch(`${RUTA}/medios-pago`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message);
      }
      // console.log("Medios de pago RAW: ", data);
      set({
        mediosDePago: data.data,
        loading: false,
      });
    } catch (error: any) {
      const mensajeDev = "No se pudo traer los medios de pago";
      console.error(mensajeDev, error);
      toast.error(error.message || mensajeDev);
      set({
        loading: false,
      });
    }
  },

  crearMedioDePago: async (nombre) => {
    set({ loading: true });
    const token = getTokenFromCookies();
    console.warn("Lo que le mando al crear (RAW): ", nombre);
    try {
      const res = await fetch(`${RUTA}/medios-pago`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(nombre),
      });

      const responseData = await res.json();
      if (!res.ok) {
        throw new Error(responseData.message);
      }
      await get().traerMediosDePago();

      toast.success("Medio creada exitosamente");

      set({ loading: false });
    } catch (error: any) {
      const mensajeDelDev = "No se pudo crear el medio de pago";
      console.error(mensajeDelDev, error);
      toast.error(error.message || mensajeDelDev);
      set({ loading: false });
    }
  },

  eliminarMedioDePago: async (id: string) => {
    set({ loading: true });
    const token = getTokenFromCookies();

    try {
      const res = await fetch(`${RUTA}/medios-pago/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      // const data = await res.text();

      //!Devuelve nada
      // if (!res.ok) {
      //   throw new Error(data.message);
      // }

      await get().traerMediosDePago();
      toast.success("Medio Eliminado.");
      set({ loading: true });
    } catch (error: any) {
      const mensajeDev = "No se pudo eliminar el medio de pago";
      console.error(mensajeDev, error);
      toast.error(error.message || mensajeDev);
      set({ loading: true });
    }
  },

  traerConfiguracionEstablecimiento: async (id) => {
    set({ loading: true });
    const token = getTokenFromCookies();

    try {
      const res = await fetch(
        `${RUTA}/establecimiento/${id}/configuracion-pedidos`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await res.json();
      console.log("Configuracion RAW: ", data);

      if (!res.ok) {
        throw new Error(data.message);
      }
      set({
        mediosDePago: data.data,
        loading: false,
      });
    } catch (error: any) {
      const mensajeDev = "No se pudo traer la configuracion";
      console.error(mensajeDev, error);
      toast.error(error.message || mensajeDev);
      set({
        loading: false,
      });
    }
  },
}));
