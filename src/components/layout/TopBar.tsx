"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Settings,
  Users,
  Menu,
  Layers,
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
  PersonStandingIcon,
  UserRound,
  FilePenLine,
  Box,
} from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { useAuthStore } from "@/stores/authStore";
import { useRouter } from "next/navigation";
import { getTokenFromCookies } from "@/helpers/cookies";
import toast from "react-hot-toast";

export default function TopBar() {
  const router = useRouter();
  const { user } = useAuthStore();

  const path = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const logout = useAuthStore((state) => state.logout);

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

  if (path === "/") return null;

  const routes = [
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
    {
      label: "Facturación electrónica",
      href: `https://quality-bill.netlify.app/redireccion/`,
      icon: ReceiptText,
      external: true,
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
          {routes.map(({ label, href, icon: Icon, external }) => {
            if (external) {
              return (
                <a
                  key={href}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative"
                >
                  <div
                    className={`p-2 rounded hover:bg-white hover:bg-opacity-10 transform transition-transform duration-200 group-hover:scale-110
                  text-white
                  group-hover:text-orange-500`}
                    title={label}
                  >
                    <Icon size={20} />
                  </div>
                  <span className="absolute bottom-0 transform translate-y-full left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 bg-black text-white text-xs rounded py-1 px-2 whitespace-nowrap z-10 transition-opacity">
                    {label}
                  </span>
                </a>
              );
            }

            const active = path.startsWith(href);
            return (
              <Link key={href} href={href} className="group relative">
                <div
                  className={`p-2 rounded hover:bg-white hover:bg-opacity-10 transform transition-transform duration-200 group-hover:scale-110
                  ${
                    active
                      ? "bg-white bg-opacity-10 text-orange-500"
                      : "text-white"
                  }
                  group-hover:text-orange-500`}
                >
                  <Icon size={20} />
                </div>
                <span className="absolute bottom-0 transform translate-y-full left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 bg-black text-white text-xs rounded py-1 px-2 whitespace-nowrap z-10 transition-opacity">
                  {label}
                </span>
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
            <span className="absolute bottom-0 transform translate-y-full left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 bg-black text-white text-xs rounded py-1 px-2 whitespace-nowrap z-10 transition-opacity">
              {title}
            </span>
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
