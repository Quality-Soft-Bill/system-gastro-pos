// src/components/layout/TopBar.tsx
"use client";

import * as Tooltip from "@radix-ui/react-tooltip";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Home,
  Settings,
  Users,
  Search,
  Bell,
  User,
  LogOut,
  Apple,
  Table,
  Pizza,
  Utensils,
  Truck,
  CreditCardIcon,
  Ticket,
  ReceiptText,
  Box,
} from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { useAuthStore } from "@/stores/authStore";
import toast from "react-hot-toast";

// Tipos para rutas
type Route =
  | { label: string; href: string; icon: any; external?: boolean }
  | { label: string; action: () => void; icon: any; external?: boolean };

export default function TopBar() {
  const router = useRouter();
  const { user } = useAuthStore();
  const path = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const logout = useAuthStore((state) => state.logout);
  const token = useAuthStore((state) => state.token); // ✅ Obtén el token del store

  // Cerrar menú si se hace click fuera
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(e.target as Node)
      ) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (path === "/" || path === "/terminos") return null;

  // ✅ Filtra las rutas basándote en el rol del usuario
  let routes: Route[] = [];

  // Rutas visibles para todos los roles (incluso si solo es el de cajero)
  if (user?.rol === "CAJERO") {
    routes = [
      { label: "Caja", href: "/cajero", icon: Box },
      { label: "Cierre_Caja", href: "/cierre-de-caja", icon: Box },

    ];
  } else if (user?.rol === "ADMIN" || user?.rol === "SUPERADMIN") {
    // Rutas para los roles ADMIN y SUPERADMIN
    routes = [
      { label: "Dashboard", href: "/dashboard", icon: Home },
      { label: "Mesas", href: "/mesas", icon: Table },
      { label: "Categorias", href: "/categorias", icon: Pizza },
      { label: "Ingredientes", href: "/ingredientes", icon: Apple },
      { label: "Empleados", href: "/empleados", icon: Users },
      { label: "Productos", href: "/productos", icon: Utensils },
      { label: "Configuración", href: "/configuracion", icon: Settings },
      { label: "Proveedores", href: "/proveedores", icon: Truck },
      { label: "Cuentas", href: "/cuentas", icon: CreditCardIcon },
      { label: "Cierre_Caja", href: "/cierre-de-caja", icon: Box },
      { label: "Caja", href: "/cajero", icon: Box },
      { label: "Pedidos", href: "/pedidos", icon: Ticket },
      {
        label: "Facturación electrónica",
        action: () => {
          const RUTA_FACTURADOR = "https://facturando.qualitysoftservices.com"; // Facturador

          // ✅ Usa el token directamente del estado
          if (!token) {
            toast.error("No hay token de autenticación disponible.");
            return;
          }

          const nuevaVentana = window.open(
            `${RUTA_FACTURADOR}/redireccion`,
            "_blank"
          );

          if (!nuevaVentana) {
            toast.error("No se pudo abrir la ventana del facturador");
            return;
          }

          const handleMessage = (event: MessageEvent) => {
            if (!event.origin.includes(RUTA_FACTURADOR)) return;
            try {
              if (event.data?.ready) {
                console.log("Facturador listo, enviando token...");
                nuevaVentana.postMessage({ gastroToken: token }, RUTA_FACTURADOR);
                window.removeEventListener("message", handleMessage);
              }
            } catch (err) {
              console.error("Error enviando token al facturador:", err);
              toast.error("Error enviando token");
              window.removeEventListener("message", handleMessage);
              nuevaVentana?.close();
            }
          };
          window.addEventListener("message", handleMessage);
        },
        icon: ReceiptText,
      },
    ];
  }

  return (
    <header
      className="w-full flex items-center justify-between px-4 h-16 shadow-md"
      style={{
        background: "linear-gradient(90deg, #000 0%, #ff7f00 100%)",
        color: "#fff",
      }}
    >
      <div className="flex items-center space-x-6">
        <span className="text-xl font-bold tracking-wide">Gastro POS</span>
        <nav className="flex items-center space-x-4">
          {routes.map((route) => {
            // El resto del código de renderizado de los botones es el mismo
            if ("action" in route) {
              // ...
            }
            if ("href" in route) {
              // ...
            }
            return (
              <Tooltip.Root key={"href" in route ? route.href : route.label} delayDuration={0}>
                <Tooltip.Trigger asChild>
                  {"href" in route ? (
                    <Link href={route.href} className="group relative">
                      <div
                        className={`p-2 rounded hover:bg-white hover:bg-opacity-10 transform transition-transform duration-200 group-hover:scale-110 ${
                          path.startsWith(route.href)
                            ? "bg-white bg-opacity-10 text-orange-500"
                            : "text-white"
                        } group-hover:text-orange-500`}
                      >
                        <route.icon size={20} />
                      </div>
                    </Link>
                  ) : (
                    <button onClick={route.action} className="group relative">
                      <div className="p-2 rounded hover:bg-white hover:bg-opacity-10 transform transition-transform duration-200 group-hover:scale-110 text-white group-hover:text-orange-500">
                        <route.icon size={20} />
                      </div>
                    </button>
                  )}
                </Tooltip.Trigger>
                <Tooltip.Content
                  className="bg-black text-white text-sm px-2 py-1 rounded shadow-lg"
                  sideOffset={5}
                >
                  {route.label}
                  <Tooltip.Arrow className="fill-black" />
                </Tooltip.Content>
              </Tooltip.Root>
            );
          })}
        </nav>
      </div>

      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-2 text-white">
          <User size={16} />
          <span className="text-sm font-medium">{user?.username}</span>
        </div>

        {[
          { title: "Buscar", Icon: Search },
          { title: "Notificaciones", Icon: Bell },
        ].map(({ title, Icon }, idx) => (
          <Tooltip.Root key={idx} delayDuration={0}>
            <Tooltip.Trigger asChild>
              <button className="p-2 rounded hover:bg-white hover:bg-opacity-10 transform transition-transform duration-200 group-hover:scale-110 text-white group-hover:text-orange-500">
                <Icon size={20} />
              </button>
            </Tooltip.Trigger>
            <Tooltip.Content
              className="bg-black text-white text-sm px-2 py-1 rounded shadow-lg"
              sideOffset={5}
            >
              {title}
              <Tooltip.Arrow className="fill-black" />
            </Tooltip.Content>
          </Tooltip.Root>
        ))}

        <div className="relative" ref={profileRef}>
          <Tooltip.Root delayDuration={0}>
            <Tooltip.Trigger asChild>
              <button
                className="p-2 rounded-full hover:bg-white hover:bg-opacity-10 transition-transform transform duration-200 hover:scale-110 text-white hover:text-orange-500"
                onClick={() => setMenuOpen((prev) => !prev)}
              >
                <User size={20} />
              </button>
            </Tooltip.Trigger>
            <Tooltip.Content
              className="bg-black text-white text-sm px-2 py-1 rounded shadow-lg"
              sideOffset={5}
            >
              Perfil
              <Tooltip.Arrow className="fill-black" />
            </Tooltip.Content>
          </Tooltip.Root>

          {menuOpen && (
            <div className="absolute right-0 mt-2 w-40 bg-white text-black rounded shadow-md z-50">
              <button
                onClick={() => {
                  logout();
                  router.push("/");
                }}
                className="flex items-center w-full px-4 py-2 hover:bg-gray-100 text-sm"
              >
                <LogOut size={16} className="mr-2" />
                Cerrar sesión
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}



// "use client";

// import * as Tooltip from "@radix-ui/react-tooltip";
// import Link from "next/link";
// import { usePathname, useRouter } from "next/navigation";
// import {
//   Home,
//   Settings,
//   Users,
//   Search,
//   Bell,
//   User,
//   LogOut,
//   Apple,
//   Table,
//   Pizza,
//   Utensils,
//   Truck,
//   CreditCardIcon,
//   Ticket,
//   ReceiptText,
//   Box,
// } from "lucide-react";
// import { useState, useRef, useEffect } from "react";
// import { useAuthStore } from "@/stores/authStore";
// import toast from "react-hot-toast";
// import { getTokenNoRedirect } from "@/helpers/getTokenSinRedireccion";

// // Tipos para rutas
// type Route =
//   | { label: string; href: string; icon: any; external?: boolean }
//   | { label: string; action: () => void; icon: any; external?: boolean };

// export default function TopBar() {
//   const router = useRouter();
//   const { user } = useAuthStore();
//   const path = usePathname();
//   const [menuOpen, setMenuOpen] = useState(false);
//   const profileRef = useRef<HTMLDivElement>(null);
//   const logout = useAuthStore((state) => state.logout);

//   // Cerrar menú si se hace click fuera
//   useEffect(() => {
//     const handleClickOutside = (e: MouseEvent) => {
//       if (
//         profileRef.current &&
//         !profileRef.current.contains(e.target as Node)
//       ) {
//         setMenuOpen(false);
//       }
//     };
//     document.addEventListener("mousedown", handleClickOutside);
//     return () => document.removeEventListener("mousedown", handleClickOutside);
//   }, []);

//   if (path === "/" || path === "/terminos") return null;

//   const routes: Route[] = [
//     { label: "Dashboard", href: "/dashboard", icon: Home },
//     { label: "Mesas", href: "/mesas", icon: Table },
//     { label: "Categorias", href: "/categorias", icon: Pizza },
//     { label: "Ingredientes", href: "/ingredientes", icon: Apple },
//     { label: "Empleados", href: "/empleados", icon: Users },
//     { label: "Productos", href: "/productos", icon: Utensils },
//     { label: "Configuración", href: "/configuracion", icon: Settings },
//     { label: "Proveedores", href: "/proveedores", icon: Truck },
//     { label: "Cuentas", href: "/cuentas", icon: CreditCardIcon },
//     { label: "Caja", href: "/cierre-de-caja", icon: Box },
//     { label: "Pedidos", href: "/pedidos", icon: Ticket },
//     {
//       label: "Facturación electrónica",
//       action: () => {
//         // const RUTA_FACTURADOR = "http://localhost:3001"; // Facturador
//         const RUTA_FACTURADOR = "https://facturando.qualitysoftservices.com"; // Facturador

//         const token = getTokenNoRedirect();

//         if (!token) {
//           toast.error("No hay token");
//           return;
//         }

//         // Abrir ventana del facturador
//         const nuevaVentana = window.open(
//           `${RUTA_FACTURADOR}/redireccion`,
//           "_blank"
//         );

//         if (!nuevaVentana) {
//           toast.error("No se pudo abrir la ventana del facturador");
//           return;
//         }

//         // Escuchar mensaje de handshake
//         const handleMessage = (event: MessageEvent) => {
//           if (!event.origin.includes(RUTA_FACTURADOR)) return;

//           try {
//             // Facturador listo para recibir el token
//             if (event.data?.ready) {
//               console.log(
//                 "Facturador listo, enviando token del usuario...",
//                 token
//               );
//               nuevaVentana.postMessage({ gastroToken: token }, RUTA_FACTURADOR);

//               // Cerramos listener porque ya no necesitamos recibir nada
//               window.removeEventListener("message", handleMessage);
//             }
//           } catch (err) {
//             console.error("Error enviando token al facturador:", err);
//             toast.error("Error enviando token");
//             window.removeEventListener("message", handleMessage);
//             nuevaVentana?.close();
//           }
//         };

//         window.addEventListener("message", handleMessage);
//       },
//       icon: ReceiptText,
//     },
//   ];

//   return (
//     <header
//       className="w-full flex items-center justify-between px-4 h-16 shadow-md"
//       style={{
//         background: "linear-gradient(90deg, #000 0%, #ff7f00 100%)",
//         color: "#fff",
//       }}
//     >
//       <div className="flex items-center space-x-6">
//         <span className="text-xl font-bold tracking-wide">Gastro POS</span>

//         <nav className="flex items-center space-x-4">
//           {routes.map((route) => {
//             if ("action" in route) {
//               return (
//                 <Tooltip.Root key={route.label} delayDuration={0}>
//                   <Tooltip.Trigger asChild>
//                     <button onClick={route.action} className="group relative">
//                       <div className="p-2 rounded hover:bg-white hover:bg-opacity-10 transform transition-transform duration-200 group-hover:scale-110 text-white group-hover:text-orange-500">
//                         <route.icon size={20} />
//                       </div>
//                     </button>
//                   </Tooltip.Trigger>
//                   <Tooltip.Content
//                     className="bg-black text-white text-sm px-2 py-1 rounded shadow-lg"
//                     sideOffset={5}
//                   >
//                     {route.label}
//                     <Tooltip.Arrow className="fill-black" />
//                   </Tooltip.Content>
//                 </Tooltip.Root>
//               );
//             }

//             if (route.external) {
//               return (
//                 <Tooltip.Root key={route.href} delayDuration={0}>
//                   <Tooltip.Trigger asChild>
//                     <a
//                       href={route.href}
//                       target="_blank"
//                       rel="noopener noreferrer"
//                       className="group relative"
//                     >
//                       <div className="p-2 rounded hover:bg-white hover:bg-opacity-10 transform transition-transform duration-200 group-hover:scale-110 text-white group-hover:text-orange-500">
//                         <route.icon size={20} />
//                       </div>
//                     </a>
//                   </Tooltip.Trigger>
//                   <Tooltip.Content
//                     className="bg-black text-white text-sm px-2 py-1 rounded shadow-lg"
//                     sideOffset={5}
//                   >
//                     {route.label}
//                     <Tooltip.Arrow className="fill-black" />
//                   </Tooltip.Content>
//                 </Tooltip.Root>
//               );
//             }

//             const active = path.startsWith(route.href);
//             return (
//               <Tooltip.Root key={route.href} delayDuration={0}>
//                 <Tooltip.Trigger asChild>
//                   <Link href={route.href} className="group relative">
//                     <div
//                       className={`p-2 rounded hover:bg-white hover:bg-opacity-10 transform transition-transform duration-200 group-hover:scale-110 ${
//                         active
//                           ? "bg-white bg-opacity-10 text-orange-500"
//                           : "text-white"
//                       } group-hover:text-orange-500`}
//                     >
//                       <route.icon size={20} />
//                     </div>
//                   </Link>
//                 </Tooltip.Trigger>
//                 <Tooltip.Content
//                   className="bg-black text-white text-sm px-2 py-1 rounded shadow-lg"
//                   sideOffset={5}
//                 >
//                   {route.label}
//                   <Tooltip.Arrow className="fill-black" />
//                 </Tooltip.Content>
//               </Tooltip.Root>
//             );
//           })}
//         </nav>
//       </div>

//       <div className="flex items-center space-x-4">
//         <div className="flex items-center space-x-2 text-white">
//           <User size={16} />
//           <span className="text-sm font-medium">{user?.username}</span>
//         </div>

//         {[
//           { title: "Buscar", Icon: Search },
//           { title: "Notificaciones", Icon: Bell },
//         ].map(({ title, Icon }, idx) => (
//           <Tooltip.Root key={idx} delayDuration={0}>
//             <Tooltip.Trigger asChild>
//               <button className="p-2 rounded hover:bg-white hover:bg-opacity-10 transform transition-transform duration-200 group-hover:scale-110 text-white group-hover:text-orange-500">
//                 <Icon size={20} />
//               </button>
//             </Tooltip.Trigger>
//             <Tooltip.Content
//               className="bg-black text-white text-sm px-2 py-1 rounded shadow-lg"
//               sideOffset={5}
//             >
//               {title}
//               <Tooltip.Arrow className="fill-black" />
//             </Tooltip.Content>
//           </Tooltip.Root>
//         ))}

//         <div className="relative" ref={profileRef}>
//           <Tooltip.Root delayDuration={0}>
//             <Tooltip.Trigger asChild>
//               <button
//                 className="p-2 rounded-full hover:bg-white hover:bg-opacity-10 transition-transform transform duration-200 hover:scale-110 text-white hover:text-orange-500"
//                 onClick={() => setMenuOpen((prev) => !prev)}
//               >
//                 <User size={20} />
//               </button>
//             </Tooltip.Trigger>
//             <Tooltip.Content
//               className="bg-black text-white text-sm px-2 py-1 rounded shadow-lg"
//               sideOffset={5}
//             >
//               Perfil
//               <Tooltip.Arrow className="fill-black" />
//             </Tooltip.Content>
//           </Tooltip.Root>

//           {menuOpen && (
//             <div className="absolute right-0 mt-2 w-40 bg-white text-black rounded shadow-md z-50">
//               <button
//                 onClick={() => {
//                   logout();
//                   router.push("/");
//                 }}
//                 className="flex items-center w-full px-4 py-2 hover:bg-gray-100 text-sm"
//               >
//                 <LogOut size={16} className="mr-2" />
//                 Cerrar sesión
//               </button>
//             </div>
//           )}
//         </div>
//       </div>
//     </header>
//   );
// }
