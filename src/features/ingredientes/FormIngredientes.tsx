"use client";
import React, { useState, useEffect } from "react";
import { ArrowLeft } from "lucide-react";
import InputField from "@/components/ui/InputField";
import toast from "react-hot-toast";
import BotonRestaurante from "@/components/ui/Boton";
import SimpleSelect from "@/components/ui/SimpleSelect";
import { useDatosExtraStore } from "@/stores/datosExtraStore";
import SelectConSearch from "@/components/ui/SelectConSearch";
import { useIngredientesStore } from "@/stores/ingredientesStore";
import Spinner from "@/components/feedback/Spinner";
import { GiConsoleController } from "react-icons/gi";

export type IIngredientesFormData = {
  id?: string;
  nombre: string;
  unidad_medida: string;
  volumen_por_unidad?: number;
  stock_actual: number;
  stock_minimo: number;
  costo_unitario: number;
  observaciones: string;
};

interface ModalFormProps {
  isOpen: boolean;
  ingrediente?: IIngredientesFormData;
  onClose: () => void;
  // onSave: (data: IIngredientesFormData) => void | Promise<void>;
}

interface Errors {
  nombre: boolean;
  unidad_medida: boolean;
  stock_actual: boolean;
  stock_minimo: boolean;
  costo_unitario: boolean;
  volumen_por_unidad: boolean;
  observaciones: boolean;
}

const FormIngredientes: React.FC<ModalFormProps> = ({
  isOpen,
  ingrediente,
  onClose,
  // onSave,
}) => {
  const { fetchUnidadesDeMedida, unidadesDeMedida } = useDatosExtraStore();
  const { actualizarIngrediente, crearIngrediente, loading } =
    useIngredientesStore();
  // Estado inicial, usa datos existentes o defaults
  const [formData, setFormData] = useState<IIngredientesFormData>({
    id: "",
    nombre: "",
    unidad_medida: "",
    stock_actual: 0,
    volumen_por_unidad: 0,
    stock_minimo: 0,
    costo_unitario: 0,
    observaciones: "",
  });
  const [errors, setErrors] = useState<Errors>({
    nombre: false,
    unidad_medida: false,
    stock_actual: false,
    stock_minimo: false,
    costo_unitario: false,
    volumen_por_unidad: false,
    observaciones: false,
  });

  useEffect(() => {
    fetchUnidadesDeMedida();
  }, []);

  useEffect(() => {
    if (ingrediente) {
      setFormData({
        id: ingrediente?.id,
        nombre: ingrediente?.nombre,
        unidad_medida: ingrediente?.unidad_medida,
        stock_actual: ingrediente?.stock_actual,
        stock_minimo: ingrediente?.stock_minimo,
        costo_unitario: ingrediente?.costo_unitario,
        observaciones: ingrediente?.observaciones,
        volumen_por_unidad: ingrediente?.volumen_por_unidad,
      });
    } else {
      setFormData({
        id: "",
        nombre: "",
        unidad_medida: "",
        stock_actual: 0,
        stock_minimo: 0,
        costo_unitario: 0,
        observaciones: "",
        volumen_por_unidad: 0,
      });
    }
    setErrors({
      nombre: false,
      unidad_medida: false,
      stock_actual: false,
      stock_minimo: false,
      costo_unitario: false,
      observaciones: false,
      volumen_por_unidad: false,
    });
  }, [ingrediente]);

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "auto";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validación básica
    const newErrors: Errors = {
      unidad_medida: formData.unidad_medida === "",
      nombre: formData.nombre.trim() === "",
      stock_actual: Number(formData.stock_actual) <= 0,
      stock_minimo: Number(formData.stock_minimo) <= 0,
      costo_unitario: Number(formData.costo_unitario) <= 0,
      observaciones: formData.observaciones.trim() === "",
      volumen_por_unidad:
        formData.unidad_medida === "unidad"
          ? Number(formData.volumen_por_unidad) <= 0
          : false,
    };
    setErrors(newErrors);

    if (Object.values(newErrors).some(Boolean)) {
      toast.error("Por favor completa todos los campos requeridos.");
      return;
    }

    // 🔹 Construcción manual del JSON
    const dataToSend: any = {
      id: formData.id,
      nombre: formData.nombre.trim(),
      unidad_medida: formData.unidad_medida,
      stock_actual: Number(formData.stock_actual),
      stock_minimo: Number(formData.stock_minimo),
      costo_unitario: Number(formData.costo_unitario),
      observaciones: formData.observaciones.trim(),
    };

    // Agregar volumen_por_unidad solo si la unidad es "unidad"
    if (formData.unidad_medida === "unidades") {
      dataToSend.volumen_por_unidad = Number(formData.volumen_por_unidad);
    }

    console.log(dataToSend);

    let respuesta = false;
    if (ingrediente) {
      respuesta = await actualizarIngrediente(dataToSend);
    } else {
      respuesta = await crearIngrediente(dataToSend);
    }

    if (respuesta) {
      handleCancel();
    }
  };

  const handleCancel = () => {
    setFormData({
      id: "",
      nombre: "",
      unidad_medida: "",
      stock_actual: 0,
      stock_minimo: 0,
      costo_unitario: 0,
      volumen_por_unidad: 0,
      observaciones: "",
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 backdrop-blur-md bg-white/30 dark:bg-black/20 flex items-center justify-center z-[201] transition-all"
      onClick={handleCancel}
    >
      <div
        className="bg-white p-6 rounded-2xl shadow-lg w-full max-w-md max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-center justify-between mb-6">
          <button onClick={handleCancel}>
            <ArrowLeft className="w-6 h-6 text-gray-600" />
          </button>
          <h2 className="text-xl font-semibold text-gray-700">
            {ingrediente ? "Editar" : "Crear"} Ingrediente
          </h2>
          <div className="w-6" />
        </header>
        <form onSubmit={handleSubmit} className="space-y-4">
          <InputField
            label="Nombre"
            name="nombre"
            value={formData.nombre}
            onChange={handleChange}
            error={errors.nombre}
          />

          <SelectConSearch
            label="Unidades de Medida"
            options={unidadesDeMedida}
            value={formData.unidad_medida}
            onChange={(value: string) =>
              setFormData((prev) => ({ ...prev, unidad_medida: value }))
            }
            error={errors.unidad_medida}
            errorMessage="Debes seleccionar una unidad de medida"
          />

          {formData.unidad_medida === "unidades" && (
            <InputField
              label="Volumen por unidad"
              name="volumen_por_unidad"
              value={formData.volumen_por_unidad || "0"}
              type="Number"
              onChange={handleChange}
              error={errors.volumen_por_unidad}
            />
          )}

          <InputField
            label="Stock Actual"
            name="stock_actual"
            value={formData.stock_actual}
            type="Number"
            onChange={handleChange}
            error={errors.stock_actual}
          />
          <InputField
            label="Stock Minimo"
            name="stock_minimo"
            type="Number"
            value={formData.stock_minimo}
            onChange={handleChange}
            error={errors.stock_minimo}
          />
          <InputField
            label="Costo Unitario"
            name="costo_unitario"
            type="Number"
            value={formData.costo_unitario}
            onChange={handleChange}
            error={errors.costo_unitario}
          />
          <InputField
            label="Observaciones"
            name="observaciones"
            value={formData.observaciones}
            onChange={handleChange}
            error={errors.observaciones}
          />
          <footer className="flex justify-end space-x-3 mt-6">
            <BotonRestaurante
              label="Cancelar"
              type="button"
              variacion="claro"
              onClick={handleCancel}
            />
            <BotonRestaurante
              type="submit"
              label={ingrediente ? "Actualizar" : "Crear"}
            />
          </footer>
        </form>
        {loading && <Spinner />}
      </div>
    </div>
  );
};

export default FormIngredientes;


// "use client";
// import React, { useState, useEffect } from "react";
// import { ArrowLeft } from "lucide-react";
// import InputField from "@/components/ui/InputField";
// import toast from "react-hot-toast";
// import BotonRestaurante from "@/components/ui/Boton";
// import { useDatosExtraStore } from "@/stores/datosExtraStore";
// import SelectConSearch from "@/components/ui/SelectConSearch";
// import { useIngredientesStore } from "@/stores/ingredientesStore";
// import Spinner from "@/components/feedback/Spinner";
// import { GiConsoleController } from "react-icons/gi";

// // CLAVE DE LOCAL STORAGE PARA EL BORRADOR
// const LOCAL_STORAGE_KEY = "ingredienteFormDraft";

// export type IIngredientesFormData = {
//   id?: string;
//   nombre: string;
//   unidad_medida: string;
//   volumen_por_unidad?: number;
//   stock_actual: number;
//   stock_minimo: number;
//   costo_unitario: number;
//   observaciones: string;
// };

// interface ModalFormProps {
//   isOpen: boolean;
//   ingrediente?: IIngredientesFormData;
//   onClose: () => void;
// }

// interface Errors {
//   nombre: boolean;
//   unidad_medida: boolean;
//   stock_actual: boolean;
//   stock_minimo: boolean;
//   costo_unitario: boolean;
//   volumen_por_unidad: boolean;
//   observaciones: boolean;
// }

// const initialFormData: IIngredientesFormData = {
//     id: "",
//     nombre: "",
//     unidad_medida: "",
//     stock_actual: 0,
//     volumen_por_unidad: 0,
//     stock_minimo: 0,
//     costo_unitario: 0,
//     observaciones: "",
// }

// const FormIngredientes: React.FC<ModalFormProps> = ({
//   isOpen,
//   ingrediente,
//   onClose,
// }) => {
//   const { fetchUnidadesDeMedida, unidadesDeMedida } = useDatosExtraStore();
//   const { actualizarIngrediente, crearIngrediente, loading } =
//     useIngredientesStore();
  
//   // 1. Inicialización simple (valores por defecto)
//   const [formData, setFormData] = useState<IIngredientesFormData>(initialFormData);
  
//   const [errors, setErrors] = useState<Errors>({
//     nombre: false,
//     unidad_medida: false,
//     stock_actual: false,
//     stock_minimo: false,
//     costo_unitario: false,
//     volumen_por_unidad: false,
//     observaciones: false,
//   });

//   // FUNCIÓN AUXILIAR PARA GUARDAR EL BORRADOR EN LOCAL STORAGE
//   const saveDraft = (data: IIngredientesFormData) => {
//     if (!ingrediente) {
//       const { id, ...dataToSave } = data;
//       localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(dataToSave));
//     }
//   };

//   // FUNCIÓN PARA LIMPIAR EL FORMULARIO Y EL BORRADOR
//   const handleCancel = () => {
//     setFormData(initialFormData);
//     localStorage.removeItem(LOCAL_STORAGE_KEY);
//     onClose();
//   };

//   // -------------------------------------------------------------
//   // EFECTO A: CARGA DE DATOS (Se ejecuta CADA VEZ que el componente se monta o 'ingrediente' cambia)
//   // -------------------------------------------------------------
//   useEffect(() => {
//     // Solo si el modal está abierto
//     if (isOpen) {
//       if (ingrediente) {
//         // MODO EDICIÓN: Cargar datos del ingrediente
//         setFormData({
//             id: ingrediente.id,
//             nombre: ingrediente.nombre,
//             unidad_medida: ingrediente.unidad_medida,
//             stock_actual: ingrediente.stock_actual,
//             stock_minimo: ingrediente.stock_minimo,
//             costo_unitario: ingrediente.costo_unitario,
//             observaciones: ingrediente.observaciones || "",
//         });
//         localStorage.removeItem(LOCAL_STORAGE_KEY); // Limpiar borrador si abre edición
//       } else {
//         // MODO CREACIÓN: Intentar cargar borrador
//         if (typeof window !== 'undefined') {
//             try {
//                 const draft = localStorage.getItem(LOCAL_STORAGE_KEY);
//                 if (draft) {
//                     const parsedDraft = JSON.parse(draft);
//                     setFormData({
//                         id: "", 
//                         nombre: parsedDraft.nombre || "",
//                         unidad_medida: parsedDraft.unidad_medida || "",
//                         stock_actual: parsedDraft.stock_actual || 0, // Usar 0 si es null/undefined
//                         stock_minimo: parsedDraft.stock_minimo || 0,
//                         costo_unitario: parsedDraft.costo_unitario || 0,
//                         observaciones: parsedDraft.observaciones || "",
//                     });
//                     toast("Borrador recuperado.", { icon: '📝' });
//                 } else {
//                     setFormData(initialFormData);
//                 }
//             } catch (e) {
//                 console.error("Error al cargar borrador de localStorage:", e);
//                 setFormData(initialFormData); // Fallback
//             }
//         }
//       }
      
//       // Resetear errores
//       setErrors({ nombre: false, unidad_medida: false, stock_actual: false, stock_minimo: false, costo_unitario: false, observaciones: false });
//     }

//     // Control del scroll (tu lógica original)
//     document.body.style.overflow = isOpen ? "hidden" : "auto";
//     return () => { document.body.style.overflow = "auto"; };
//   }, [ingrediente, isOpen]);


//   // -------------------------------------------------------------
//   // EFECTO B: Debounce para guardar el borrador después de dejar de teclear
//   // -------------------------------------------------------------
//   useEffect(() => {
//     // Si estamos en modo EDICIÓN, no guardamos borrador.
//     if (ingrediente) return; 
//     if (!isOpen) return; // No guardar si el modal está cerrado

//     const handler = setTimeout(() => {
//       saveDraft(formData);
//       // console.log('Borrador guardado automáticamente:', formData.nombre); // DEBUG
//     }, 500); 

//     return () => { clearTimeout(handler); };
//   }, [formData, ingrediente, isOpen]); 
  
//   // EFECTO C: Carga unidades de medida (una vez)
//   useEffect(() => {
//     fetchUnidadesDeMedida();
//   }, []);

//   useEffect(() => {
//     if (ingrediente) {
//       setFormData({
//         id: ingrediente?.id,
//         nombre: ingrediente?.nombre,
//         unidad_medida: ingrediente?.unidad_medida,
//         stock_actual: ingrediente?.stock_actual,
//         stock_minimo: ingrediente?.stock_minimo,
//         costo_unitario: ingrediente?.costo_unitario,
//         observaciones: ingrediente?.observaciones,
//         volumen_por_unidad: ingrediente?.volumen_por_unidad,
//       });
//     } else {
//       setFormData({
//         id: "",
//         nombre: "",
//         unidad_medida: "",
//         stock_actual: 0,
//         stock_minimo: 0,
//         costo_unitario: 0,
//         observaciones: "",
//         volumen_por_unidad: 0,
//       });
//     }
//     setErrors({
//       nombre: false,
//       unidad_medida: false,
//       stock_actual: false,
//       stock_minimo: false,
//       costo_unitario: false,
//       observaciones: false,
//       volumen_por_unidad: false,
//     });
//   }, [ingrediente]);

//   useEffect(() => {
//     document.body.style.overflow = isOpen ? "hidden" : "auto";
//     return () => {
//       document.body.style.overflow = "auto";
//     };
//   }, [isOpen]);

//   const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const { name, value } = e.target;
//     setFormData((prev) => ({ ...prev, [name]: value }));
//   };
  
//   const handleSelectChange = (value: string) => {
//     setFormData((prev) => ({ ...prev, unidad_medida: value }));
//   }


//   // MODIFICACIÓN DE handleSubmit
//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();

//     // Validación básica
//     const newErrors: Errors = {
//       unidad_medida: formData.unidad_medida === "",
//       nombre: formData.nombre.trim() === "",
//       stock_actual: Number(formData.stock_actual) <= 0,
//       stock_minimo: Number(formData.stock_minimo) <= 0,
//       costo_unitario: Number(formData.costo_unitario) <= 0,
//       observaciones: formData.observaciones.trim() === "",
//       volumen_por_unidad:
//         formData.unidad_medida === "unidad"
//           ? Number(formData.volumen_por_unidad) <= 0
//           : false,
//     };

//     // Validación... (mismo código)
//     const newErrors: Errors = {
//       unidad_medida: dataToSubmit.unidad_medida === "",
//       nombre: dataToSubmit.nombre.trim() === "",
//       stock_actual: dataToSubmit.stock_actual < 0 || isNaN(dataToSubmit.stock_actual),
//       stock_minimo: dataToSubmit.stock_minimo < 0 || isNaN(dataToSubmit.stock_minimo),
//       costo_unitario: dataToSubmit.costo_unitario <= 0 || isNaN(dataToSubmit.costo_unitario),
//       observaciones: false,
//     };
    
//     setErrors(newErrors);
    
//     if (newErrors.unidad_medida || newErrors.nombre || newErrors.stock_actual || newErrors.stock_minimo || newErrors.costo_unitario) {
//       toast.error("Por favor completa todos los campos requeridos correctamente.");
//       return;
//     }

//     // 🔹 Construcción manual del JSON
//     const dataToSend: any = {
//       id: formData.id,
//       nombre: formData.nombre.trim(),
//       unidad_medida: formData.unidad_medida,
//       stock_actual: Number(formData.stock_actual),
//       stock_minimo: Number(formData.stock_minimo),
//       costo_unitario: Number(formData.costo_unitario),
//       observaciones: formData.observaciones.trim(),
//     };

//     // Agregar volumen_por_unidad solo si la unidad es "unidad"
//     if (formData.unidad_medida === "unidades") {
//       dataToSend.volumen_por_unidad = Number(formData.volumen_por_unidad);
//     }

//     console.log(dataToSend);

//     let respuesta = false;
//     if (ingrediente) {
//       respuesta = await actualizarIngrediente(dataToSend);
//     } else {
//       respuesta = await crearIngrediente(dataToSend);
//     }

//     if (respuesta) {
//       handleCancel();
//     }
//   };

//   const handleCancel = () => {
//     setFormData({
//       id: "",
//       nombre: "",
//       unidad_medida: "",
//       stock_actual: 0,
//       stock_minimo: 0,
//       costo_unitario: 0,
//       volumen_por_unidad: 0,
//       observaciones: "",
//     });
//     onClose();
//   };

//   if (!isOpen) return null;

//   return (
//     <div
//       className="fixed inset-0 backdrop-blur-md bg-white/30 dark:bg-black/20 flex items-center justify-center z-[201] transition-all"
//       onClick={handleCancel}
//     >
//       <div
//         className="bg-white p-6 rounded-2xl shadow-lg w-full max-w-md max-h-[90vh] overflow-y-auto"
//         onClick={(e) => e.stopPropagation()}
//       >
//         <header className="flex items-center justify-between mb-6">
//           <button onClick={handleCancel}>
//             <ArrowLeft className="w-6 h-6 text-gray-600" />
//           </button>
//           <h2 className="text-xl font-semibold text-gray-700">
//             {ingrediente ? "Editar" : "Crear"} Ingrediente
//           </h2>
//           <div className="w-6" />
//         </header>
//         <form onSubmit={handleSubmit} className="space-y-4">
//           <InputField
//             label="Nombre"
//             name="nombre"
//             value={formData.nombre}
//             onChange={handleChange}
//             error={errors.nombre}
//           />

//           <SelectConSearch
//             label="Unidades de Medida"
//             options={unidadesDeMedida}
//             value={formData.unidad_medida}
//             onChange={handleSelectChange}
//             error={errors.unidad_medida}
//             errorMessage="Debes seleccionar una unidad de medida"
//           />

//           {formData.unidad_medida === "unidades" && (
//             <InputField
//               label="Volumen por unidad"
//               name="volumen_por_unidad"
//               value={formData.volumen_por_unidad || "0"}
//               type="Number"
//               onChange={handleChange}
//               error={errors.volumen_por_unidad}
//             />
//           )}

//           <InputField
//             label="Stock Actual"
//             name="stock_actual"
//             value={formData.stock_actual}
//             type="Number"
//             onChange={handleChange}
//             error={errors.stock_actual}
//           />
//           <InputField
//             label="Stock Minimo"
//             name="stock_minimo"
//             type="Number"
//             value={formData.stock_minimo}
//             onChange={handleChange}
//             error={errors.stock_minimo}
//           />
//           <InputField
//             label="Costo Unitario"
//             name="costo_unitario"
//             type="Number"
//             value={formData.costo_unitario}
//             onChange={handleChange}
//             error={errors.costo_unitario}
//           />
//           <InputField
//             label="Observaciones"
//             name="observaciones"
//             value={formData.observaciones}
//             onChange={handleChange}
//             error={errors.observaciones}
//           />
//           <footer className="flex justify-end space-x-3 mt-6">
//             <BotonRestaurante
//               label="Cancelar"
//               type="button"
//               variacion="claro"
//               onClick={handleCancel}
//             />
//             <BotonRestaurante
//               type="submit"
//               label={ingrediente ? "Actualizar" : "Crear"}
//             />
//           </footer>
//         </form>
//         {loading && <Spinner />}
//       </div>
//     </div>
//   );
// };

// export default FormIngredientes;









// "use client";
// import React, { useState, useEffect } from "react";
// import { ArrowLeft } from "lucide-react";
// import InputField from "@/components/ui/InputField";
// import toast from "react-hot-toast";
// import BotonRestaurante from "@/components/ui/Boton";
// import SimpleSelect from "@/components/ui/SimpleSelect";
// import { useDatosExtraStore } from "@/stores/datosExtraStore";
// import SelectConSearch from "@/components/ui/SelectConSearch";
// import { useIngredientesStore } from "@/stores/ingredientesStore";
// import Spinner from "@/components/feedback/Spinner";

// export type IIngredientesFormData = {
//   id?: string;
//   nombre: string;
//   unidad_medida: string;
//   stock_actual: number;
//   stock_minimo: number;
//   costo_unitario: number;
//   observaciones: string;
// };

// interface ModalFormProps {
//   isOpen: boolean;
//   ingrediente?: IIngredientesFormData;
//   onClose: () => void;
//   // onSave: (data: IIngredientesFormData) => void | Promise<void>;
// }

// interface Errors {
//   nombre: boolean;
//   unidad_medida: boolean;
//   stock_actual: boolean;
//   stock_minimo: boolean;
//   costo_unitario: boolean;
//   observaciones: boolean;
// }

// const FormIngredientes: React.FC<ModalFormProps> = ({
//   isOpen,
//   ingrediente,
//   onClose,
//   // onSave,
// }) => {
//   const { fetchUnidadesDeMedida, unidadesDeMedida } = useDatosExtraStore();
//   const { actualizarIngrediente, crearIngrediente, loading } =
//     useIngredientesStore();
//   const [formData, setFormData] = useState<IIngredientesFormData>({
//     id: "",
//     nombre: "",
//     unidad_medida: "",
//     stock_actual: 0,
//     stock_minimo: 0,
//     costo_unitario: 0,
//     observaciones: "",
//   });
//   const [errors, setErrors] = useState<Errors>({
//     nombre: false,
//     unidad_medida: false,
//     stock_actual: false,
//     stock_minimo: false,
//     costo_unitario: false,
//     observaciones: false,
//   });

//   useEffect(() => {
//     fetchUnidadesDeMedida();
//   }, []);

//   useEffect(() => {
//     if (ingrediente) {
//       setFormData({
//         id: ingrediente?.id,
//         nombre: ingrediente?.nombre,
//         unidad_medida: ingrediente?.unidad_medida,
//         stock_actual: ingrediente?.stock_actual,
//         stock_minimo: ingrediente?.stock_minimo,
//         costo_unitario: ingrediente?.costo_unitario,
//         observaciones: ingrediente?.observaciones,
//       });
//     } else {
//       setFormData({
//         id: "",
//         nombre: "",
//         unidad_medida: "",
//         stock_actual: 0,
//         stock_minimo: 0,
//         costo_unitario: 0,
//         observaciones: "",
//       });
//     }
//     setErrors({
//       nombre: false,
//       unidad_medida: false,
//       stock_actual: false,
//       stock_minimo: false,
//       costo_unitario: false,
//       observaciones: false,
//     });
//   }, [ingrediente]);

//   useEffect(() => {
//     document.body.style.overflow = isOpen ? "hidden" : "auto";
//     return () => {
//       document.body.style.overflow = "auto";
//     };
//   }, [isOpen]);

//   const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const { name, value } = e.target;
//     setFormData((prev) => ({ ...prev, [name]: value }));
//   };

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();

//     // Validación básica
//     const newErrors: Errors = {
//       unidad_medida: formData.unidad_medida === "",
//       nombre: formData.nombre.trim() === "",
//       stock_actual: Number(formData.stock_actual) <= 0,
//       stock_minimo: Number(formData.stock_minimo) <= 0,
//       costo_unitario: Number(formData.costo_unitario) <= 0,
//       observaciones: formData.observaciones.trim() === "",
//     };
//     setErrors(newErrors);

//     if (Object.values(newErrors).some(Boolean)) {
//       toast.error("Por favor completa todos los campos requeridos.");
//       return;
//     }

//     let respuesta = false;
//     if (ingrediente) {
//       respuesta = await actualizarIngrediente(formData);
//     } else {
//       respuesta = await crearIngrediente(formData);
//     }

//     if (respuesta) {
//       handleCancel();
//     } else {
//       return;
//     }
//   };

//   const handleCancel = () => {
//     setFormData({
//       id: "",
//       nombre: "",
//       unidad_medida: "",
//       stock_actual: 0,
//       stock_minimo: 0,
//       costo_unitario: 0,
//       observaciones: "",
//     });
//     onClose();
//   };

//   if (!isOpen) return null;

//   return (
//     <div
//       className="fixed inset-0 backdrop-blur-md bg-white/30 dark:bg-black/20 flex items-center justify-center z-[201] transition-all"
//       onClick={handleCancel}
//     >
//       <div
//         className="bg-white p-6 rounded-2xl shadow-lg w-full max-w-md max-h-[90vh] overflow-y-auto"
//         onClick={(e) => e.stopPropagation()}
//       >
//         <header className="flex items-center justify-between mb-6">
//           <button onClick={handleCancel}>
//             <ArrowLeft className="w-6 h-6 text-gray-600" />
//           </button>
//           <h2 className="text-xl font-semibold text-gray-700">
//             {ingrediente ? "Editar" : "Crear"} Ingrediente
//           </h2>
//           <div className="w-6" />
//         </header>
//         <form onSubmit={handleSubmit} className="space-y-4">
//           <InputField
//             label="Nombre"
//             name="nombre"
//             value={formData.nombre}
//             onChange={handleChange}
//             error={errors.nombre}
//           />

//           <SelectConSearch
//             label="Unidades de Medida"
//             options={unidadesDeMedida}
//             value={formData.unidad_medida}
//             onChange={(value: string) =>
//               setFormData((prev) => ({ ...prev, unidad_medida: value }))
//             }
//             error={errors.unidad_medida}
//             errorMessage="Debes seleccionar un departamento"
//           />

//           <InputField
//             label="Stock Actual"
//             name="stock_actual"
//             value={formData.stock_actual}
//             type="Number"
//             onChange={handleChange}
//             error={errors.stock_actual}
//           />
//           <InputField
//             label="Stock Minimo"
//             name="stock_minimo"
//             type="Number"
//             value={formData.stock_minimo}
//             onChange={handleChange}
//             error={errors.stock_minimo}
//           />
//           <InputField
//             label="Costo Unitario"
//             name="costo_unitario"
//             type="Number"
//             value={formData.costo_unitario}
//             onChange={handleChange}
//             error={errors.costo_unitario}
//           />
//           <InputField
//             label="Observaciones"
//             name="observaciones"
//             value={formData.observaciones}
//             onChange={handleChange}
//             error={errors.observaciones}
//           />
//           <footer className="flex justify-end space-x-3 mt-6">
//             <BotonRestaurante
//               label="Cancelar"
//               type="button"
//               variacion="claro"
//               onClick={handleCancel}
//             />
//             <BotonRestaurante
//               type="submit"
//               label={ingrediente ? "Actualizar" : "Crear"}
//             />
//           </footer>
//         </form>
//         {loading && <Spinner />}
//       </div>
//     </div>
//   );
// };

// export default FormIngredientes;
