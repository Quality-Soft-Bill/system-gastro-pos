"use client";

import React, { useState } from 'react';
import { FONDO } from "@/styles/colors";
import ListaFacturas from '@/features/facturasProveedores/ListaFacturas';
import FiltrosFacturas from '@/features/facturasProveedores/FiltrosFacturas';
import BackButton from '@/components/ui/BackButton';
import { IFiltrosFacturas } from '@/stores/facturasProveedoresStore';

const ComprasPage = () => {
    const [filtros, setFiltros] = useState<IFiltrosFacturas>({
        page: 1,
        limit: 10
    });

    const handlePageChange = (newPage: number) => {
        setFiltros({ ...filtros, page: newPage });
    };

    const handleLimitChange = (newLimit: number) => {
        setFiltros({ ...filtros, limit: newLimit, page: 1 });
    };

    return (
        <div
            className="p-6 md:p-8 bg-gray-50 min-h-[calc(100vh-4rem)] font-lato"
            style={{ backgroundColor: FONDO }}
        >
            {/* Botón volver al dashboard */}
            <BackButton route="/dashboard" text="Volver al Dashboard" className="mb-4" />

            {/* Header con título, filtros y botón en la misma fila */}
            <div className="flex flex-col lg:flex-row lg:items-center gap-4 mb-6">
                <h1 className="text-2xl md:text-3xl font-semibold text-gray-900 lg:whitespace-nowrap">
                    Registro de Compras
                </h1>
                
                <div className="flex-1 flex justify-end">
                    <FiltrosFacturas 
                        onFiltrar={setFiltros} 
                        filtrosActuales={filtros}
                    />
                </div>
            </div>

            {/* Componente principal de listado */}
            <ListaFacturas 
                filtros={filtros} 
                onPageChange={handlePageChange}
                onLimitChange={handleLimitChange}
            />
        </div>
    );
};

export default ComprasPage;