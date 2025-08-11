"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  PlusCircle,
  Edit,
  Trash2,
  Table,
  Loader2,
  CheckCircle,
  XCircle,
  Wrench,
} from "lucide-react";
import { toast } from "react-hot-toast";
import { useAuthStore } from "@/stores/authStore";
import { useMesasStore } from "@/stores/mesasStore";
import { CreateMesaDto, UpdateMesaDto } from "@/stores/mesasStore";
import { Mesa, EstadoMesa } from "@/types/models";
import {
  FONDO,
  FONDO_COMPONENTES,
  ORANGE,
  COLOR_INPUT_BG,
} from "@/styles/colors";
import BotonRestaurante from "@/components/ui/Boton";
import InputField from "@/components/ui/InputField";
import { useConfirm } from "@/components/feedback/confirmModal";
const ESTADOS_MESA: EstadoMesa[] = [EstadoMesa.LIBRE, EstadoMesa.OCUPADA];

export default function AdminMesaManagementPage() {
  const confirm = useConfirm();

  const router = useRouter();
  const { user, isAuthReady } = useAuthStore();
  const establecimientoId = user?.establecimiento_id;
  const {
    mesas,
    loading: mesasLoading,
    error,
    fetchMesas,
    createMesa,
    updateMesa,
    deleteMesa,
  } = useMesasStore();
  const [modalVisible, setModalVisible] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentMesa, setCurrentMesa] = useState<Mesa | null>(null);
  const [numero, setNumero] = useState("");
  const [capacidad, setCapacidad] = useState("");
  const [estado, setEstado] = useState<EstadoMesa>(EstadoMesa.LIBRE);
  const [ubicacionDescripcion, setUbicacionDescripcion] = useState("");

  useEffect(() => {
    fetchMesas();
  }, []);

  useEffect(() => {
    document.body.style.overflow = modalVisible ? "hidden" : "auto";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [modalVisible]);
  const resetForm = () => {
    setNumero("");
    setCapacidad("");
    setEstado(EstadoMesa.LIBRE);
    setUbicacionDescripcion("");
    setIsEditing(false);
    setCurrentMesa(null);
  };
  const handleOpenModal = (mesa?: Mesa) => {
    if (mesa) {
      setIsEditing(true);
      setCurrentMesa(mesa);
      setNumero(mesa.numero);
      setCapacidad(mesa.capacidad.toString());
      setEstado(mesa.estado);
      setUbicacionDescripcion(mesa.ubicacion_descripcion || "");
    } else {
      resetForm();
    }
    setModalVisible(true);
  };
  const handleSaveMesa = async () => {
    if (!numero || !capacidad) {
      toast.error("Por favor, completa el número y la capacidad.");
      return;
    }
    const parsedCapacidad = parseInt(capacidad);
    if (isNaN(parsedCapacidad) || parsedCapacidad <= 0) {
      toast.error("La capacidad debe ser un número positivo.");
      return;
    }
    const mesaData: CreateMesaDto | UpdateMesaDto = {
      numero,
      capacidad: parsedCapacidad,
      estado,
      ubicacion_descripcion: ubicacionDescripcion,
    };
    try {
      if (isEditing && currentMesa) {
        await updateMesa(currentMesa.id, mesaData as UpdateMesaDto);
      } else {
        if (!establecimientoId) {
          toast.error("ID de establecimiento no disponible para crear mesa.");
          return;
        }
        await createMesa({
          ...mesaData,
          establecimiento_id: establecimientoId,
        } as CreateMesaDto);
      }
      setModalVisible(false);
    } catch (err: any) {}
  };
  const handleDeleteMesa = async (mesaId: string) => {
    const confirmado = await confirm({
      title: "¿Estás seguro de que deseas eliminar esta mesa?",
      description:
        "Esta acción no se puede deshacer y afectará los pedidos relacionados.",
      confirmText: "Eliminar",
      cancelText: "Cancelar",
    });

    if (confirmado) {
      deleteMesa(mesaId);
    }
  };
  const getEstadoIcon = (estado: EstadoMesa) => {
    switch (estado) {
      case EstadoMesa.LIBRE:
        return <CheckCircle size={18} className="text-green-500" />;
      case EstadoMesa.OCUPADA:
        return <XCircle size={18} className="text-red-500" />;
      case EstadoMesa.MANTENIMIENTO:
        return <Wrench size={18} className="text-blue-500" />;
      default:
        return null;
    }
  };
  if (!isAuthReady) {
    return (
      <div
        className="flex flex-col items-center justify-center min-h-screen"
        style={{ backgroundColor: FONDO }}
      >
        <Loader2 size={50} className="animate-spin" style={{ color: ORANGE }} />
        <p className="mt-4 text-lg text-gray-700">Cargando autenticación...</p>
      </div>
    );
  }
  if (mesasLoading && mesas.length === 0) {
    return (
      <div
        className="flex flex-col items-center justify-center min-h-screen"
        style={{ backgroundColor: FONDO }}
      >
        <Loader2 size={50} className="animate-spin" style={{ color: ORANGE }} />
        <p className="mt-4 text-lg text-gray-700">Cargando mesas...</p>
      </div>
    );
  }
  return (
    // <div className="flex flex-col min-h-screen p-8 md:p-12 ">
    <div
      className="p-6 bg-gray-50 min-h-[calc(100vh-4rem)] font-lato"
      style={{ backgroundColor: FONDO }}
    >
      <div className="flex flex-col md:flex-row items-center justify-between py-4 mb-8">
        <h1 className="text-3xl font-semibold text-gray-900 mb-4 md:mb-0">
          Gestión de Mesas
        </h1>
        <BotonRestaurante
          onClick={() => handleOpenModal()}
          label="Nueva Mesa"
        />
      </div>

      <p className="text-lg text-gray-600 mb-8 px-2 text-center max-w-2xl mx-auto">
        Administra las mesas de tu establecimiento: crea, edita y actualiza su
        estado.
      </p>

      {error && <div className="text-red-500 text-center mb-4">{error}</div>}

      {mesas.length === 0 && !mesasLoading ? (
        <div className="flex flex-col items-center justify-center py-10 text-gray-500">
          <Table size={60} className="mb-4" />
          <p className="text-xl font-medium">No hay mesas registradas.</p>
          <p className="text-md mt-2">¡Añade las mesas de tu restaurante!</p>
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
                  Número
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Capacidad
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Estado
                </th>
                {/* <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ubicación
                </th> */}
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {mesas.map((mesa) => (
                <tr
                  key={mesa.id}
                  className="hover:bg-gray-50 transition-colors duration-150"
                >
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {mesa.numero}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {mesa.capacidad} personas
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    <span className="flex items-center">
                      {getEstadoIcon(mesa.estado)}
                      <span className="ml-2">{mesa.estado}</span>
                    </span>
                  </td>
                  {/* <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600"> */}
                  {/* {mesa.ubicacion_descripcion || "N/A"} */}
                  {/* </td> */}
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                    <button
                      onClick={() => handleOpenModal(mesa)}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 border"
                      style={{
                        backgroundColor: FONDO,
                        color: ORANGE,
                        borderColor: ORANGE,
                      }}
                      title="Editar Mesa"
                    >
                      <Edit size={16} className="opacity-90" />
                    </button>

                    <button
                      onClick={() => handleDeleteMesa(mesa.id)}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white"
                      style={{
                        backgroundColor: ORANGE,
                        boxShadow: "0 2px 6px rgba(245, 101, 101, 0.25)",
                      }}
                      title="Eliminar Mesa"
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
      {modalVisible && (
        <div
          className="fixed inset-0 backdrop-blur-md bg-white/30 dark:bg-black/20 flex items-center justify-center z-[201] transition-all"
          onClick={() => {
            setModalVisible(false);
            resetForm();
          }}
        >
          <div
            className="bg-white p-6 rounded-2xl shadow-lg w-full max-w-md max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-2xl font-semibold text-gray-900 mb-6 text-center">
              {isEditing ? "Editar Mesa" : "Crear Mesa"}
            </h2>

            <div className="space-y-5">
              <InputField
                label="Número de Mesa"
                name="numeroDeMesa"
                placeholder="Ej. Mesa 5"
                value={numero}
                onChange={(e) => setNumero(e.target.value)}
              />
              <InputField
                label="Capacidad (personas):"
                type="number"
                placeholder="Ej. Mesa 5"
                value={capacidad}
                onChange={(e) => setCapacidad(e.target.value)}
              />
              <div>
                <label className="block text-base font-bold text-gray-900 mb-2">
                  Estado:
                </label>
                <div
                  className="relative border rounded-xl overflow-hidden"
                  style={{
                    borderColor: ORANGE,
                    backgroundColor: COLOR_INPUT_BG,
                  }}
                >
                  <select
                    className="block appearance-none w-full bg-transparent border-none px-4 py-2 pr-8 rounded-xl leading-tight focus:outline-none focus:ring-0 text-gray-900"
                    value={estado}
                    onChange={(e) => setEstado(e.target.value as EstadoMesa)}
                  >
                    {ESTADOS_MESA.map((status) => (
                      <option key={status} value={status}>
                        {status.charAt(0).toUpperCase() +
                          status.slice(1).toLowerCase()}
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                    <svg
                      className="fill-current h-4 w-4"
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 20 20"
                    >
                      <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* <div>
                <label className="block text-base font-bold text-gray-900 mb-2">
                  Descripción de Ubicación (Opcional):
                </label>
                <textarea
                  className="w-full px-4 py-2 border rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-offset-2 h-24 resize-y"
                  style={{
                    borderColor: ORANGE,
                    backgroundColor: COLOR_INPUT_BG,
                  }}
                  placeholder="Ej. Junto a la ventana, Sección VIP"
                  value={ubicacionDescripcion}
                  onChange={(e) => setUbicacionDescripcion(e.target.value)}
                />
              </div> */}

              <footer className="flex justify-end space-x-3 mt-6">
                <BotonRestaurante
                  label="Cancelar"
                  variacion="claro"
                  onClick={() => {
                    setModalVisible(false);
                    resetForm();
                  }}
                />
                <BotonRestaurante
                  onClick={handleSaveMesa}
                  label={isEditing ? "Guardar" : "Crear"}
                />
              </footer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
