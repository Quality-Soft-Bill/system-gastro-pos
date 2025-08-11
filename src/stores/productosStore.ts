import { create } from "zustand";
import toast from "react-hot-toast";
import { getTokenFromCookies } from "@/helpers/cookies";
import { RUTA } from "@/helpers/rutas";
import { IIngredientesFormData } from "@/features/ingredientes/FormIngredientes";
import { IFormProducto } from "@/features/Menu/FormProducto";
import { limpiarDecimalesCero } from "@/helpers/limpiarDecimales";

export interface Producto {
  id: string;
  establecimiento_id: string;
  categoria_id: string;
  nombre: string;
  descripcion: string;
  precio: string;
  imagen_url: string;
  activo: boolean;
  created_at: string;
  updated_at: string;
  categoria: {
    id: string;
    establecimiento_id: string;
    nombre: string;
    imagen_url: string | null;
    created_at: string;
    updated_at: string;
  };
  receta: {
    id: string;
    producto_id: string;
    ingrediente_id: string;
    cantidad_necesaria: string;
    ingrediente: {
      id: string;
      establecimiento_id: string;
      nombre: string;
      unidad_medida: string;
      stock_actual: string;
      stock_minimo: string;
      costo_unitario: string;
      volumen_por_unidad: string | null;
      fecha_ultima_compra: string;
      cantidad_ultima_compra: string;
      observaciones: string;
      created_at: string;
      updated_at: string;
    };
  }[];
}

type ProductosState = {
  loading: boolean;
  productos: Producto[];
  traerProductos: () => Promise<void>;
  crearProducto: (data: IFormProducto) => Promise<void>;
  actualizarProducto: (data: IFormProducto) => Promise<void>;
  eliminarProducto: (id: string) => Promise<void>;
  traerProductoPorID: (id: string) => Promise<Producto | null>;
};

//Esto es necesario para mandar solo data necesaria al back
function limpiarProductoParaActualizar(dataOriginal: IFormProducto) {
  return {
    categoria_id: dataOriginal.categoria_id,
    nombre: dataOriginal.nombre,
    descripcion: dataOriginal.descripcion,
    precio: parseFloat(dataOriginal.precio),
    imagen_url: dataOriginal.imagen_url,
    activo: dataOriginal.activo,
    receta: dataOriginal.receta.map((item) => ({
      ingrediente_id: item.ingrediente_id,
      cantidad_necesaria: parseFloat(item.cantidad_necesaria),
    })),
  };
}

export const useProductosStore = create<ProductosState>((set, get) => ({
  loading: false,
  productos: [],

  traerProductos: async () => {
    set({ loading: true });
    const token = getTokenFromCookies();
    try {
      const res = await fetch(`${RUTA}/productos`, {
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
      // console.log(responseData);

      set({ productos: responseData.data, loading: false });
    } catch (error: any) {
      const mensajeDelDev = "No se pudo traer los productos";
      console.error(mensajeDelDev, error);
      toast.error(error.message || mensajeDelDev);
      set({ loading: false });
    }
  },

  traerProductoPorID: async (id) => {
    set({ loading: true });
    const token = getTokenFromCookies();
    try {
      const res = await fetch(`${RUTA}/productos/${id}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const responseData = await res.json();
      console.log("Producto por id", responseData);
      if (!res.ok) {
        throw new Error(responseData.message);
      }

      set({ loading: false });
      return limpiarDecimalesCero(responseData.data);
    } catch (error: any) {
      const mensajeDelDev = "No se pudo traer los productos";
      console.error(mensajeDelDev, error);
      toast.error(error.message || mensajeDelDev);
      set({ loading: false });
      return null;
    }
  },

  crearProducto: async (data) => {
    set({ loading: true });
    const token = getTokenFromCookies();
    const { id, ...ProductoSinId } = data;
    console.warn("Lo que le mando para crear el producto", ProductoSinId);
    try {
      const res = await fetch(`${RUTA}/productos`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(ProductoSinId),
      });

      const responseData = await res.json();
      if (!res.ok) {
        throw new Error(responseData.message);
      }
      await get().traerProductos();

      set({ loading: false });
      toast.success("Producto creado exitosamente");
    } catch (error: any) {
      const mensajeDelDev = "No se pudo crear el Producto";
      console.error(mensajeDelDev, error);
      toast.error(error.message || mensajeDelDev);
      set({ loading: false });
    }
  },

  actualizarProducto: async (data) => {
    set({ loading: true });
    const token = getTokenFromCookies();
    const cleanData = limpiarProductoParaActualizar(data);

    console.warn("Lo que mando al ACTUALIZAR: ", cleanData);
    try {
      const res = await fetch(`${RUTA}/productos/${data.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(cleanData),
      });

      const responseData = await res.json();
      if (!res.ok) {
        throw new Error(responseData.message);
      }
      await get().traerProductos();

      toast.success("Producto actualizado exitosamente");

      set({ loading: false });
    } catch (error: any) {
      const mensajeDelDev = "No se pudo actualizar el producto";
      console.error(mensajeDelDev, error);
      toast.error(error.message || mensajeDelDev);
      set({ loading: false });
    }
  },

  eliminarProducto: async (id) => {
    set({ loading: true });
    const token = getTokenFromCookies();

    try {
      const res = await fetch(`${RUTA}/productos/${id}`, {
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

      await get().traerProductos();
      toast.success("Ingrediente eliminado exitosamente");

      set({ loading: false });
    } catch (error: any) {
      const mensajeDelDev = "No se pudo eliminar el producto";
      console.error(mensajeDelDev, error);
      toast.error(error.message || mensajeDelDev);
      set({ loading: false });
    }
  },
}));
