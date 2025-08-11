"use client";

import React, { useState, useEffect, useMemo } from "react";
import { COLOR_ERROR, FONDO, FONDO_COMPONENTES, ORANGE } from "@/styles/colors";
import BotonRestaurante from "@/components/ui/Boton";
import FormIngredientes, {
  IIngredientesFormData,
} from "@/features/ingredientes/FormIngredientes";
import { useConfirm } from "@/components/feedback/confirmModal";
import { useIngredientesStore } from "@/stores/ingredientesStore";
import { Edit, Table, Trash2 } from "lucide-react";
import Spinner from "@/components/feedback/Spinner";
import FormCuentas, { IFormCuentas } from "@/features/cuentas/FormCuentas";
import { useCuentasStore } from "@/stores/cuentaStore";

export default function Cuentas() {
  const confirm = useConfirm();
  const {
    traerCuentas,
    cuentas,
    eliminarCuenta,
    loading,
    actualizarCuenta,
    crearCuenta,
  } = useCuentasStore();
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedId, setSelectedId] = useState<string>("");
  const [search, setSearch] = useState<string>("");

  useEffect(() => {
    traerCuentas();
  }, []);

  const itemsFiltrados = useMemo(() => {
    if (!cuentas) return [];
    return cuentas.filter((cuenta) => {
      return (
        String(cuenta.numero_cuenta).includes(search.toLowerCase()) ||
        String(cuenta.codigo_puc).includes(search.toLowerCase()) ||
        String(cuenta.nombre_banco).includes(search.toLowerCase())
      );
    });
  }, [cuentas, search]);

  const handleCloseForm = () => {
    setModalVisible(false);
    setSelectedId("");
  };

  const handleDelete = async (cuentaID: string) => {
    const confirmado = await confirm({
      title: "¿Eliminar Cuenta?",
      description: "Esta accion no se puede deshacer",
      confirmText: "Eliminar",
      cancelText: "Cancelar",
    });

    if (confirmado) {
      eliminarCuenta(cuentaID);
    }
  };

  const handleSave = async (data: IFormCuentas) => {
    const isEditing = Boolean(data.id);
    if (isEditing) {
      actualizarCuenta(data);
    } else {
      crearCuenta(data);
    }
  };
  return (
    <div
      className="p-6 bg-gray-50 min-h-[calc(100vh-4rem)] font-lato"
      style={{ backgroundColor: FONDO }}
    >
      <div className="flex flex-col md:flex-row items-center justify-between py-4 mb-8">
        <h1 className="text-3xl font-semibold text-gray-900 mb-4 md:mb-0">
          Gestión de Cuentas
        </h1>

        <div className="flex gap-4 w-full sm:w-auto">
          <input
            type="text"
            placeholder="Buscar cuentas..."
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
            label="Nueva Cuenta"
          />
        </div>
      </div>

      {cuentas?.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 text-gray-500">
          <Table size={60} className="mb-4" />
          <p className="text-xl font-medium">No hay cuentas registrados.</p>
          <p className="text-md mt-2">¡Añade las cuentas de tu restaurante!</p>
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
                  Banco
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Numero de Cuenta
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Tipo de Cuenta
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Clave
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {itemsFiltrados.map((item) => (
                <tr
                  key={item.id}
                  className="hover:bg-gray-50 transition-colors duration-150"
                >
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {item.nombre_banco}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {item.numero_cuenta}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {item.tipo_cuenta}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {item.codigo_puc}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                    <button
                      onClick={() => {
                        setSelectedId(item.id || "0");
                        setModalVisible(true);
                      }}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 border"
                      style={{
                        backgroundColor: FONDO,
                        color: ORANGE,
                        borderColor: ORANGE,
                      }}
                      title="Editar cuenta"
                    >
                      <Edit size={16} className="opacity-90" />
                    </button>

                    <button
                      onClick={() => handleDelete(item.id || "0")}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white"
                      style={{
                        backgroundColor: ORANGE,
                        boxShadow: "0 2px 6px rgba(245, 101, 101, 0.25)",
                      }}
                      title="Eliminar cuenta"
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
      <FormCuentas
        isOpen={modalVisible}
        onClose={handleCloseForm}
        onSave={(data: any) => {
          handleSave(data);
        }}
        cuenta={
          selectedId
            ? cuentas.find((item) => item.id === selectedId)
            : undefined
        }
      />
      {loading && <Spinner />}
    </div>
  );
}
