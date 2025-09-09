// "use client";
// import Checkbox from "@/components/ui/CheckBox";
// import {
//   Trash2,
//   Printer,
//   Edit3,
//   Save,
//   X,
//   Settings,
//   CircleDollarSign,
// } from "lucide-react";
// import { useState } from "react";

// // Simulando los colores y componentes que usas
// const ORANGE = "#f97316";
// const COLOR_TEXTO = "#374151";

// // Componentes UI simulados
// const BotonRestaurante = ({
//   label,
//   onClick,
//   variant = "primary",
// }: {
//   label: string;
//   onClick: () => void;
//   variant?: "primary" | "secondary" | "danger";
// }) => {
//   const getButtonStyle = () => {
//     switch (variant) {
//       case "secondary":
//         return {
//           backgroundColor: "#6b7280",
//           color: "white",
//         };
//       case "danger":
//         return {
//           backgroundColor: "#dc2626",
//           color: "white",
//         };
//       default:
//         return {
//           backgroundColor: ORANGE,
//           color: "white",
//         };
//     }
//   };

//   return (
//     <button
//       onClick={onClick}
//       className="px-4 py-2 rounded-xl text-sm font-semibold transition-all hover:opacity-90"
//       style={{ ...getButtonStyle(), boxShadow: "0 2px 6px rgba(0,0,0,0.25)" }}
//     >
//       {label}
//     </button>
//   );
// };

// // Tipos para impresoras
// export type IImpresora = {
//   id: string;
//   nombre: string;
//   ip_address: string;
//   puerto: number;
//   tipo_impresion: string;
//   activa: boolean;
// };

// export type IFormMedioDePago = {
//   es_efectivo: boolean;
//   nombre: string;
// };

// type FormState = {
//   limite_cancelacion_preparacion_minutos: number;
//   limite_cancelacion_enviado_cocina_minutos: number;
//   limite_edicion_pedido_minutos: number;
//   maximoCuentas: string;
//   mesas: string | number;
//   electronica: boolean;
// };

// type FormErrors = {
//   minutos?: boolean;
//   mesas?: boolean;
//   maximoCuentas?: boolean;
// };

// type ImpresoraFormState = {
//   nombre: string;
//   ip_address: string;
//   puerto: string;
//   tipo_impresion: string;
//   activa: boolean;
// };

// type ImpresoraFormErrors = {
//   nombre?: boolean;
//   ip_address?: boolean;
//   puerto?: boolean;
//   tipo_impresion?: boolean;
// };

// export default function Configuracion() {
//   // Estados existentes
//   const [form, setForm] = useState<FormState>({
//     limite_cancelacion_preparacion_minutos: 0,
//     limite_cancelacion_enviado_cocina_minutos: 0,
//     limite_edicion_pedido_minutos: 0,
//     mesas: "",
//     maximoCuentas: "",
//     electronica: false,
//   });

//   const [esEfectivo, setEsEfectivo] = useState(false);
//   const [errors, setErrors] = useState<FormErrors>({});
//   const [nuevoMedio, setNuevoMedio] = useState<string>("");

//   // Estados para impresoras
//   const [impresoras, setImpresoras] = useState<IImpresora[]>([
//     {
//       id: "1",
//       nombre: "Impresora Cocina 1",
//       ip_address: "192.168.1.100",
//       puerto: 9100,
//       tipo_impresion: "COCINA",
//       activa: true,
//     },
//     {
//       id: "2",
//       nombre: "Impresora Bar",
//       ip_address: "192.168.1.101",
//       puerto: 9100,
//       tipo_impresion: "BAR",
//       activa: true,
//     },
//   ]);

//   const [impresoraForm, setImpresoraForm] = useState<ImpresoraFormState>({
//     nombre: "",
//     ip_address: "",
//     puerto: "",
//     tipo_impresion: "",
//     activa: true,
//   });

//   const [impresoraErrors, setImpresoraErrors] = useState<ImpresoraFormErrors>(
//     {}
//   );
//   const [editandoImpresora, setEditandoImpresora] = useState<string | null>(
//     null
//   );

//   // Estados simulados para medios de pago
//   const [mediosDePago] = useState([
//     { id: "1", nombre: "Efectivo", es_efectivo: true },
//     { id: "2", nombre: "Tarjeta", es_efectivo: false },
//   ]);

//   // Funciones existentes simuladas
//   const onUpdate = (updatedFields: Partial<FormState>) => {
//     setForm((prev) => ({ ...prev, ...updatedFields }));
//     const cleanedErrors: Partial<FormErrors> = {};
//     Object.keys(updatedFields).forEach((key) => {
//       cleanedErrors[key as keyof FormErrors] = false;
//     });
//     setErrors((prev) => ({ ...prev, ...cleanedErrors }));
//   };

//   const validateForm = () => {
//     const newErrors: FormErrors = {};
//     if (form.limite_cancelacion_preparacion_minutos < 0)
//       newErrors.minutos = true;
//     if (form.limite_cancelacion_enviado_cocina_minutos < 0)
//       newErrors.minutos = true;
//     if (form.limite_edicion_pedido_minutos < 0) newErrors.minutos = true;
//     setErrors(newErrors);
//     return Object.keys(newErrors).length === 0;
//   };

//   const handleSubmit = async () => {
//     if (validateForm()) {
//       console.log("Guardando configuración...");
//       // Aquí iría tu lógica de guardado
//     } else {
//       console.error("Hay errores en el formulario");
//     }
//   };

//   const agregarMedio = () => {
//     const trimmed = nuevoMedio.trim();
//     if (!trimmed) {
//       console.error("El nombre no puede estar vacío");
//       return;
//     }
//     console.log("Agregando medio:", {
//       nombre: trimmed,
//       es_efectivo: esEfectivo,
//     });
//     setNuevoMedio("");
//     setEsEfectivo(false);
//   };

//   const eliminarMedio = (id: string) => {
//     console.log("Eliminando medio:", id);
//   };

//   // Funciones para impresoras
//   const validateImpresoraForm = () => {
//     const newErrors: ImpresoraFormErrors = {};

//     if (!impresoraForm.nombre.trim()) newErrors.nombre = true;
//     if (!impresoraForm.ip_address.trim()) newErrors.ip_address = true;
//     if (!impresoraForm.puerto || Number(impresoraForm.puerto) <= 0)
//       newErrors.puerto = true;
//     if (!impresoraForm.tipo_impresion) newErrors.tipo_impresion = true;

//     // Validar formato IP
//     const ipRegex =
//       /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
//     if (impresoraForm.ip_address && !ipRegex.test(impresoraForm.ip_address)) {
//       newErrors.ip_address = true;
//     }

//     setImpresoraErrors(newErrors);
//     return Object.keys(newErrors).length === 0;
//   };

//   const agregarOEditarImpresora = () => {
//     if (!validateImpresoraForm()) {
//       console.error("Hay errores en el formulario de impresora");
//       return;
//     }

//     const nuevaImpresora: IImpresora = {
//       id: editandoImpresora || Date.now().toString(),
//       nombre: impresoraForm.nombre.trim(),
//       ip_address: impresoraForm.ip_address.trim(),
//       puerto: Number(impresoraForm.puerto),
//       tipo_impresion: impresoraForm.tipo_impresion,
//       activa: impresoraForm.activa,
//     };

//     if (editandoImpresora) {
//       setImpresoras((prev) =>
//         prev.map((imp) => (imp.id === editandoImpresora ? nuevaImpresora : imp))
//       );
//       setEditandoImpresora(null);
//     } else {
//       setImpresoras((prev) => [...prev, nuevaImpresora]);
//     }

//     // Limpiar formulario
//     setImpresoraForm({
//       nombre: "",
//       ip_address: "",
//       puerto: "",
//       tipo_impresion: "",
//       activa: true,
//     });
//     setImpresoraErrors({});
//   };

//   const editarImpresora = (impresora: IImpresora) => {
//     setImpresoraForm({
//       nombre: impresora.nombre,
//       ip_address: impresora.ip_address,
//       puerto: impresora.puerto.toString(),
//       tipo_impresion: impresora.tipo_impresion,
//       activa: impresora.activa,
//     });
//     setEditandoImpresora(impresora.id);
//     setImpresoraErrors({});
//   };

//   const cancelarEdicion = () => {
//     setImpresoraForm({
//       nombre: "",
//       ip_address: "",
//       puerto: "",
//       tipo_impresion: "",
//       activa: true,
//     });
//     setEditandoImpresora(null);
//     setImpresoraErrors({});
//   };

//   const eliminarImpresora = (id: string) => {
//     setImpresoras((prev) => prev.filter((imp) => imp.id !== id));
//     if (editandoImpresora === id) {
//       cancelarEdicion();
//     }
//   };

//   const toggleImpresoraActiva = (id: string) => {
//     setImpresoras((prev) =>
//       prev.map((imp) => (imp.id === id ? { ...imp, activa: !imp.activa } : imp))
//     );
//   };

//   const onImpresoraFormUpdate = (
//     field: keyof ImpresoraFormState,
//     value: any
//   ) => {
//     setImpresoraForm((prev) => ({ ...prev, [field]: value }));
//     setImpresoraErrors((prev) => ({ ...prev, [field]: false }));
//   };

//   return (
//     <div className="p-6 bg-gray-50 min-h-screen font-sans">
//       <header className="flex flex-col sm:flex-row sm:items-center justify-between mb-6">
//         <h1
//           className="text-3xl font-bold mb-4 sm:mb-0"
//           style={{ color: ORANGE }}
//         >
//           Configuración
//         </h1>
//       </header>

//       <div className="w-full space-y-6">
//         {/* Sección de configuración de pedidos */}
//         <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
//           <div className="bg-white p-6 rounded-xl shadow-sm">
//             <div className="flex gap-4 align-center">
//               <Settings className="text-orange-500" />
//               <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
//                 Configuración de Pedidos
//               </h2>
//             </div>

//             <InputField
//               label="Límite de cancelación preparación en minutos"
//               type="number"
//               value={form.limite_cancelacion_preparacion_minutos}
//               onChange={(e) =>
//                 onUpdate({
//                   limite_cancelacion_preparacion_minutos: Number(
//                     e.target.value
//                   ),
//                 })
//               }
//             />

//             <InputField
//               label="Límite de cancelación ya enviado a cocina en minutos"
//               type="number"
//               value={form.limite_cancelacion_enviado_cocina_minutos}
//               onChange={(e) =>
//                 onUpdate({
//                   limite_cancelacion_enviado_cocina_minutos: Number(
//                     e.target.value
//                   ),
//                 })
//               }
//             />

//             <InputField
//               label="Límite de edición pedido en minutos"
//               type="number"
//               value={form.limite_edicion_pedido_minutos}
//               onChange={(e) =>
//                 onUpdate({
//                   limite_edicion_pedido_minutos: Number(e.target.value),
//                 })
//               }
//             />

//             <InputField
//               label="Máximo que puede un cliente dividir la cuenta"
//               name="maximoCuentas"
//               type="number"
//               value={form.maximoCuentas}
//               onChange={(e) => onUpdate({ maximoCuentas: e.target.value })}
//               error={errors.maximoCuentas}
//             />
//           </div>

//           {/* Sección de medios de pago */}
//           <div className="bg-white p-6 rounded-xl shadow-sm">
//             <div className="flex gap-4 align-center">
//               <CircleDollarSign className="text-orange-500" />
//               <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
//                 Medios de Pago
//               </h2>
//             </div>

//             <div className="flex gap-2 mb-4 items-center">
//               <input
//                 type="text"
//                 placeholder="Nuevo medio de pago"
//                 value={nuevoMedio}
//                 onChange={(e) => setNuevoMedio(e.target.value)}
//                 className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
//               />
//               <label className="flex items-center gap-1 text-sm">
//                 <input
//                   type="checkbox"
//                   checked={esEfectivo}
//                   onChange={(e) => setEsEfectivo(e.target.checked)}
//                 />
//                 ¿Es efectivo?
//               </label>
//               <BotonRestaurante label="Agregar" onClick={agregarMedio} />
//             </div>

//             <ul className="space-y-2">
//               {mediosDePago.map((medio) => (
//                 <li
//                   key={medio.id}
//                   className="flex justify-between items-center bg-gray-50 px-4 py-3 rounded-lg"
//                 >
//                   <div style={{ color: COLOR_TEXTO }}>
//                     <span className="font-medium">{medio.nombre}</span>
//                     {medio.es_efectivo && (
//                       <span className="ml-2 text-xs text-green-600 font-semibold bg-green-100 px-2 py-1 rounded-full">
//                         Efectivo
//                       </span>
//                     )}
//                   </div>
//                   <button
//                     onClick={() => eliminarMedio(medio.id)}
//                     className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
//                     title="Eliminar medio de pago"
//                   >
//                     <Trash2 size={16} />
//                   </button>
//                 </li>
//               ))}
//             </ul>
//           </div>
//         </div>

//         {/* Sección de configuración de impresoras */}
//         <div className="bg-white p-6 rounded-xl shadow-sm">
//           <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
//             <Printer className="text-orange-500" size={24} />
//             Configuración de Impresoras
//           </h2>

//           <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
//             {/* Formulario de impresora */}
//             <div className="border border-gray-200 rounded-lg p-4">
//               <h3 className="text-lg font-medium mb-4">
//                 {editandoImpresora
//                   ? "Editar Impresora"
//                   : "Agregar Nueva Impresora"}
//               </h3>

//               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                 <InputField
//                   label="Nombre"
//                   value={impresoraForm.nombre}
//                   onChange={(e) =>
//                     onImpresoraFormUpdate("nombre", e.target.value)
//                   }
//                   error={impresoraErrors.nombre}
//                   placeholder="Ej: Impresora Cocina 1"
//                 />

//                 <InputField
//                   label="Dirección IP"
//                   value={impresoraForm.ip_address}
//                   onChange={(e) =>
//                     onImpresoraFormUpdate("ip_address", e.target.value)
//                   }
//                   error={impresoraErrors.ip_address}
//                   placeholder="192.168.1.100"
//                 />

//                 <InputField
//                   label="Puerto"
//                   type="number"
//                   value={impresoraForm.puerto}
//                   onChange={(e) =>
//                     onImpresoraFormUpdate("puerto", e.target.value)
//                   }
//                   error={impresoraErrors.puerto}
//                   placeholder="9100"
//                 />

//                 <InputField
//                   label="Tipo de Impresión"
//                   type="select"
//                   value={impresoraForm.tipo_impresion}
//                   onChange={(e) =>
//                     onImpresoraFormUpdate("tipo_impresion", e.target.value)
//                   }
//                   error={impresoraErrors.tipo_impresion}
//                 />
//               </div>

//               <div className="flex items-center gap-2 mt-4 mb-4">
//                 <input
//                   type="checkbox"
//                   id="activa"
//                   checked={impresoraForm.activa}
//                   onChange={(e) =>
//                     onImpresoraFormUpdate("activa", e.target.checked)
//                   }
//                   className="w-4 h-4 text-orange-600 border-gray-300 rounded focus:ring-orange-500"
//                 />
//                 <label
//                   htmlFor="activa"
//                   className="text-sm font-medium text-gray-700"
//                 >
//                   Impresora activa
//                 </label>
//               </div>

//               <div className="flex gap-2">
//                 <BotonRestaurante
//                   label={
//                     editandoImpresora ? "Guardar Cambios" : "Agregar Impresora"
//                   }
//                   onClick={agregarOEditarImpresora}
//                 />
//                 {editandoImpresora && (
//                   <BotonRestaurante
//                     label="Cancelar"
//                     onClick={cancelarEdicion}
//                     variant="secondary"
//                   />
//                 )}
//               </div>
//             </div>

//             {/* Lista de impresoras */}
//             <div>
//               <h3 className="text-lg font-medium mb-4">
//                 Impresoras Configuradas
//               </h3>
//               <div className="space-y-3 max-h-96 overflow-y-auto">
//                 {impresoras.length === 0 ? (
//                   <p className="text-gray-500 text-center py-8">
//                     No hay impresoras configuradas
//                   </p>
//                 ) : (
//                   impresoras.map((impresora) => (
//                     <div
//                       key={impresora.id}
//                       className={`p-4 rounded-lg border-2 transition-all ${
//                         impresora.activa
//                           ? "border-green-200 bg-green-50"
//                           : "border-gray-200 bg-gray-50"
//                       } ${
//                         editandoImpresora === impresora.id
//                           ? "ring-2 ring-orange-300"
//                           : ""
//                       }`}
//                     >
//                       <div className="flex justify-between items-start mb-2">
//                         <div className="flex-1">
//                           <h4 className="font-semibold text-gray-800 flex items-center gap-2">
//                             {impresora.nombre}
//                             <span
//                               className={`px-2 py-1 text-xs font-medium rounded-full ${
//                                 impresora.activa
//                                   ? "bg-green-100 text-green-800"
//                                   : "bg-red-100 text-red-800"
//                               }`}
//                             >
//                               {impresora.activa ? "Activa" : "Inactiva"}
//                             </span>
//                           </h4>
//                           <div className="text-sm text-gray-600 mt-1 space-y-1">
//                             <p>
//                               <strong>IP:</strong> {impresora.ip_address}
//                             </p>
//                             <p>
//                               <strong>Puerto:</strong> {impresora.puerto}
//                             </p>
//                             <p>
//                               <strong>Tipo:</strong>
//                               <span className="ml-1 px-2 py-0.5 bg-blue-100 text-blue-800 text-xs rounded-full font-medium">
//                                 {impresora.tipo_impresion}
//                               </span>
//                             </p>
//                           </div>
//                         </div>

//                         <div className="flex gap-1 ml-4">
//                           <Checkbox
//                             checked={impresora.activa}
//                             onChange={() => toggleImpresoraActiva(impresora.id)}
//                           />

//                           <button
//                             onClick={() => editarImpresora(impresora)}
//                             className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
//                             title="Editar impresora"
//                           >
//                             <Edit3 size={16} />
//                           </button>
//                           <button
//                             onClick={() => eliminarImpresora(impresora.id)}
//                             className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
//                             title="Eliminar impresora"
//                           >
//                             <Trash2 size={16} />
//                           </button>
//                         </div>
//                       </div>
//                     </div>
//                   ))
//                 )}
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Botón de guardar configuración general */}
//         <div className="flex justify-end">
//           <BotonRestaurante
//             label="Guardar Configuración"
//             onClick={handleSubmit}
//           />
//         </div>
//       </div>
//     </div>
//   );
// }
