// src/components/auth/AuthInitializer.tsx
"use client"; // ¡IMPORTANTE! Esto lo convierte en un Client Component

import { useEffect } from "react";
import { useAuthStore } from "@/stores/authStore";
import { FONDO, ORANGE } from "@/styles/colors";
import { Loader2 } from "lucide-react"; // Para el spinner de carga

interface AuthInitializerProps {
  children: React.ReactNode;
}

export default function AuthInitializer({ children }: AuthInitializerProps) {
  const initializeAuth = useAuthStore((state) => state.initializeAuth);
  const isAuthReady = useAuthStore((state) => state.isAuthReady);
  const loading = useAuthStore((state) => state.loading); // Para el spinner de login si se da el caso

  useEffect(() => {
    // Llama a la acción initializeAuth de tu store al montar este componente
    initializeAuth();
  }, [initializeAuth]);

  // Si la autenticación no está lista, muestra un spinner de carga
  if (!isAuthReady || loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen" style={{ backgroundColor: FONDO }}>
        <Loader2 size={50} className="animate-spin" style={{ color: ORANGE }} />
        <p className="mt-4 text-lg text-gray-700">Cargando autenticación...</p>
      </div>
    );
  }

  // Una vez que la autenticación está lista, renderiza los hijos
  return <>{children}</>;
}