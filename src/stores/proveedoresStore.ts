import { create } from "zustand";
import toast from "react-hot-toast";
import { RUTA } from "@/helpers/rutas";
import { IProveedor, IProveedorForm } from "@/types/models";
import { useAuthStore } from "./authStore";

type TipoBusqueda = 'documento' | 'nombre';

type ProveedoresState = {
  loading: boolean;
  proveedores: IProveedor[];
  proveedoresBusqueda: IProveedor[];
  loadingBusqueda: boolean;
  traerProveedores: () => Promise<void>;
  buscarProveedores: (searchTerm: string, tipoBusqueda?: TipoBusqueda) => Promise<IProveedor[]>;
  crearProveedor: (data: IProveedorForm) => Promise<void>;
  actualizarProveedor: (data: IProveedorForm) => Promise<void>;
  eliminarProveedor: (id: string) => Promise<void>;
};

export const useProveedoresStore = create<ProveedoresState>((set, get) => ({
  loading: false,
  proveedores: [],
  proveedoresBusqueda: [],
  loadingBusqueda: false,

  traerProveedores: async () => {
    set({ loading: true });
    const token = useAuthStore.getState().token; 
    try {
      const res = await fetch(`${RUTA}/proveedores`, {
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

      set({ proveedores: responseData.data, loading: false });
    } catch (error: any) {
      const mensajeDelDev = "No se pudo traer los Proveedores";
      console.error(mensajeDelDev, error);
      toast.error(error.message || mensajeDelDev);
      set({ loading: false });
    }
  },

  buscarProveedores: async (searchTerm: string, tipoBusqueda: TipoBusqueda = 'documento') => {
    // Validación: documento requiere al menos 1 carácter, nombre al menos 2
    const minLength = tipoBusqueda === 'documento' ? 1 : 2;
    
    if (!searchTerm || searchTerm.trim().length < minLength) {
      set({ proveedoresBusqueda: [], loadingBusqueda: false });
      return [];
    }

    set({ loadingBusqueda: true });
    const token = useAuthStore.getState().token;
    
    try {
      // Construir URL según el tipo de búsqueda
      // - Búsqueda por documento: GET /proveedores/buscar/:searchTerm
      //   → Busca en documento y NIT (límite: 10 resultados, usa índices únicos)
      // - Búsqueda por nombre: GET /proveedores/buscar-nombre/:searchTerm
      //   → Busca solo en nombre (límite: 20 resultados, ideal para autocomplete)
      const endpoint = tipoBusqueda === 'documento' 
        ? `${RUTA}/proveedores/buscar/${encodeURIComponent(searchTerm.trim())}`
        : `${RUTA}/proveedores/buscar-nombre/${encodeURIComponent(searchTerm.trim())}`;
      
      console.log(`🌐 Llamando endpoint: ${endpoint}`);
      
      const res = await fetch(endpoint, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        const errorData = await res.json();
        console.error('❌ Error del servidor:', errorData);
        throw new Error(errorData.message || 'Error al buscar proveedores');
      }

      const responseData = await res.json();
      console.log(`📦 Respuesta completa del servidor:`, responseData);
      
      // Extraer el array de proveedores del campo "data"
      const proveedores: IProveedor[] = responseData.data || responseData || [];
      console.log(`✅ Proveedores extraídos:`, proveedores.length, proveedores);
      
      set({ proveedoresBusqueda: proveedores, loadingBusqueda: false });
      return proveedores;
    } catch (error: any) {
      const mensajeDelDev = "No se pudo buscar proveedores";
      console.error(mensajeDelDev, error);
      set({ proveedoresBusqueda: [], loadingBusqueda: false });
      return [];
    }
  },

  crearProveedor: async (data) => {
    set({ loading: true });
    const token = useAuthStore.getState().token; 
    const { id, ...ProveedoresinId } = data;
    console.warn("Lo que le mando para crear el Proveedor", ProveedoresinId);
    try {
      const res = await fetch(`${RUTA}/proveedores`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(ProveedoresinId),
      });

      const responseData = await res.json();
      if (!res.ok) {
        throw new Error(responseData.message);
      }
      await get().traerProveedores();

      set({ loading: false });
      toast.success("Proveedor creado exitosamente");
    } catch (error: any) {
      const mensajeDelDev = "No se pudo crear el Proveedor";
      console.error(mensajeDelDev, error);
      toast.error(error.message || mensajeDelDev);
      set({ loading: false });
    }
  },

  actualizarProveedor: async (data) => {
    set({ loading: true });
    const token = useAuthStore.getState().token; 
    const { id, ...ProveedorsinId } = data;

    console.warn("Lo que le mando para crear el Proveedor", ProveedorsinId);
    try {
      const res = await fetch(`${RUTA}/proveedores/${data.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(ProveedorsinId),
      });

      const responseData = await res.json();
      if (!res.ok) {
        throw new Error(responseData.message);
      }
      await get().traerProveedores();

      toast.success("Proveedor actualizado exitosamente");

      set({ loading: false });
    } catch (error: any) {
      const mensajeDelDev = "No se pudo actualizar el Proveedor";
      console.error(mensajeDelDev, error);
      toast.error(error.message || mensajeDelDev);
      set({ loading: false });
    }
  },

  eliminarProveedor: async (id) => {
    set({ loading: true });
    const token = useAuthStore.getState().token; 

    try {
      const res = await fetch(`${RUTA}/proveedores/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      let responseData = null;
      const contentLength = res.headers.get("Content-Length");
      const isJsonResponse = res.headers
        .get("Content-Type")
        ?.includes("application/json");

      if (res.status !== 204 && isJsonResponse && contentLength !== "0") {
        responseData = await res.json();
      }

      if (!res.ok) {
        throw new Error(responseData?.message || "Error desconocido");
      }

      await get().traerProveedores();
      toast.success("Proveedor eliminado exitosamente");

      set({ loading: false });
    } catch (error: any) {
      const mensajeDelDev = "No se pudo eliminar el Proveedor";
      console.error(mensajeDelDev, error);
      toast.error(error.message || mensajeDelDev);
      set({ loading: false });
    }
  },
}));
