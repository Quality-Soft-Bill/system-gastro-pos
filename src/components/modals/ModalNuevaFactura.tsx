"use client";

import React from 'react';
import { X } from 'lucide-react';
import FormularioFactura from '@/features/facturasProveedores/FormularioFactura';
import { ORANGE } from '@/styles/colors';

interface ModalNuevaFacturaProps {
  isOpen: boolean;
  onClose: () => void;
}

const ModalNuevaFactura: React.FC<ModalNuevaFacturaProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 backdrop-blur-md bg-white/30 dark:bg-black/20 flex items-center justify-center z-[201] transition-all p-4"
      onClick={handleBackdropClick}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-gray-200" style={{ backgroundColor: ORANGE }}>
          <h2 className="text-2xl font-bold text-white">Nueva Factura de Proveedor</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-orange-600 transition-colors"
            aria-label="Cerrar modal"
          >
            <X size={24} className="text-white" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6">
          <FormularioFactura onClose={onClose} />
        </div>
      </div>
    </div>
  );
};

export default ModalNuevaFactura;
