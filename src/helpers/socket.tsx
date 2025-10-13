import { io, Socket } from "socket.io-client";
import { RUTA } from "./rutas";
import { useAuthStore } from "@/stores/authStore";

let socket: Socket | undefined; // Socket para el servidor Cloud (NestJS)
let pluginSocket: Socket | undefined; // Socket para el Plugin Local
const PLUGIN_URL = "http://127.0.0.1:8000";
const sendPrintJobToPlugin = (payload: any) => {
  if (pluginSocket && pluginSocket.connected) {
    console.log("[WS -> PLUGIN] Reenviando tarea de impresión al Plugin Local (vía WS)...");
    pluginSocket.emit('printJob', payload);

    console.log("[WS -> PLUGIN] ✅ Evento 'printJob' enviado.");
    
  } else {
    console.error("[WS - PLUGIN] ❌ No se pudo reenviar la tarea: El Socket del Plugin Local no está conectado.");
  }
};
const connectPluginSocket = (id: string) => {
    if (pluginSocket && pluginSocket.connected) return;

    if (!pluginSocket) {
        pluginSocket = io(PLUGIN_URL, {
            transports: ["websocket"],
            reconnection: true,
        });

        pluginSocket.on("connect", () => {
            console.warn("[WS - PLUGIN] Conectado al Plugin Local.");
            pluginSocket!.emit("joinEstablecimiento", id); 
        });

        pluginSocket.on("connect_error", (err) => {
            console.error("[WS - PLUGIN] ❌ Error de conexión al Plugin Local. Asegúrese de que el Plugin esté en ejecución.", err.message);
        });

        pluginSocket.on("disconnect", (reason) => {
            console.warn("[WS - PLUGIN] Desconectado del Plugin Local:", reason);
        });
    }
}


export const conectarSocket = async (
  establecimientoId: string
): Promise<Socket> => {
  const token = useAuthStore.getState().token;
  if (!socket || !socket.connected) {
    socket = io(RUTA, {
      transports: ["websocket"],
      auth: { token },
      reconnection: true,
    });

    socket.on("connect", () => {
      console.warn("[WS - CLOUD] Conectado al servidor Cloud (NestJS)");
      socket!.emit("joinEstablecimiento", establecimientoId);
      connectPluginSocket(establecimientoId); 
    });
    socket.on('printJob', (payload: any) => {
        console.log("[WS - CLOUD] 🔔 Tarea de impresión recibida del servidor CLOUD:", payload);
        sendPrintJobToPlugin(payload);
        
    });

    socket.on('mesaUpdated', (data: any) => {
        console.log(`[WS - CLOUD] Actualización de Mesa: ${data.id} a ${data.estado}`);
    });

    socket.on("connect_error", (err) => {
      console.error("[WS - CLOUD] Error de conexión:", err);
    });

    socket.on("error", (err) => {
      console.error("[WS - CLOUD] Error general:", err);
    });

    socket.on("disconnect", (reason) => {
      console.warn("[WS - CLOUD] Desconectado:", reason);
    });
  }

  return socket;
};

export const getSocket = () => socket;









// import { io, Socket } from "socket.io-client";
// import { RUTA } from "./rutas";
// import { useAuthStore } from "@/stores/authStore";

// let socket: Socket | undefined; 
// let pluginSocket: Socket | undefined; 
// const PLUGIN_URL = "http://127.0.0.1:8000"; 

// const sendPrintJobToPlugin = (payload: any) => {
//   if (pluginSocket && pluginSocket.connected) {
//     console.log("[WS] Reenviando tarea de impresión al Plugin Local (vía WS)...");
    
//     pluginSocket.emit('printJob', payload);

//     console.log("[WS -> PLUGIN] ✅ Evento 'printJob' enviado al Plugin Local.");
    
//   } else {
//     console.error("[WS - PLUGIN] ❌ No se pudo reenviar la tarea: El Socket del Plugin Local no está conectado.");
//   }
// };
// export const conectarSocket = async (
//   establecimientoId: string
// ): Promise<Socket> => {
//   const token = useAuthStore.getState().token;

//   if (!socket || !socket.connected) {
//     socket = io(RUTA, {
//       transports: ["websocket"],
//       auth: { token },
//       reconnection: true,
//     });

//     socket.on("connect", () => {
//       console.warn("[WS - CLOUD] Conectado al servidor Cloud (NestJS)");
//       socket!.emit("joinEstablecimiento", establecimientoId);
//       connectPluginSocket(establecimientoId); 
//     });
//     socket.on('printJob', (payload: any) => {
//         console.log("[WS - CLOUD] 🔔 Tarea de impresión recibida del servidor CLOUD:", payload);
//         sendPrintJobToPlugin(payload);
//     });
//     socket.on('mesaUpdated', (data: any) => {
//         console.log(`[WS - CLOUD] Actualización de Mesa: ${data.id} a ${data.estado}`);
//     });

//     socket.on("connect_error", (err) => {
//       console.error("[WS - CLOUD] Error de conexión:", err);
//     });

//     socket.on("error", (err) => {
//       console.error("[WS - CLOUD] Error general:", err);
//     });

//     socket.on("disconnect", (reason) => {
//       console.warn("[WS - CLOUD] Desconectado:", reason);
//     });
//   }
//   const connectPluginSocket = (id: string) => {
//     if (!pluginSocket || !pluginSocket.connected) {
//         pluginSocket = io(PLUGIN_URL, {
//             transports: ["websocket"],
//             reconnection: true,
//         });

//         pluginSocket.on("connect", () => {
//             console.warn("[WS - PLUGIN] Conectado al Plugin Local.");
//         });

//         pluginSocket.on("connect_error", (err) => {
//             console.error("[WS - PLUGIN] ❌ Error de conexión al Plugin Local. Asegúrese de que el Plugin esté en ejecución.", err.message);
//         });

//         pluginSocket.on("disconnect", (reason) => {
//             console.warn("[WS - PLUGIN] Desconectado del Plugin Local:", reason);
//         });
//     }
//   }

//   return socket;
// };

// export const getSocket = () => socket;
