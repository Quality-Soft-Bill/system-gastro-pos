import { create } from 'zustand';
import { RUTA } from '../helpers/rutas';
import { toast } from 'sonner';
import { useAuthStore } from './authStore';

type TipoDocumento = {
  id: string;
  nombre: string;
  codigo: string;
};


type ClienteState = {
  loading: boolean;
  tiposDocumentos: TipoDocumento[];
  traerTiposDeDocumento: () => Promise<void>;
};

export const useClienteStore = create<ClienteState>((set) => ({
  loading: false,
  tiposDocumentos: [],

  traerTiposDeDocumento: async () => {
    const token = useAuthStore.getState().token; 
    set({ loading: true });

    try {
      const res = await fetch(`${RUTA}/clientes/tipos-documento`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        }
      });

      const responseData = await res.json();

      if (!res.ok) {
        throw new Error(responseData.message);
      }
      
      set({
        tiposDocumentos: responseData.data as TipoDocumento[],
        loading: false
      });
    } catch (error: any) {
      const mensajeDev = 'No se pudo traer los tipos de documentos';
      console.error(mensajeDev, error);
      toast.error(error.message || mensajeDev);
      set({ loading: false });
    }
  }
}));
