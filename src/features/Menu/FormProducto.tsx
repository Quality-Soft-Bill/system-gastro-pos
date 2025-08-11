"use client";
import React, { useState, useEffect } from "react";
import { ArrowLeft, PlusCircle, MinusCircle, X } from "lucide-react";
import InputField from "@/components/ui/InputField";
import toast from "react-hot-toast";
import BotonRestaurante from "@/components/ui/Boton";
import { useCategoriasStore } from "@/stores/categoriasStore";
import { useIngredientesStore } from "@/stores/ingredientesStore";
import SimpleSelect from "@/components/ui/SimpleSelect";
import Checkbox from "@/components/ui/CheckBox";
import InputImagen from "@/components/ui/InputImagen";
import { useSubidaDeImagenes } from "@/stores/subidaDeImagenes";
import { Producto } from "@/types/models";

export type IReceta = {
  ingrediente_id: string;
  cantidad_necesaria: string;
};

export type IFormProducto = {
  id?: string;
  categoria_id: string;
  nombre: string;
  imagen?: File | null;
  descripcion: string;
  precio: string;
  imagen_url?: string;
  activo: boolean;
  receta: IReceta[];
};

interface ModalFormProps {
  isOpen: boolean;
  producto: IFormProducto | null;
  onClose: () => void;
  onSave: (data: IFormProducto) => void | Promise<void>;
}

interface Errors {
  categoria_id: boolean;
  nombre: boolean;
  descripcion: boolean;
  precio: boolean;
  receta: boolean;
}

const FormProducto: React.FC<ModalFormProps> = ({
  isOpen,
  producto,
  onClose,
  onSave,
}) => {
  const { subirImagen } = useSubidaDeImagenes();
  const { fetchCategorias, selectCategorias } = useCategoriasStore();
  const { traerIngredientes, ingredientes } = useIngredientesStore();

  const [formData, setFormData] = useState<IFormProducto>({
    id: "",
    categoria_id: "",
    imagen: null,
    nombre: "",
    descripcion: "",
    precio: "",
    imagen_url: "",
    activo: true,
    receta: [],
  });

  const [errors, setErrors] = useState<Errors>({
    categoria_id: false,
    nombre: false,
    descripcion: false,
    precio: false,
    receta: false,
  });

  useEffect(() => {
    fetchCategorias();
    traerIngredientes();
  }, []);

  useEffect(() => {
    if (producto) {
      setFormData(producto);
    } else {
      setFormData({
        id: "",
        categoria_id: "",
        nombre: "",
        descripcion: "",
        precio: "",
        imagen_url: "",
        activo: true,
        receta: [],
      });
    }
  }, [producto]);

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
    const newErrors: Errors = {
      categoria_id: formData.categoria_id === "",
      nombre: formData.nombre.trim() === "",
      descripcion: formData.descripcion.trim() === "",
      precio: Number(formData.precio) < 0,
      receta: formData.receta.length < 1,
    };
    setErrors(newErrors);
    if (Object.values(newErrors).some(Boolean)) {
      toast.error("Por favor completa todos los campos requeridos.");
      return;
    }

    let imagen_url_subida: string | undefined;

    // 1. Si hay imagen la subimos
    if (formData.imagen) {
      const url = await subirImagen(formData.imagen);
      console.log("La url que devuelve el back: ", url);
      imagen_url_subida = url;
    }

    // 2. Construir datos para crear o actualizar
    const productoData: IFormProducto = {
      nombre: formData.nombre,
      categoria_id: formData.categoria_id,
      id: formData.id,
      receta: formData.receta,
      activo: formData.activo,
      precio: formData.precio,
      imagen_url: imagen_url_subida || formData.imagen_url,
      // imagen_url:
      //   "https://www.saborusa.com/ni/wp-content/uploads/sites/19/2019/11/Calma-tus-antojos-con-deliciosas-y-rapidas-recetas-Foto-destacada.png",

      descripcion: formData.descripcion,
    };

    onSave(productoData);
    setFormData({
      id: "",
      categoria_id: "",
      nombre: "",
      descripcion: "",
      precio: "",
      imagen_url: "",
      activo: true,
      receta: [],
    });
    onClose();
  };

  const handleCancel = () => {
    setFormData({
      id: "",
      categoria_id: "",
      nombre: "",
      descripcion: "",
      precio: "",
      imagen_url: "",
      activo: true,
      receta: [],
    });
    onClose();
  };

  // === Receta: funciones dinámicas ===
  const updateReceta = (idx: number, updated: Partial<IReceta>) => {
    const newReceta = [...formData.receta];
    newReceta[idx] = { ...newReceta[idx], ...updated };
    setFormData((prev) => ({ ...prev, receta: newReceta }));
  };

  const addIngrediente = () => {
    setFormData((prev) => ({
      ...prev,
      receta: [
        ...prev.receta,
        {
          ingrediente_id: "5b055b72-349b-4faf-939b-3b7f2e74e74d",
          cantidad_necesaria: "1",
        },
      ],
    }));
  };

  const removeIngrediente = (idx: number) => {
    const newReceta = [...formData.receta];
    newReceta.splice(idx, 1);
    setFormData((prev) => ({ ...prev, receta: newReceta }));
  };

  const incCantidad = (idx: number) => {
    const cantidad = parseFloat(formData.receta[idx].cantidad_necesaria || "0");
    updateReceta(idx, { cantidad_necesaria: (cantidad + 1).toString() });
  };

  const decCantidad = (idx: number) => {
    const cantidad = parseFloat(formData.receta[idx].cantidad_necesaria || "0");
    if (cantidad > 0) {
      updateReceta(idx, { cantidad_necesaria: (cantidad - 1).toString() });
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 backdrop-blur-md bg-white/30 dark:bg-black/20 flex items-center justify-center z-[201] transition-all"
      onClick={handleCancel}
    >
      <div
        className="bg-white p-6 rounded-2xl shadow-lg w-full max-w-xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-center justify-between mb-6">
          <button onClick={handleCancel}>
            <ArrowLeft className="w-6 h-6 text-gray-600" />
          </button>
          <h2 className="text-xl font-semibold text-gray-700">
            {producto ? "Editar" : "Crear"} Producto
          </h2>
          <div className="w-6" />
        </header>

        <form
          onSubmit={handleSubmit}
          className="space-y-4"
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault(); // 🚫 Evita el submit
            }
          }}
        >
          <SimpleSelect
            label="Categoría"
            options={selectCategorias || []}
            placeholder="Seleccione una categoría"
            value={formData.categoria_id}
            onChange={(value: string) =>
              setFormData((prev) => ({ ...prev, categoria_id: value }))
            }
            error={errors.categoria_id}
          />

          <InputField
            label="Nombre"
            name="nombre"
            value={formData.nombre}
            onChange={handleChange}
            error={errors.nombre}
          />
          <InputField
            label="Descripción"
            name="descripcion"
            value={formData.descripcion}
            onChange={handleChange}
            error={errors.descripcion}
          />
          <InputField
            label="Precio"
            name="precio"
            type="number"
            value={formData.precio}
            onChange={handleChange}
            error={errors.precio}
          />

          {/* === Receta === */}
          <div className="bg-gray-50 p-6 rounded-2xl shadow-inner space-y-4">
            <h3 className="text-xl font-semibold">Receta</h3>

            {formData.receta.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center gap-3 bg-white p-3 rounded-xl shadow-sm"
              >
                <SimpleSelect
                  label="Ingrediente"
                  options={ingredientes}
                  value={item.ingrediente_id}
                  onChange={(val) => {
                    const yaExiste = formData.receta.some(
                      (r, i) => r.ingrediente_id === val && i !== idx
                    );
                    if (yaExiste) {
                      toast.error("Este ingrediente ya está en la receta.");
                      return;
                    }
                    updateReceta(idx, { ingrediente_id: val });
                  }}
                  placeholder="Selecciona ingrediente"
                />

                <div className="flex items-center gap-1 mt-4">
                  <button type="button" onClick={() => decCantidad(idx)}>
                    <MinusCircle className="text-[#ed4e05] text-xm" />
                  </button>
                  <input
                    type="number"
                    min="0"
                    value={item.cantidad_necesaria}
                    onChange={(e) =>
                      updateReceta(idx, {
                        cantidad_necesaria: e.target.value,
                      })
                    }
                    className="w-20 text-center border rounded-[25px] border-[#ed4e05] px-2 py-1"
                  />
                  <button type="button" onClick={() => incCantidad(idx)}>
                    <PlusCircle className="text-[#ed4e05]" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => removeIngrediente(idx)}
                  className="text-[#ed4e05] mt-4"
                >
                  <X />
                </button>
              </div>
            ))}

            <button
              type="button"
              onClick={addIngrediente}
              className="flex items-center gap-2 text-[#ed4e05] "
            >
              <PlusCircle /> Añadir ingrediente
            </button>
          </div>

          <InputImagen
            setArchivo={(value) => {
              setFormData((prev) => ({
                ...prev,
                imagen: value,
              }));
            }}
          />

          <Checkbox
            label="Activo"
            checked={formData.activo}
            onChange={(value: boolean) =>
              setFormData((prev) => ({ ...prev, activo: value }))
            }
          />
          <footer className="flex justify-end space-x-3 mt-6">
            <BotonRestaurante
              label="Cancelar"
              variacion="claro"
              onClick={handleCancel}
            />
            <BotonRestaurante
              type="submit"
              label={producto ? "Actualizar" : "Crear"}
            />
          </footer>
        </form>
      </div>
    </div>
  );
};

export default FormProducto;
