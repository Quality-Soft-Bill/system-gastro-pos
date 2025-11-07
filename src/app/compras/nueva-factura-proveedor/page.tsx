"use client";

import React from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import FormularioFactura from '@/features/facturasProveedores/FormularioFactura';
import { FONDO, ORANGE } from '@/styles/colors';

const NuevaFacturaProveedorPage = () => {
  const router = useRouter();

  const handleVolver = () => {
    router.push('/compras');
  };

  return (
    <div
      className="min-h-screen p-6 md:p-8"
      style={{ backgroundColor: FONDO }}
    >
      {/* Header con botón volver */}
      <div className="mb-6">
        <button
          onClick={handleVolver}
          className="flex items-center gap-2 text-gray-700 hover:text-gray-900 transition-colors mb-4 group"
        >
          <ArrowLeft 
            size={20} 
            className="group-hover:-translate-x-1 transition-transform" 
          />
          <span className="font-medium">Volver a Compras</span>
        </button>

        <div 
          className="rounded-lg px-6 py-4 shadow-sm"
          style={{ backgroundColor: ORANGE }}
        >
          <h1 className="text-2xl md:text-3xl font-bold text-white">
            Nueva Factura de Proveedor
          </h1>
        </div>
      </div>

      {/* Contenedor del formulario con fondo blanco */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <FormularioFactura />
      </div>
    </div>
  );
};

export default NuevaFacturaProveedorPage;
