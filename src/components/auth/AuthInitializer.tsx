// src/components/auth/AuthInitializer.tsx
"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/stores/authStore";
import { FONDO, ORANGE } from "@/styles/colors";
import { Loader2 } from "lucide-react"; 
import { usePathname, useRouter } from "next/navigation";

interface AuthInitializerProps {
  children: React.ReactNode;
}

const protectedRoutes = [ 
  "/dashboard",
  "/cajero",
  "/categorias",
  "/cierre-de-caja",
  "/configuracion",
  "/cuentas",
  "/empleados",
  "/ingredientes",
  "/mesas",
  "/pedidos",
  "/productos",
  "/proveedores",
];

export default function AuthInitializer({ children }: AuthInitializerProps) {
  const { isAuthenticated, loading } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (isClient) {
      const isProtectedRoute = protectedRoutes.some((route) =>
        pathname.startsWith(route)
      );

      if (isProtectedRoute && !isAuthenticated && !loading) {
        router.push("/");
      }
    }
  }, [isAuthenticated, loading, pathname, router, isClient]);

  if (loading || !isClient) {
    return (
      <div
        className="flex flex-col items-center justify-center min-h-screen"
        style={{ backgroundColor: FONDO }}
      >
        <Loader2 size={50} className="animate-spin" style={{ color: ORANGE }} />
        <p className="mt-4 text-lg text-gray-700">Cargando...</p>
      </div>
    );
  }

  return <>{children}</>;
}


// // src/components/auth/AuthInitializer.tsx
// "use client";

// import { useEffect, useState } from "react";
// import { useAuthStore } from "@/stores/authStore";
// import { FONDO, ORANGE } from "@/styles/colors";
// import { Loader2 } from "lucide-react"; 
// import { usePathname, useRouter } from "next/navigation";

// interface AuthInitializerProps {
//   children: React.ReactNode;
// }

// const protectedRoutes = [ 
//   "/dashboard",
//   "/cajero",
//   "/categorias",
//   "/cierre-de-caja",
//   "/configuracion",
//   "/cuentas",
//   "/empleados",
//   "/ingredientes",
//   "/mesas",
//   "/pedidos",
//   "/productos",
//   "/proveedores",
// ];

// export default function AuthInitializer({ children }: AuthInitializerProps) {
//   // ✅ Ya no necesitas isAuthReady del store
//   const { isAuthenticated, loading } = useAuthStore();
//   const router = useRouter();
//   const pathname = usePathname();
//   // ✅ Estado local para controlar si estamos en el cliente
//   const [isClient, setIsClient] = useState(false);

//   useEffect(() => {
//     // Al montarse el componente en el cliente, actualizamos el estado
//     setIsClient(true);
//   }, []);

//   useEffect(() => {
//     // La lógica de redirección solo se ejecuta en el cliente y cuando el store está listo.
//     if (isClient) {
//       const isProtectedRoute = protectedRoutes.some((route) =>
//         pathname.startsWith(route)
//       );

//       if (isProtectedRoute && !isAuthenticated) {
//         router.push("/");
//       }
//     }
//   }, [isAuthenticated, pathname, router, isClient]);

//   // ✅ Mostramos un spinner si no estamos en el cliente para evitar el error de hidratación.
//   if (!isClient) {
//     return (
//       <div
//         className="flex flex-col items-center justify-center min-h-screen"
//         style={{ backgroundColor: FONDO }}
//       >
//         <Loader2 size={50} className="animate-spin" style={{ color: ORANGE }} />
//         <p className="mt-4 text-lg text-gray-700">Cargando...</p>
//       </div>
//     );
//   }
//   // ✅ Una vez que estamos en el cliente, renderizamos los hijos
//   return <>{children}</>;
// }



















// // src/components/auth/AuthInitializer.tsx
// "use client";

// import { useEffect, useState } from "react";
// import { useAuthStore } from "@/stores/authStore";
// import { FONDO, ORANGE } from "@/styles/colors";
// import { Loader2 } from "lucide-react"; 
// import { usePathname, useRouter } from "next/navigation";

// interface AuthInitializerProps {
//   children: React.ReactNode;
// }

// const protectedRoutes = [ 
//   "/dashboard",
//   "/cajero",
//   "/categorias",
//   "/cierre-de-caja",
//   "/configuracion",
//   "/cuentas",
//   "/empleados",
//   "/ingredientes",
//   "/mesas",
//   "/pedidos",
//   "/productos",
//   "/proveedores",
// ];

// export default function AuthInitializer({ children }: AuthInitializerProps) {
//   // ✅ Ya no necesitas isAuthReady ni initializeAuth
//   const { isAuthenticated, loading } = useAuthStore();
//   const router = useRouter();
//   const pathname = usePathname();
//   const [isClient, setIsClient] = useState(false);

//   useEffect(() => {
//     setIsClient(true);
//   }, []);

//   useEffect(() => {
//     if (isClient) {
//       const isProtectedRoute = protectedRoutes.some((route) =>
//         pathname.startsWith(route)
//       );

//       if (isProtectedRoute && !isAuthenticated) {
//         router.push("/");
//       }
//     }
//   }, [isAuthenticated, pathname, router, isClient]);

//   // ✅ Usa el estado 'loading' del store o una variable local para controlar el spinner
//   if (!isClient) {
//     return (
//       <div
//         className="flex flex-col items-center justify-center min-h-screen"
//         style={{ backgroundColor: FONDO }}
//       >
//         <Loader2 size={50} className="animate-spin" style={{ color: ORANGE }} />
//         <p className="mt-4 text-lg text-gray-700">Cargando...</p>
//       </div>
//     );
//   }

//   return <>{children}</>;
// }


















// // src/components/auth/AuthInitializer.tsx
// "use client";

// import { useEffect } from "react";
// import { useAuthStore } from "@/stores/authStore";
// import { FONDO, ORANGE } from "@/styles/colors";
// import { Loader2 } from "lucide-react"; 
// import { usePathname, useRouter } from "next/navigation";

// interface AuthInitializerProps {
//   children: React.ReactNode;
// }

// // ✅ Lista de rutas que requieren autenticación
// const protectedRoutes = [
//   "/dashboard",
//   "/cajero",
//   "/categorias",
//   "/cierre-de-caja",
//   "/configuracion",
//   "/cuentas",
//   "/empleados",
//   "/ingredientes",
//   "/mesas",
//   "/pedidos",
//   "/productos",
//   "/proveedores",
// ];

// export default function AuthInitializer({ children }: AuthInitializerProps) {
//   const { isAuthenticated, isAuthReady, initializeAuth } = useAuthStore();
//   const router = useRouter();
//   const pathname = usePathname();

//   // Efecto para inicializar el estado de autenticación
//   useEffect(() => {
//     // ✅ Llama a initializeAuth solo una vez al montar el componente en el cliente
//     initializeAuth();
//   }, [initializeAuth]);

//   // Efecto para manejar las redirecciones
//   useEffect(() => {
//     // ✅ Solo se ejecuta la lógica si el store ya está listo
//     if (isAuthReady) {
//       const isProtectedRoute = protectedRoutes.some((route) =>
//         pathname.startsWith(route)
//       );

//       // Si la ruta es protegida y el usuario no está autenticado, redirige
//       if (isProtectedRoute && !isAuthenticated) {
//         router.push("/");
//       }
//     }
//   }, [isAuthenticated, isAuthReady, pathname, router]);

//   // Muestra el spinner si el estado de autenticación no está listo
//   if (!isAuthReady) {
//     return (
//       <div
//         className="flex flex-col items-center justify-center min-h-screen"
//         style={{ backgroundColor: FONDO }}
//       >
//         <Loader2 size={50} className="animate-spin" style={{ color: ORANGE }} />
//         <p className="mt-4 text-lg text-gray-700">Cargando autenticación...</p>
//       </div>
//     );
//   }

//   // Si la autenticación está lista, renderiza el contenido
//   return <>{children}</>;
// }





























// "use client";

// import { useEffect, useState } from "react";
// import { useAuthStore } from "@/stores/authStore";
// import { FONDO, ORANGE } from "@/styles/colors";
// import { Loader2 } from "lucide-react";
// import { usePathname, useRouter } from "next/navigation"; // ✅ Importar para proteger rutas

// interface AuthInitializerProps {
//   children: React.ReactNode;
// }

// const protectedRoutes = [ // ✅ Lista de rutas a proteger
//   "/dashboard",
//   "/cajero",
//   "/categorias",
//   "/cierre-de-caja",
//   "/configuracion",
//   "/cuentas",
//   "/empleados",
//   "/ingredientes",
//   "/mesas",
//   "/pedidos",
//   "/productos",
//   "/proveedores",
// ];

// export default function AuthInitializer({ children }: AuthInitializerProps) {
//   const { isAuthenticated, isAuthReady } = useAuthStore(); // ✅ isAuthenticated y isAuthReady del store
//   const router = useRouter(); // ✅ Para redireccionar
//   const pathname = usePathname(); // ✅ Para obtener la ruta actual
//   const [isClient, setIsClient] = useState(false);

//   useEffect(() => {
//     // Se ejecuta una vez, cuando el componente se monta en el cliente
//     setIsClient(true);
//   }, []);

//   useEffect(() => {
//     // ✅ Lógica de redirección aquí
//     // Esta lógica se ejecutará solo en el cliente
//     if (isClient && isAuthReady) {
//       const isProtectedRoute = protectedRoutes.some((route) =>
//         pathname.startsWith(route)
//       );

//       // Si la ruta es protegida y el usuario no está autenticado, redirige
//       if (isProtectedRoute && !isAuthenticated) {
//         router.push("/");
//       }
//     }
//   }, [isAuthenticated, isAuthReady, pathname, router, isClient]);

//   // Si no estamos en el cliente o la autenticación no está lista,
//   // renderiza un spinner para evitar la falta de coincidencia de HTML
//   if (!isClient || !isAuthReady) {
//     return (
//       <div
//         className="flex flex-col items-center justify-center min-h-screen"
//         style={{ backgroundColor: FONDO }}
//       >
//         <Loader2 size={50} className="animate-spin" style={{ color: ORANGE }} />
//         <p className="mt-4 text-lg text-gray-700">Cargando...</p>
//       </div>
//     );
//   }

//   // Una vez que el estado está hidratado y el cliente está listo,
//   // renderiza los hijos
//   return <>{children}</>;
// }


















// // src/components/auth/AuthInitializer.tsx
// "use client";
// import { useEffect, useState } from "react";
// import { useAuthStore } from "@/stores/authStore";
// import { FONDO, ORANGE } from "@/styles/colors";
// import { Loader2 } from "lucide-react"; 
// interface AuthInitializerProps {
//   children: React.ReactNode;
// }
// export default function AuthInitializer({ children }: AuthInitializerProps) {
//   const { isAuthenticated, token } = useAuthStore();
//   const [isClient, setIsClient] = useState(false);
//   useEffect(() => {
//     setIsClient(true);
//   }, []);
//   if (typeof window !== "undefined" && !useAuthStore.getState().isAuthReady) {
//     return (
//       <div className="flex flex-col items-center justify-center min-h-screen" style={{ backgroundColor: FONDO }}>
//         <Loader2 size={50} className="animate-spin" style={{ color: ORANGE }} />
//         <p className="mt-4 text-lg text-gray-700">Cargando...</p>
//       </div>
//     );
//   }
//   return <>{children}</>;
// }










// "use client"; 
// import { useEffect } from "react";
// import { useAuthStore } from "@/stores/authStore";
// import { FONDO, ORANGE } from "@/styles/colors";
// import { Loader2 } from "lucide-react"; 
// interface AuthInitializerProps {
//   children: React.ReactNode;
// }
// export default function AuthInitializer({ children }: AuthInitializerProps) {
//   const initializeAuth = useAuthStore((state) => state.initializeAuth);
//   const isAuthReady = useAuthStore((state) => state.isAuthReady);
//   const loading = useAuthStore((state) => state.loading); 
//   useEffect(() => {
//     initializeAuth();
//   }, [initializeAuth]);
//   if (!isAuthReady || loading) {
//     return (
//       <div className="flex flex-col items-center justify-center min-h-screen" style={{ backgroundColor: FONDO }}>
//         <Loader2 size={50} className="animate-spin" style={{ color: ORANGE }} />
//         <p className="mt-4 text-lg text-gray-700">Cargando autenticación...</p>
//       </div>
//     );
//   }
//   return <>{children}</>;
// }