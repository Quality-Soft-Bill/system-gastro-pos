"use client";

import React, { useState, useEffect, useMemo } from "react";
import { COLOR_ERROR, FONDO, FONDO_COMPONENTES, ORANGE } from "@/styles/colors";
import BotonRestaurante from "@/components/ui/Boton";
import { useConfirm } from "@/components/feedback/confirmModal";
import { useIngredientesStore } from "@/stores/ingredientesStore";
import { Edit, Table, Trash2 } from "lucide-react";
import Spinner from "@/components/feedback/Spinner";
import { useProveedoresStore } from "@/stores/proveedoresStore";
import { IProveedorForm } from "@/types/models";
import FormProveedores from "@/features/proveedores/FormProveedores";

export default function Proveedores() {
  const confirm = useConfirm();
  const {
    traerProveedores,
    proveedores,
    eliminarProveedor,
    actualizarProveedor,
    crearProveedor,
  } = useProveedoresStore();
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedId, setSelectedId] = useState<string>("");
  const [search, setSearch] = useState<string>("");

  useEffect(() => {
    traerProveedores();
  }, []);

  const proveedoresFiltrados = useMemo(() => {
    if (!proveedores) return [];
    return proveedores.filter((ingr) => {
      return ingr.nombre.toLowerCase().includes(search.toLowerCase());
    });
  }, [proveedores, search]);

  const handleCloseForm = () => {
    setModalVisible(false);
    setSelectedId("");
  };

  const handleDeleteProveedor = async (proveedorID: string) => {
    const confirmado = await confirm({
      title: "¿Eliminar Proveedor?",
      description: "Esta accion no se puede deshacer",
      confirmText: "Eliminar",
      cancelText: "Cancelar",
    });

    if (confirmado) {
      eliminarProveedor(proveedorID);
    }
  };

  const handleGuardarProveedor = async (data: IProveedorForm) => {
    const isEditing = Boolean(data.id);
    if (isEditing) {
      actualizarProveedor(data);
    } else {
      crearProveedor(data);
    }
  };
  return (
    <div
      className="p-6 bg-gray-50 min-h-[calc(100vh-4rem)] font-lato"
      style={{ backgroundColor: FONDO }}
    >
      <div className="flex flex-col md:flex-row items-center justify-between py-4 mb-8">
        <h1 className="text-3xl font-semibold text-gray-900 mb-4 md:mb-0">
          Gestión de Proveedores
        </h1>

        <div className="flex gap-4 w-full sm:w-auto">
          <input
            type="text"
            placeholder="Buscar proveedores..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 border border-gray-300 rounded-full px-4 py-2 text-sm  text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-300"
          />
          <BotonRestaurante
            onClick={(e) => {
              e.stopPropagation();
              setModalVisible(true);
              setSelectedId("");
            }}
            label="Nuevo Proveedor"
          />
        </div>
      </div>

      {proveedores.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 text-gray-500">
          <Table size={60} className="mb-4" />
          <p className="text-xl font-medium">No hay proveedores registrados.</p>
          <p className="text-md mt-2">
            ¡Añade los proveedores de tu restaurante!
          </p>
        </div>
      ) : (
        <div
          className="overflow-x-auto rounded-lg shadow-md border border-gray-100 mb-8"
          style={{ backgroundColor: FONDO_COMPONENTES }}
        >
          <table className="min-w-full divide-y divide-gray-200">
            <thead
              className="bg-gray-50"
              style={{ backgroundColor: FONDO_COMPONENTES }}
            >
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Nombre
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Telefono
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Email
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Contacto
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {proveedoresFiltrados.map((prov) => (
                <tr
                  key={prov.id}
                  className="hover:bg-gray-50 transition-colors duration-150"
                >
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {prov.nombre}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {prov.telefono}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {prov.email}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {prov.contacto}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                    <button
                      onClick={() => {
                        setSelectedId(prov.id);
                        setModalVisible(true);
                      }}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 border"
                      style={{
                        backgroundColor: FONDO,
                        color: ORANGE,
                        borderColor: ORANGE,
                      }}
                      title="Editar Proveedor"
                    >
                      <Edit size={16} className="opacity-90" />
                    </button>

                    <button
                      onClick={() => handleDeleteProveedor(prov.id)}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white"
                      style={{
                        backgroundColor: ORANGE,
                        boxShadow: "0 2px 6px rgba(245, 101, 101, 0.25)",
                      }}
                      title="Eliminar Proveedor"
                    >
                      <Trash2 size={16} className="opacity-90" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <FormProveedores
        isOpen={modalVisible}
        onClose={handleCloseForm}
        onSave={(data) => {
          handleGuardarProveedor(data);
        }}
        proveedor={
          selectedId
            ? proveedores.find((prov) => prov.id === selectedId)
            : undefined
        }
      />
    </div>
  );
}
