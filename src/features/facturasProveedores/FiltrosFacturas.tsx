"use client";

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { IFiltrosFacturas } from '@/stores/facturasProveedoresStore';
import { useProveedoresStore } from '@/stores/proveedoresStore';
import SelectConSearch from '@/components/ui/SelectConSearch';
import DatePickerInput from '@/components/ui/DatePickerInput';
import BotonRestaurante from '@/components/ui/Boton';
import { ORANGE } from '@/styles/colors';

interface IFiltrosFacturasProps {
  onFiltrar: (filtros: IFiltrosFacturas) => void;
  filtrosActuales: IFiltrosFacturas;
  showNuevaFacturaButton?: boolean; // Ahora es opcional
}

const FiltrosFacturas: React.FC<IFiltrosFacturasProps> = ({ 
  onFiltrar, 
  filtrosActuales, 
  showNuevaFacturaButton = true 
}) => {
  const router = useRouter();
  const { proveedores, traerProveedores } = useProveedoresStore();
  const debounceTimer = useRef<NodeJS.Timeout | null>(null);
  
  // Estados de los filtros
  const [numeroFactura, setNumeroFactura] = useState(filtrosActuales.numero_factura || '');
  const [fechaInicio, setFechaInicio] = useState(filtrosActuales.fecha_inicio || '');
  const [fechaFin, setFechaFin] = useState(filtrosActuales.fecha_fin || '');
  const [proveedorId, setProveedorId] = useState(filtrosActuales.proveedor_id || '');

  useEffect(() => {
    const loadProveedores = async () => {
      await traerProveedores();
    };
    loadProveedores();
  }, []);

  // Función centralizada para aplicar filtros
  const aplicarFiltros = useCallback((filtros: IFiltrosFacturas) => {
    onFiltrar({
      ...filtros,
      page: 1,
      limit: filtrosActuales.limit || 10,
    });
  }, [onFiltrar, filtrosActuales.limit]);

  // AC 4: Filtro por Número de Factura (con debounce para búsqueda parcial)
  const handleNumeroFacturaChange = (value: string) => {
    setNumeroFactura(value);
    
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    debounceTimer.current = setTimeout(() => {
      aplicarFiltros({
        numero_factura: value || undefined,
        fecha_inicio: fechaInicio || undefined,
        fecha_fin: fechaFin || undefined,
        proveedor_id: proveedorId || undefined,
      });
    }, 500);
  };

  // AC 3: Filtro por Fecha Desde
  const handleFechaInicioChange = (value: string) => {
    setFechaInicio(value);
    aplicarFiltros({
      numero_factura: numeroFactura || undefined,
      fecha_inicio: value || undefined,
      fecha_fin: fechaFin || undefined,
      proveedor_id: proveedorId || undefined,
    });
  };

  // AC 3: Filtro por Fecha Hasta
  const handleFechaFinChange = (value: string) => {
    setFechaFin(value);
    aplicarFiltros({
      numero_factura: numeroFactura || undefined,
      fecha_inicio: fechaInicio || undefined,
      fecha_fin: value || undefined,
      proveedor_id: proveedorId || undefined,
    });
  };

  // AC 5: Filtro Combinado - Proveedor
  const handleProveedorChange = (value: string) => {
    setProveedorId(value);
    aplicarFiltros({
      numero_factura: numeroFactura || undefined,
      fecha_inicio: fechaInicio || undefined,
      fecha_fin: fechaFin || undefined,
      proveedor_id: value || undefined,
    });
  };

  // Limpiar todos los filtros
  const handleLimpiar = () => {
    setNumeroFactura('');
    setFechaInicio('');
    setFechaFin('');
    setProveedorId('');
    
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }
    
    aplicarFiltros({});
  };

  // Limpiar timeout al desmontar el componente
  useEffect(() => {
    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
    };
  }, []);

  const hayFiltrosActivos = numeroFactura || fechaInicio || fechaFin || proveedorId;

  const opcionesProveedores = [
    { id: '', nombre: 'Todos los proveedores' },
    ...proveedores.map(p => ({
      id: p.id,
      nombre: `${p.nombre}${p.documento ? ` - ${p.documento}` : ''}`
    }))
  ];

  return (
    <div className="flex flex-col sm:flex-row flex-wrap gap-3 sm:justify-end">
      
      {/* AC 4: Filtro por Número de Factura */}
      <input
        type="text"
        placeholder="Buscar por número de factura..."
        value={numeroFactura}
        onChange={(e) => handleNumeroFacturaChange(e.target.value)}
        className="w-full sm:w-auto sm:min-w-[220px] sm:max-w-[280px] rounded-full px-4 py-2 text-sm text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-300"
        style={{ border: `1px solid ${ORANGE}` }}
      />

        {/* AC 5: Filtro Combinado - Selector de Proveedor */}
        <div className="w-full sm:w-auto sm:min-w-[200px] sm:max-w-[250px]">
          <SelectConSearch
            options={opcionesProveedores}
            value={proveedorId}
            onChange={handleProveedorChange}
            placeholder="Seleccionar proveedor..."
          />
        </div>

        {/* AC 3: Filtro por Fecha Desde */}
        <div className="w-full sm:w-auto sm:min-w-[160px] sm:max-w-[180px]">
          <DatePickerInput
            value={fechaInicio}
            onChange={handleFechaInicioChange}
          />
        </div>

        {/* AC 3: Filtro por Fecha Hasta */}
        <div className="w-full sm:w-auto sm:min-w-[160px] sm:max-w-[180px]">
          <DatePickerInput
            value={fechaFin}
            onChange={handleFechaFinChange}
          />
        </div>

        {/* Botón limpiar filtros */}
        {hayFiltrosActivos && (
          <BotonRestaurante
            onClick={handleLimpiar}
          label="Limpiar filtros"
          variacion="claro"
          className="w-full sm:w-auto whitespace-nowrap"
        />
      )}

      {/* Botón Nueva Factura */}
      {showNuevaFacturaButton && (
        <BotonRestaurante
          onClick={() => router.push('/compras/nueva-factura-proveedor')}
          label="+ Nueva Factura"
          className="w-full sm:w-auto whitespace-nowrap"
        />
      )}
    </div>
  );
};

export default FiltrosFacturas;
