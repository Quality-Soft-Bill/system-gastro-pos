"use client";

import * as Tooltip from "@radix-ui/react-tooltip";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Settings, Search, Bell, User, LogOut, Pencil } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { useAuthStore } from "@/stores/authStore";
import { useEstablecimientosStore } from "@/stores/establecimientosStore";
import UpdateEstablecimientoImage from "../modals/UpdateEstablecimientoImage";

export default function TopBar() {
  const router = useRouter();
  const { user } = useAuthStore();
  const path = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUpdateImageOpen, setIsUpdateImageOpen] = useState(false);

  const profileRef = useRef<HTMLDivElement>(null);
  const logout = useAuthStore((state) => state.logout);
  const [isVisible, setIsVisible] = useState(true);
  const { traerEstablecimientoPorId, establecimientoActual } =
    useEstablecimientosStore();

  useEffect(() => {
    const handleResize = () => {
      setIsVisible(window.innerWidth >= 1100);
    };

    handleResize(); // verificar en el primer render
    window.addEventListener("resize", handleResize);

    return () => window.removeEventListener("resize", handleResize);
  }, []);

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

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [path]);

  useEffect(() => {
    if (user) {
      traerEstablecimientoPorId(user.establecimiento_id);
    }
  }, [user]);

  if (path === "/" || path === "/terminos" || path === "/terminosWeb")
    return null;

  return (
    <header
      className="w-full flex items-center justify-between px-4 h-16 shadow-md relative"
      style={{
        background: "linear-gradient(90deg, #000 0%, #ff7f00 100%)",
        color: "#fff",
      }}
    >
      {/* Contenedor izquierdo: limitado a ml-16 y con truncado */}
      <h1 className="ml-16 md:ml-20 flex-1 min-w-0 text-base md:text-2xl leading-6 md:leading-8 font-bold font-montserrat text-white hidden md:flex flex-row items-center">
        {/* Bloque izquierdo: Quality Soft + Eslogan */}
        <div className="flex flex-col leading-tight truncate">
          <span className="truncate">Quality Soft Service</span>
          <span className="text-[10px] font-normal mt-0.5 truncate">
            Construya con liquidez. Facture con Quality
          </span>
        </div>

        {/* Separador */}
        <span className="mx-4 text-xl flex-shrink-0">|</span>

        {/* Nombre del usuario */}
        <span className="text-base font-montserrat font-normal text-white truncate">
          {user?.nombre_establecimiento}
        </span>
      </h1>

      {/* Contenedor derecho: SIEMPRE pegado al borde derecho */}
      <div className="flex items-center space-x-4 flex-shrink-0">
        {/* Información de usuario solo visible en md+ */}
        <span className="hidden md:flex text-sm font-medium items-center gap-2 truncate max-w-xs">
          <span className="truncate">{user?.username}</span>
          <span>|</span>
          <span className="truncate">{user?.rol}</span>
        </span>

        {/* Iconos */}
        {[
          { title: "Buscar", Icon: Search },
          { title: "Notificaciones", Icon: Bell },
        ].map(({ title, Icon }, idx) => (
          <Tooltip.Root key={idx} delayDuration={0}>
            <Tooltip.Trigger asChild>
              <button className="p-2 rounded hover:bg-white hover:bg-opacity-10 transform transition-transform duration-200 hover:scale-110 text-white hover:text-orange-500">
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

        {/* Foto de perfil y dropdown */}
        <div className="relative w-10 h-10" ref={profileRef}>
          <button
            onClick={() => setMenuOpen((prev) => !prev)}
            className="w-10 h-10 flex items-center justify-center rounded-full bg-white/20 text-white border-2 border-orange-400 hover:scale-105 hover:border-white transition"
          >
            {establecimientoActual?.logo_url ? (
              <img
                src={establecimientoActual.logo_url}
                alt="Logo Establecimiento"
                className="w-10 h-10 rounded-full object-cover"
              />
            ) : (
              <User size={18} />
            )}
          </button>
          {/* Botón editar logo */}
          {user?.rol === "ADMIN" && (
            <button
              onClick={() => setIsUpdateImageOpen(true)}
              className="absolute -top-2 -right-2 bg-orange-500 text-white p-1 rounded-full shadow hover:bg-orange-600 transition"
            >
              <Pencil size={14} />
            </button>
          )}

          {/* Dropdown con info del usuario */}
          {menuOpen && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg overflow-hidden z-50 animate-fadeIn">
              <div className="px-4 py-3 border-b border-gray-100">
                <p className="text-sm font-semibold text-gray-800">
                  {user?.username}
                </p>
                <p className="text-xs text-gray-500">{user?.rol}</p>
                <p className="text-xs text-gray-500 truncate">
                  {user?.nombre_establecimiento}
                </p>
              </div>
              {user?.rol === "ADMIN" && (
                <Link
                  href="/configuracion"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition"
                >
                  <Settings size={16} />
                  Configuración
                </Link>
              )}
              <button
                onClick={async () => {
                  router.push("/");
                  logout();
                  setMenuOpen(false);
                }}
                className="flex items-center gap-2 w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100 transition"
              >
                <LogOut size={16} />
                Cerrar sesión
              </button>
            </div>
          )}
        </div>
      </div>

      <UpdateEstablecimientoImage
        isOpen={isUpdateImageOpen}
        onClose={() => setIsUpdateImageOpen(false)}
      />
    </header>
  );
}
