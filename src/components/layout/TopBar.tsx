"use client";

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
import { getTokenFromCookies } from "@/helpers/cookies";
import toast from "react-hot-toast";
import { getTokenNoRedirect } from "@/helpers/getTokenSinRedireccion";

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

  const routes: Route[] = [
    { label: "Dashboard", href: "/dashboard", icon: Home },
    { label: "Mesas", href: "/mesas", icon: Table },
    { label: "Categorias", href: "/categorias", icon: Pizza },
    { label: "Ingredientes", href: "/ingredientes", icon: Apple },
    { label: "Empleados", href: "/empleados", icon: Users },
    { label: "Productos", href: "/productos", icon: Utensils },
    { label: "Configuración", href: "/configuracion", icon: Settings },
    { label: "Proveedores", href: "/proveedores", icon: Truck },
    { label: "Cuentas", href: "/cuentas", icon: CreditCardIcon },
    { label: "Caja", href: "/cierre-de-caja", icon: Box },
    { label: "Pedidos", href: "/pedidos", icon: Ticket },
    // {
    //   label: "Facturación electrónica",
    //   action: () => {
    //     const RUTA_POS = "https://gastro-pos.netlify.app/"; //RESTAURANTE
    //     // const RUTA_POS = "https://localhost:3001/"; //RESTAURANTE
    //     const RUTA_FACTURADOR = "https://quality-bill.netlify.app/"; //FACTURADOR
    //     // const RUTA_FACTURADOR = "http://localhost:3000/"; //FACTURADOR
    //     const token = getTokenNoRedirect();

    //     if (!token) {
    //       toast.error("No hay token");
    //       return;
    //     }

    //     const nuevaVentana = window.open(
    //       `${RUTA_FACTURADOR}/redireccion`,
    //       "_blank"
    //     );

    //     // Listener para recibir mensaje de la ventana de facturación
    //     const handleMessage = (event: MessageEvent) => {
    //       if (event.origin !== RUTA_POS) return;

    //       if (event.data?.token) {
    //         document.cookie = `token=${event.data.token}; path=/; secure; samesite=strict`;
    //         window.removeEventListener("message", handleMessage);
    //         router.push("/dashboard");
    //         nuevaVentana?.close();
    //       }
    //     };

    //     window.addEventListener("message", handleMessage);

    //     // Mandar token con delay para que la ventana cargue
    //     setTimeout(() => {
    //       nuevaVentana?.postMessage({ gastroToken: token }, RUTA_FACTURADOR);
    //     }, 2000);
    //   },
    //   icon: ReceiptText,
    // },
    {
      label: "Facturación electrónica",
      action: () => {
        const RUTA_POS = "https://gastro-pos.netlify.app/"; // RESTAURANTE
        // const RUTA_POS = "https://localhost:3001/"; // RESTAURANTE
        const RUTA_FACTURADOR = "https://quality-bill.netlify.app"; // FACTURADOR
        // const RUTA_FACTURADOR = "http://localhost:3000/"; // FACTURADOR
        const token = getTokenNoRedirect();

        if (!token) {
          toast.error("No hay token");
          return;
        }

        // Abre directamente en /login
        const nuevaVentana = window.open(`${RUTA_FACTURADOR}/login`, "_blank"); //POR AHORA NOMAS
        // const nuevaVentana = window.open(`${RUTA_FACTURADOR}/redireccion`, "_blank");//POR AHORA NOMAS

        // Listener para recibir mensaje de la ventana de facturación
        const handleMessage = (event: MessageEvent) => {
          if (event.origin !== RUTA_POS) return;

          if (event.data?.token) {
            document.cookie = `token=${event.data.token}; path=/; secure; samesite=strict`;
            window.removeEventListener("message", handleMessage);
            router.push("/dashboard");
            nuevaVentana?.close();
          }
        };

        window.addEventListener("message", handleMessage);

        // Mandar token con delay para que la ventana cargue
        setTimeout(() => {
          nuevaVentana?.postMessage({ gastroToken: token }, RUTA_FACTURADOR);
        }, 2000);
      },
      icon: ReceiptText,
    },
  ];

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
            if ("action" in route) {
              // Botón con action
              return (
                <button
                  key={route.label}
                  onClick={route.action}
                  className="group relative"
                  title={route.label}
                >
                  <div className="p-2 rounded hover:bg-white hover:bg-opacity-10 transform transition-transform duration-200 group-hover:scale-110 text-white group-hover:text-orange-500">
                    <route.icon size={20} />
                  </div>
                </button>
              );
            }

            if (route.external) {
              // Enlace externo
              return (
                <a
                  key={route.href}
                  href={route.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative"
                >
                  <div className="p-2 rounded hover:bg-white hover:bg-opacity-10 transform transition-transform duration-200 group-hover:scale-110 text-white group-hover:text-orange-500">
                    <route.icon size={20} />
                  </div>
                </a>
              );
            }

            // Enlace interno
            const active = path.startsWith(route.href);
            return (
              <Link
                key={route.href}
                href={route.href}
                className="group relative"
              >
                <div
                  className={`p-2 rounded hover:bg-white hover:bg-opacity-10 transform transition-transform duration-200 group-hover:scale-110 ${
                    active
                      ? "bg-white bg-opacity-10 text-orange-500"
                      : "text-white"
                  } group-hover:text-orange-500`}
                >
                  <route.icon size={20} />
                </div>
              </Link>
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
          <div key={idx} className="relative group">
            <button
              className="p-2 rounded hover:bg-white hover:bg-opacity-10 transform transition-transform duration-200 group-hover:scale-110 text-white group-hover:text-orange-500"
              title={title}
            >
              <Icon size={20} />
            </button>
          </div>
        ))}

        <div className="relative" ref={profileRef}>
          <button
            className="p-2 rounded-full hover:bg-white hover:bg-opacity-10 transition-transform transform duration-200 hover:scale-110 text-white hover:text-orange-500"
            onClick={() => setMenuOpen((prev) => !prev)}
            title="Perfil"
          >
            <User size={20} />
          </button>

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
