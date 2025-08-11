"use client";
import React, { useState, useEffect } from "react";
import { FONDO } from "@/styles/colors";
import { useCajaStore } from "@/stores/cierreDeCajaStore";

interface UsuarioCajero {
  id: string;
  nombre: string;
  apellido: string;
}

interface Establecimiento {
  id: string;
  nombre: string;
}

interface CajaData {
  id: string;
  establecimiento: Establecimiento;
  usuarioCajero: UsuarioCajero;
  fecha_hora_apertura: string;
  fecha_hora_cierre: string | null;
  saldo_inicial_caja: string;
  saldo_final_contado: string;
  total_ventas_brutas: string;
  total_descuentos: string;
  total_impuestos: string;
  total_propina: string;
  total_neto_ventas: string;
  total_pagos_efectivo: string;
  total_pagos_tarjeta: string;
  total_pagos_otros: string;
  total_recaudado: string;
  diferencia_caja: string;
  cerrado: boolean;
  observaciones: string | null;
}

export default function CierreDeCaja() {
  const { traerCierresDeCaja, caja } = useCajaStore();
  const [visibleCount, setVisibleCount] = useState(3);
  const [search, setSearch] = useState("");
  const [detallesId, setDetallesId] = useState<string | null>(null);

  useEffect(() => {
    traerCierresDeCaja();
  }, []);

  // Asegurarnos que caja sea array (o vacío)
  const cajaArray: CajaData[] = Array.isArray(caja) ? caja : [];

  const filteredCaja = cajaArray.filter(
    (item) =>
      item.establecimiento.nombre
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      item.usuarioCajero.nombre.toLowerCase().includes(search.toLowerCase()) ||
      item.usuarioCajero.apellido.toLowerCase().includes(search.toLowerCase())
  );

  const visibleCaja = filteredCaja.slice(0, visibleCount);

  // Función para mostrar u ocultar detalles
  const toggleDetalles = (id: string) => {
    setDetallesId(detallesId === id ? null : id);
  };

  return (
    <div
      className="p-6 bg-gray-50 min-h-[calc(100vh-4rem)] font-lato"
      style={{ backgroundColor: FONDO }}
    >
      <div className="flex flex-col md:flex-row items-center justify-between py-4 mb-8">
        <h1 className="text-3xl font-semibold text-gray-900 mb-4 md:mb-0">
          Cierre de caja
        </h1>
        <div className="flex gap-4 w-full sm:w-auto">
          <input
            type="text"
            placeholder="Buscar por establecimiento o cajero..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 border border-gray-300 rounded-full px-4 py-2 text-sm  text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-300"
          />
        </div>
      </div>

      <ul className="space-y-4 text-black">
        {visibleCaja.map((item: CajaData) => (
          <li
            key={item.id}
            className="border border-gray-300 rounded-lg p-4 bg-white shadow-sm"
          >
            <p>
              <strong>Establecimiento:</strong> {item.establecimiento.nombre}
            </p>
            <p>
              <strong>Cajero:</strong> {item.usuarioCajero.nombre}{" "}
              {item.usuarioCajero.apellido}
            </p>
            <p>
              <strong>Fecha apertura:</strong>{" "}
              {new Date(item.fecha_hora_apertura).toLocaleString()}
            </p>
            <p>
              <strong>Saldo inicial:</strong> ${item.saldo_inicial_caja}
            </p>
            <p>
              <strong>Cerrado:</strong> {item.cerrado ? "Sí" : "No"}
            </p>

            <button
              onClick={() => toggleDetalles(item.id)}
              className="mt-2 text-blue-600 hover:underline"
            >
              {detallesId === item.id ? "Ocultar detalles" : "Ver detalles"}
            </button>

            {detallesId === item.id && (
              <div className="mt-4 bg-gray-100 p-3 rounded text-sm space-y-1">
                <p>
                  <strong>Fecha cierre:</strong>{" "}
                  {item.fecha_hora_cierre
                    ? new Date(item.fecha_hora_cierre).toLocaleString()
                    : "No cerrado"}
                </p>
                <p>
                  <strong>Saldo final contado:</strong> $
                  {item.saldo_final_contado}
                </p>
                <p>
                  <strong>Total ventas brutas:</strong> $
                  {item.total_ventas_brutas}
                </p>
                <p>
                  <strong>Total descuentos:</strong> ${item.total_descuentos}
                </p>
                <p>
                  <strong>Total impuestos:</strong> ${item.total_impuestos}
                </p>
                <p>
                  <strong>Total propina:</strong> ${item.total_propina}
                </p>
                <p>
                  <strong>Total neto ventas:</strong> ${item.total_neto_ventas}
                </p>
                <p>
                  <strong>Total pagos efectivo:</strong> $
                  {item.total_pagos_efectivo}
                </p>
                <p>
                  <strong>Total pagos tarjeta:</strong> $
                  {item.total_pagos_tarjeta}
                </p>
                <p>
                  <strong>Total pagos otros:</strong> ${item.total_pagos_otros}
                </p>
                <p>
                  <strong>Total recaudado:</strong> ${item.total_recaudado}
                </p>
                <p>
                  <strong>Diferencia caja:</strong> ${item.diferencia_caja}
                </p>
                <p>
                  <strong>Observaciones:</strong>{" "}
                  {item.observaciones ?? "Ninguna"}
                </p>
              </div>
            )}
          </li>
        ))}
      </ul>

      {visibleCount < filteredCaja.length && (
        <div className="mt-4 text-center">
          <button
            onClick={() => setVisibleCount(visibleCount + 3)}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Ver más
          </button>
        </div>
      )}
    </div>
  );
}
