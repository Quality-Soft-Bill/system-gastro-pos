// src/stores/mesasStore.ts
import { RUTA } from "@/helpers/rutas";
import { create } from "zustand";
import toast from "react-hot-toast";
import { getTokenFromCookies } from "@/helpers/cookies";
import { Mesa, EstadoMesa } from "@/types/models";

export interface CreateMesaDto {
  establecimiento_id: string;
  numero: string;
  capacidad: number;
  estado: EstadoMesa;
  ubicacion_descripcion?: string;
}

export interface UpdateMesaDto {
  numero?: string;
  capacidad?: number;
  estado?: EstadoMesa; // Usamos el enum EstadoMesa
  ubicacion_descripcion?: string;
}

// Tipado para el estado de la store de mesas
type MesasState = {
  loading: boolean;
  mesas: Mesa[];
  error: string | null;
  fetchMesas: () => Promise<void>;
  fetchMesaById: (id: string) => Promise<Mesa | undefined>;
  createMesa: (mesaData: CreateMesaDto) => Promise<Mesa | undefined>;
  updateMesa: (
    id: string,
    mesaData: UpdateMesaDto
  ) => Promise<Mesa | undefined>;
  deleteMesa: (id: string) => Promise<boolean>;
};

export const useMesasStore = create<MesasState>((set, get) => ({
  loading: false,
  mesas: [],
  error: null,

  fetchMesas: async () => {
    set({ loading: true, error: null });
    const token = getTokenFromCookies();
    if (!token) {
      toast.error("No hay token de autenticación disponible.");
      set({ loading: false, error: "No token" });
      return;
    }

    try {
      const res = await fetch(`${RUTA}/mesas`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      console.log(data);
      if (!res.ok) {
        throw new Error(data.message);
      }

      set({ mesas: data.data, loading: false });
    } catch (error: any) {
      const mensajeDelDev = "No se pudo traer las mesas";
      console.error(mensajeDelDev, error);
      toast.error(error.message || mensajeDelDev);
      set({ loading: false });
    }
  },

  fetchMesaById: async (id: string) => {
    set({ loading: true, error: null });
    const token = getTokenFromCookies();
    if (!token) {
      toast.error("No hay token de autenticación disponible.");
      set({ loading: false, error: "No token" });
      return;
    }

    try {
      const res = await fetch(`${RUTA}/mesas/${id}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || `Error al obtener mesa con ID ${id}`);
      }

      set({ loading: false });
      return data;
    } catch (error: any) {
      console.error(`Fetch mesa por ID (${id}) fallido:`, error);
      toast.error(error.message || `No se pudo cargar la mesa con ID ${id}`);
      set({
        loading: false,
        error: error.message || "Error al cargar mesa por ID",
      });
      return undefined;
    }
  },

  createMesa: async (mesaData: CreateMesaDto) => {
    set({ loading: true, error: null });
    const token = getTokenFromCookies();
    if (!token) {
      toast.error("No hay token de autenticación disponible.");
      set({ loading: false, error: "No token" });
      return;
    }

    try {
      const res = await fetch(`${RUTA}/mesas`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(mesaData),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Error al crear mesa");
      }

      await get().fetchMesas();

      toast.success("Mesa creada exitosamente.");
      set({ loading: false });
      return data;
    } catch (error: any) {
      console.error("Creación de mesa fallida:", error);
      toast.error(error.message || "No se pudo crear la mesa");
      set({ loading: false, error: error.message || "Error al crear mesa" });
      return undefined;
    }
  },

  updateMesa: async (id: string, mesaData: UpdateMesaDto) => {
    set({ loading: true, error: null });
    const token = getTokenFromCookies();
    if (!token) {
      toast.error("No hay token de autenticación disponible.");
      set({ loading: false, error: "No token" });
      return;
    }

    try {
      const res = await fetch(`${RUTA}/mesas/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(mesaData),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data.message || `Error al actualizar mesa con ID ${id}`
        );
      }

      await get().fetchMesas();
      set({ loading: false });
      toast.success("Mesa actualizada exitosamente.");
      return data;
    } catch (error: any) {
      console.error(`Actualización de mesa (${id}) fallida:`, error);
      toast.error(
        error.message || `No se pudo actualizar la mesa con ID ${id}`
      );
      set({
        loading: false,
        error: error.message || "Error al actualizar mesa",
      });
      return undefined;
    }
  },

  deleteMesa: async (id: string) => {
    set({ loading: true, error: null });
    const token = getTokenFromCookies();
    if (!token) {
      toast.error("No hay token de autenticación disponible.");
      set({ loading: false, error: "No token" });
      return false;
    }

    try {
      const res = await fetch(`${RUTA}/mesas/${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(
          errorData.message || `Error al eliminar mesa con ID ${id}`
        );
      }

      await get().fetchMesas();

      toast.success("Mesa eliminada exitosamente.");
      set({ loading: false });

      return true;
    } catch (error: any) {
      console.error(`Eliminación de mesa (${id}) fallida:`, error);
      toast.error(error.message || `No se pudo eliminar la mesa con ID ${id}`);
      set({ loading: false, error: error.message || "Error al eliminar mesa" });
      return false;
    }
  },
}));
