import { RUTA } from "@/helpers/rutas";
import { create } from "zustand";
import toast from "react-hot-toast";
import { useAuthStore } from "./authStore";
import { handleApiResponse } from "@/helpers/handleApiResponse";
import { IImpresora } from "@/app/configuracion/page";

interface IImpresoraPlugin {
  nombre: string; 
  ruta: string;   
  tipo: string;   
}

type ImpresoraState = {
  loading: boolean;
  impresoras: IImpresora[];
  impresorasDisponibles: IImpresoraPlugin[]; 
  traerImpresoras: () => Promise<void>;
  traerImpresorasDisponibles: () => Promise<void>; 
  crearImpresora: (nueva: Partial<IImpresora>) => Promise<void>;
  actualizarImpresora: (
    cambios: Partial<IImpresora>,
    id: number | string
  ) => Promise<void>;
  eliminarImpresora: (id: number | string) => Promise<void>;
};

export const useImpresoraStore = create<ImpresoraState>((set, get) => ({
  loading: false,
  impresoras: [],
  impresorasDisponibles: [],
  
  // Función para obtener las impresoras configuradas en la DB
  traerImpresoras: async () => {
    set({ loading: true });
    const token = useAuthStore.getState().token;

    try {
      const res = await fetch(`${RUTA}/impresoras`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const responseData = await handleApiResponse({
        backResponse: res,
        mensajeDeFallo: "No se pudo traer las impresoras",
        debugg: false,
      });

      set({
        impresoras: responseData.data,
      });
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || "Error al traer impresoras");
    } finally {
      set({ loading: false });
    }
  },

  // Función para obtener las impresoras disponibles del plugin, a través del backend
  traerImpresorasDisponibles: async () => { 
    set({ loading: true }); 
    const token = useAuthStore.getState().token;
    
    // URL simplificada, el backend maneja IP/Puerto
    const url = `${RUTA}/impresoras/disponibles`; 
    
    try {
      const res = await fetch(url, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const responseData = await handleApiResponse({
        backResponse: res,
        mensajeDeFallo: "No se pudo conectar con el plugin de impresión para obtener las disponibles.",
        debugg: false,
      });

      set({
        // Se espera el array de IImpresoraPlugin[] con nombre, ruta, tipo
        impresorasDisponibles: responseData.data, 
      });
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || "Error al conectar con el plugin de impresión.");
      set({ impresorasDisponibles: [] });
    } finally {
        set({ loading: false }); 
    }
  },
  
  // Función para crear una impresora
  crearImpresora: async (nueva) => {
    set({ loading: true });
    const token = useAuthStore.getState().token;

    try {
      const res = await fetch(`${RUTA}/impresoras`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        // 'nueva' debe incluir 'descripcion' con la ruta técnica seleccionada del plugin
        body: JSON.stringify(nueva), 
      });

      const responseData = await handleApiResponse({
        backResponse: res,
        mensajeDeFallo: "No se pudo crear la impresora",
        debugg: false,
      });

      toast.success("Impresora creada correctamente");
      await get().traerImpresoras();
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || "Error al crear impresora");
    } finally {
      set({ loading: false });
    }
  },

  // Función para actualizar una impresora
  actualizarImpresora: async (cambios, id) => {
    set({ loading: true });
    const token = useAuthStore.getState().token;
    console.warn("Raw actualizar: ", cambios);
    try {
      const res = await fetch(`${RUTA}/impresoras/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(cambios),
      });

      const responseData = await handleApiResponse({
        backResponse: res,
        mensajeDeFallo: "No se pudo actualizar la impresora",
        debugg: false,
      });

      toast.success("Impresora actualizada correctamente");
      await get().traerImpresoras(); 
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || "Error al actualizar impresora");
    } finally {
      set({ loading: false });
    }
  },
  
  // Función para eliminar una impresora
  eliminarImpresora: async (id) => {
    set({ loading: true });
    const token = useAuthStore.getState().token;
    try {
      const res = await fetch(`${RUTA}/impresoras/${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const responseData = await handleApiResponse({
        backResponse: res,
        mensajeDeFallo: "No se pudo eliminar la impresora",
      });

      toast.success("Impresora eliminada correctamente");
      await get().traerImpresoras(); 
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || "Error al eliminar impresora");
    } finally {
      set({ loading: false });
    }
  },
}));





// import { RUTA } from "@/helpers/rutas";
// import { create } from "zustand";
// import toast from "react-hot-toast";
// import { useAuthStore } from "./authStore";
// import { handleApiResponse } from "@/helpers/handleApiResponse";
// import { IImpresora } from "@/app/configuracion/page";

// type ImpresoraState = {
//   loading: boolean;
//   impresoras: IImpresora[];
//   impresorasDisponibles: { nombre: string }[];
//   traerImpresoras: () => Promise<void>;
//   traerImpresorasDisponibles: (ip: string, puerto: string | number) => Promise<void>; 
//   crearImpresora: (nueva: Partial<IImpresora>) => Promise<void>;
//   actualizarImpresora: (
//     cambios: Partial<IImpresora>,
//     id: number | string
//   ) => Promise<void>;
//   eliminarImpresora: (id: number | string) => Promise<void>;
// };

// export const useImpresoraStore = create<ImpresoraState>((set, get) => ({
//   loading: false,
//   impresoras: [],
//   impresorasDisponibles: [],
//   traerImpresoras: async () => {
//     set({ loading: true });
//     const token = useAuthStore.getState().token;

//     try {
//       const res = await fetch(`${RUTA}/impresoras`, {
//         method: "GET",
//         headers: {
//           "Content-Type": "application/json",
//           Authorization: `Bearer ${token}`,
//         },
//       });

//       const responseData = await handleApiResponse({
//         backResponse: res,
//         mensajeDeFallo: "No se pudo traer las impresoras",
//         debugg: false,
//       });

//       set({
//         impresoras: responseData.data,
//       });
//     } catch (error: any) {
//       console.error(error);
//       toast.error(error.message || "Error al traer impresoras");
//     } finally {
//       set({ loading: false });
//     }
//   },

//   traerImpresorasDisponibles: async (ip, puerto) => { 
//     set({ loading: true }); 
//     const token = useAuthStore.getState().token;
//     const url = `${RUTA}/impresoras/disponibles/${ip}/${puerto}`;
//     try {
//       const res = await fetch(url, {
//         method: "GET",
//         headers: {
//           "Content-Type": "application/json",
//           Authorization: `Bearer ${token}`,
//         },
//       });

//       const responseData = await handleApiResponse({
//         backResponse: res,
//         mensajeDeFallo: "No se pudo conectar con el plugin de impresión para obtener las disponibles.",
//         debugg: false,
//       });

//       set({
//         impresorasDisponibles: responseData.data, 
//       });
//     } catch (error: any) {
//       console.error(error);
//       toast.error(error.message || "Error al conectar con el plugin de impresión.");
//       set({ impresorasDisponibles: [] });
//     } finally {
//         set({ loading: false }); 
//     }
//   },
//   crearImpresora: async (nueva) => {
//     set({ loading: true });
//     const token = useAuthStore.getState().token;

//     try {
//       const res = await fetch(`${RUTA}/impresoras`, {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//           Authorization: `Bearer ${token}`,
//         },
//         body: JSON.stringify(nueva),
//       });

//       const responseData = await handleApiResponse({
//         backResponse: res,
//         mensajeDeFallo: "No se pudo crear la impresora",
//         debugg: false,
//       });

//       toast.success("Impresora creada correctamente");
//       await get().traerImpresoras();
//     } catch (error: any) {
//       console.error(error);
//       toast.error(error.message || "Error al crear impresora");
//     } finally {
//       set({ loading: false });
//     }
//   },

//   actualizarImpresora: async (cambios, id) => {
//     set({ loading: true });
//     const token = useAuthStore.getState().token;
//     console.warn("Raw actualizar: ", cambios);
//     try {
//       const res = await fetch(`${RUTA}/impresoras/${id}`, {
//         method: "PUT",
//         headers: {
//           "Content-Type": "application/json",
//           Authorization: `Bearer ${token}`,
//         },
//         body: JSON.stringify(cambios),
//       });

//       const responseData = await handleApiResponse({
//         backResponse: res,
//         mensajeDeFallo: "No se pudo actualizar la impresora",
//         debugg: false,
//       });

//       toast.success("Impresora actualizada correctamente");
//       await get().traerImpresoras(); 
//     } catch (error: any) {
//       console.error(error);
//       toast.error(error.message || "Error al actualizar impresora");
//     } finally {
//       set({ loading: false });
//     }
//   },
//   eliminarImpresora: async (id) => {
//     set({ loading: true });
//     const token = useAuthStore.getState().token;
//     try {
//       const res = await fetch(`${RUTA}/impresoras/${id}`, {
//         method: "DELETE",
//         headers: {
//           "Content-Type": "application/json",
//           Authorization: `Bearer ${token}`,
//         },
//       });

//       const responseData = await handleApiResponse({
//         backResponse: res,
//         mensajeDeFallo: "No se pudo eliminar la impresora",
//       });

//       toast.success("Impresora eliminada correctamente");
//       await get().traerImpresoras(); 
//     } catch (error: any) {
//       console.error(error);
//       toast.error(error.message || "Error al eliminar impresora");
//     } finally {
//       set({ loading: false });
//     }
//   },
// }));