"use client";

import React from 'react';
import FormularioFactura from '@/features/facturasProveedores/FormularioFactura';
import BackButton from '@/components/ui/BackButton';
import { FONDO, ORANGE } from '@/styles/colors';

const NuevaFacturaProveedorPage = () => {
  return (
    <div
      className="min-h-screen p-6 md:p-8"
      style={{ backgroundColor: FONDO }}
    >
      {/* Header */}
      <div className="mb-6">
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
        {/* Botón volver sobre el formulario */}
        <BackButton route="/compras" text="Volver a Compras" className="mb-6" />
        
        <FormularioFactura />
      </div>
    </div>
  );
};

export default NuevaFacturaProveedorPage;
