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
import { Producto, useProductosStore } from "@/stores/productosStore";
import Spinner from "@/components/feedback/Spinner";
import SelectConSearch from "@/components/ui/SelectConSearch";
import Tabs, { Tab } from "@/components/ui/Tabs";
import Modal from "@/components/modals/Modal";

export type IReceta = {
  ingrediente_id: string;
  cantidad_necesaria: string;
};

export type IFormProductoSimple = {
  id?: string;
  categoria_id: string;
  nombre: string;
  imagen?: File | null;
  descripcion: string;
  precio: string;
  imagen_url?: string;
  activo: boolean;
  iva?: boolean;
  ic?: boolean;
  inc?: boolean;
  codigo_barras?: string;
  codigosAlternativos?: { codigo_barras_alternativo: string }[];
  receta: IReceta[];
  tipo: "simple";
};

export type IOpcionValor = {
  id?: string;
  nombre: string;
  precio: string;
  receta: IReceta[];
};

export type IOpcion = {
  id?: string;
  nombre: string;
  es_multiple: boolean;
  valores: IOpcionValor[];
};

export type IFormProductoConfigurable = {
  id?: string;
  categoria_id: string;
  nombre: string;
  imagen?: File | null;
  descripcion: string;
  precio_base: string;
  imagen_url?: string;
  activo: boolean;
  iva?: boolean;
  ic?: boolean;
  inc?: boolean;
  codigo_barras?: string;
  codigosAlternativos?: { codigo_barras_alternativo: string }[];
  opciones: IOpcion[];
  tipo: "configurable";
};

export type IFormProducto = IFormProductoSimple | IFormProductoConfigurable;

//Para arreglar la forma en la que se traen los datos del back
const mapProductoFromBack = (productoBack: any): IFormProducto => {
  const esSimple = !productoBack.opciones; // si no tiene opciones, asumimos simple
  if (esSimple) {
    return {
      id: productoBack.id,
      categoria_id: productoBack.categoria_id,
      nombre: productoBack.nombre,
      descripcion: productoBack.descripcion,
      precio: productoBack.precio ?? "",
      imagen: null,
      imagen_url: productoBack.imagen_url ?? "",
      activo: productoBack.activo,
      iva: productoBack.iva,
      ic: productoBack.ic,
      inc: productoBack.inc,
      codigo_barras: productoBack.codigo_barras ?? "",
      codigosAlternativos: productoBack.codigosAlternativos ?? [],
      receta: productoBack.receta ?? [],
      tipo: "simple",
    };
  } else {
    return {
      id: productoBack.id,
      categoria_id: productoBack.categoria_id,
      nombre: productoBack.nombre,
      descripcion: productoBack.descripcion,
      precio_base: productoBack.precio_base ?? "",
      imagen: null,
      imagen_url: productoBack.imagen_url ?? "",
      activo: productoBack.activo,
      iva: productoBack.iva,
      ic: productoBack.ic,
      inc: productoBack.inc,
      codigo_barras: productoBack.codigo_barras ?? "",
      codigosAlternativos: productoBack.codigosAlternativos ?? [],
      opciones: (productoBack.opciones ?? []).map((op: any) => ({
        id: op.id,
        nombre: op.nombre,
        es_multiple: op.es_multiple,
        valores: (op.valores ?? []).map((val: any) => ({
          id: val.id,
          nombre: val.nombre,
          precio: val.precios?.[0]?.precio ?? "",
          receta: (val.ingredientes ?? []).map((ing: any) => ({
            ingrediente_id: ing.ingrediente_id,
            cantidad_necesaria: ing.cantidad,
          })),
        })),
      })),
      tipo: "configurable",
    };
  }
};

interface ModalFormProps {
  isOpen: boolean;
  producto: Producto | null;
  onClose: () => void;
}

const FormProducto: React.FC<ModalFormProps> = ({
  isOpen,
  producto,
  onClose,
}) => {
  const { subirImagen } = useSubidaDeImagenes();
  const { crearProducto, actualizarProducto, loading } = useProductosStore();
  const { crearIngrediente, loading: loadingIngrediente } =
    useIngredientesStore();
  const { fetchCategorias, selectCategorias } = useCategoriasStore();
  const { traerIngredientes, ingredientes } = useIngredientesStore();

  const [tipoProducto, setTipoProducto] = useState<"SIMPLE" | "CONFIGURABLE">(
    "SIMPLE"
  );

  // Estado para controlar el tab activo
  const [activeTab, setActiveTab] = useState<string>("basica");

  const [formDataSimple, setFormDataSimple] = useState<IFormProductoSimple>({
    id: "",
    categoria_id: "",
    imagen: null,
    nombre: "",
    descripcion: "",
    precio: "",
    imagen_url: "",
    activo: true,
    iva: false,
    ic: false,
    inc: false,
    codigo_barras: "",
    codigosAlternativos: [],
    receta: [],
    tipo: "simple",
  });

  const [formDataConfigurable, setFormDataConfigurable] =
    useState<IFormProductoConfigurable>({
      id: "",
      categoria_id: "",
      imagen: null,
      nombre: "",
      descripcion: "",
      precio_base: "",
      imagen_url: "",
      activo: true,
      iva: false,
      ic: false,
      inc: false,
      codigo_barras: "",
      codigosAlternativos: [],
      opciones: [
        {
          nombre: "Tamaño",
          es_multiple: false,
          valores: [],
        },
        {
          nombre: "Sabores",
          es_multiple: true,
          valores: [],
        },
      ],
      tipo: "configurable",
    });

  const [errors, setErrors] = useState({
    categoria_id: false,
    nombre: false,
    descripcion: false,
    precio: false,
    receta: false,
    opciones: false,
  });

  useEffect(() => {
    fetchCategorias();
    traerIngredientes();
  }, []);

  useEffect(() => {
    if (producto) {
      const esConfigurable =
        !!producto.opciones && producto.opciones.length > 0;

      if (esConfigurable) {
        setTipoProducto("CONFIGURABLE");
        setFormDataConfigurable(
          mapProductoFromBack(producto) as IFormProductoConfigurable
        );
        // Reset form simple
        setFormDataSimple({
          id: "",
          categoria_id: "",
          imagen: null,
          nombre: "",
          descripcion: "",
          precio: "",
          imagen_url: "",
          activo: true,
          iva: false,
          ic: false,
          inc: false,
          codigo_barras: "",
          codigosAlternativos: [],
          receta: [],
          tipo: "simple",
        });
      } else {
        setTipoProducto("SIMPLE");
        setFormDataSimple(mapProductoFromBack(producto) as IFormProductoSimple);
        // Reset form configurable
        setFormDataConfigurable({
          id: "",
          categoria_id: "",
          imagen: null,
          nombre: "",
          descripcion: "",
          precio_base: "",
          imagen_url: "",
          activo: true,
          iva: false,
          ic: false,
          inc: false,
          codigo_barras: "",
          codigosAlternativos: [],
          opciones: [],
          tipo: "configurable",
        });
      }
    } else {
      // Default si no hay producto
      setTipoProducto("SIMPLE");
      setFormDataSimple({
        id: "",
        categoria_id: "",
        imagen: null,
        nombre: "",
        descripcion: "",
        precio: "",
        imagen_url: "",
        activo: true,
        iva: false,
        ic: false,
        inc: false,
        codigo_barras: "",
        codigosAlternativos: [],
        receta: [],
        tipo: "simple",
      });
      setFormDataConfigurable({
        id: "",
        categoria_id: "",
        imagen: null,
        nombre: "",
        descripcion: "",
        precio_base: "",
        imagen_url: "",
        activo: true,
        iva: false,
        ic: false,
        inc: false,
        codigo_barras: "",
        codigosAlternativos: [],
        opciones: [
          {
            nombre: "Tamaño",
            es_multiple: false,
            valores: [],
          },
          {
            nombre: "Sabores",
            es_multiple: true,
            valores: [],
          },
        ],
        tipo: "configurable",
      });
    }
  }, [producto]);

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "auto";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    let newErrors: any = {
      categoria_id: false,
      nombre: false,
      descripcion: false,
      precio: false,
      receta: false,
      opciones: false,
    };

    let productoData: IFormProducto;

    if (tipoProducto === "SIMPLE") {
      newErrors = {
        ...newErrors,
        categoria_id: formDataSimple.categoria_id === "",
        nombre: formDataSimple.nombre.trim() === "",
        descripcion: formDataSimple.descripcion.trim() === "",
        precio: Number(formDataSimple.precio) < 0,
        receta: formDataSimple.receta.length < 1,
      };
      productoData = formDataSimple;
    } else {
      newErrors = {
        ...newErrors,
        categoria_id: formDataConfigurable.categoria_id === "",
        nombre: formDataConfigurable.nombre?.trim() === "",
        descripcion: formDataConfigurable.descripcion?.trim() === "",
        opciones:
          formDataConfigurable.opciones?.length === 0 ||
          formDataConfigurable.opciones?.some(
            (op) =>
              op.nombre?.trim() === "" ||
              op.valores?.length === 0 ||
              op.valores?.some(
                (val) =>
                  val.nombre?.trim() === "" ||
                  val.precio?.trim() === "" ||
                  Number(val.precio) < 0
              )
          ),
      };
      productoData = formDataConfigurable;
    }

    setErrors(newErrors);
    if (Object.values(newErrors).some(Boolean)) {
      toast.error("Por favor completa todos los campos requeridos.");
      return;
    }

    if (tipoProducto === "SIMPLE") {
      const ids = formDataSimple.receta.map((r) => r.ingrediente_id);
      const tieneDuplicados = ids.some(
        (id, idx) => ids.indexOf(id) !== idx && id !== ""
      );
      if (tieneDuplicados) {
        toast.error("No puedes agregar ingredientes duplicados en la receta.");
        return;
      }
    }

    // Validar código de barras
    const validateCodigoBarras = (codigo: string): boolean => {
      if (!codigo || codigo.trim() === "") return true; // Opcional
      const regex = /^[a-zA-Z0-9\-]{1,100}$/;
      return regex.test(codigo);
    };

    const currentData = tipoProducto === "SIMPLE" ? formDataSimple : formDataConfigurable;
    
    if (currentData.codigo_barras && !validateCodigoBarras(currentData.codigo_barras)) {
      toast.error("El código de barras solo puede contener letras, números y guiones (máx. 100 caracteres).");
      return;
    }

    // Validar códigos alternativos
    const codigosAlternativos = currentData.codigosAlternativos ?? [];
    for (const codigo of codigosAlternativos) {
      if (!validateCodigoBarras(codigo.codigo_barras_alternativo)) {
        toast.error("Los códigos alternativos solo pueden contener letras, números y guiones (máx. 100 caracteres).");
        return;
      }
    }

    // Validar duplicados en códigos alternativos
    const codigosValidos = codigosAlternativos.filter(c => c.codigo_barras_alternativo.trim() !== "");
    const tieneDuplicadosCodigos = codigosValidos.some((c, idx) => 
      codigosValidos.findIndex(x => x.codigo_barras_alternativo === c.codigo_barras_alternativo) !== idx
    );
    if (tieneDuplicadosCodigos) {
      toast.error("No puedes agregar códigos de barras alternativos duplicados.");
      return;
    }

    let imagen_url_subida: string | undefined;
    const imagenAsubir =
      tipoProducto === "SIMPLE"
        ? formDataSimple.imagen
        : formDataConfigurable.imagen;
    if (imagenAsubir) {
      const url = await subirImagen(imagenAsubir);
      imagen_url_subida = url;
    }

    let finalData: IFormProducto;

    if (tipoProducto === "SIMPLE") {
      finalData = { ...formDataSimple };
    } else {
      finalData = { ...formDataConfigurable };
    }

    finalData.imagen_url = imagen_url_subida || finalData.imagen_url;

    if (finalData.imagen) {
      delete finalData.imagen;
    }

    let respuesta = false;
    if (producto) {
      respuesta = await actualizarProducto(finalData);
    } else {
      respuesta = await crearProducto(finalData);
    }

    if (respuesta) {
      handleCancel();
    } else {
      return;
    }
  };

  const handleSimpleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormDataSimple((prev) => ({ ...prev, [name]: value }));
  };

  const handleConfigurableChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormDataConfigurable((prev) => ({ ...prev, [name]: value }));
  };

  const handleCheckboxChange = (value: boolean) => {
    if (tipoProducto === "SIMPLE") {
      setFormDataSimple((prev) => ({ ...prev, activo: value }));
    } else {
      setFormDataConfigurable((prev) => ({ ...prev, activo: value }));
    }
  };

  const handleCategoriaChange = (value: string) => {
    if (tipoProducto === "SIMPLE") {
      setFormDataSimple((prev) => ({ ...prev, categoria_id: value }));
    } else {
      setFormDataConfigurable((prev) => ({ ...prev, categoria_id: value }));
    }
  };

  // Funciones para producto simple (receta)
  const updateReceta = (idx: number, updated: Partial<IReceta>) => {
    setFormDataSimple((prev) => {
      const newReceta = [...prev.receta];
      newReceta[idx] = { ...newReceta[idx], ...updated };
      return { ...prev, receta: newReceta };
    });
  };

  const addIngrediente = () => {
    setFormDataSimple((prev) => {
      const nuevaReceta = [
        ...(prev.receta ?? []),
        {
          ingrediente_id: ingredientes[0]?.id || "",
          cantidad_necesaria: "1",
        },
      ];

      return { ...prev, receta: nuevaReceta };
    });
  };

  const removeIngrediente = (idx: number) => {
    setFormDataSimple((prev) => {
      const newReceta = [...prev.receta];
      newReceta.splice(idx, 1);
      return { ...prev, receta: newReceta };
    });
  };

  const incCantidad = (idx: number) => {
    const cantidad = parseFloat(
      formDataSimple.receta[idx].cantidad_necesaria || "0"
    );
    updateReceta(idx, { cantidad_necesaria: (cantidad + 1).toString() });
  };

  const decCantidad = (idx: number) => {
    const cantidad = parseFloat(
      formDataSimple.receta[idx].cantidad_necesaria || "0"
    );
    if (cantidad > 0) {
      updateReceta(idx, { cantidad_necesaria: (cantidad - 1).toString() });
    }
  };

  // Funciones para códigos de barras alternativos
  const addCodigoAlternativo = () => {
    if (tipoProducto === "SIMPLE") {
      setFormDataSimple((prev) => ({
        ...prev,
        codigosAlternativos: [
          ...(prev.codigosAlternativos ?? []),
          { codigo_barras_alternativo: "" },
        ],
      }));
    } else {
      setFormDataConfigurable((prev) => ({
        ...prev,
        codigosAlternativos: [
          ...(prev.codigosAlternativos ?? []),
          { codigo_barras_alternativo: "" },
        ],
      }));
    }
  };

  const removeCodigoAlternativo = (idx: number) => {
    if (tipoProducto === "SIMPLE") {
      setFormDataSimple((prev) => {
        const newCodigos = [...(prev.codigosAlternativos ?? [])];
        newCodigos.splice(idx, 1);
        return { ...prev, codigosAlternativos: newCodigos };
      });
    } else {
      setFormDataConfigurable((prev) => {
        const newCodigos = [...(prev.codigosAlternativos ?? [])];
        newCodigos.splice(idx, 1);
        return { ...prev, codigosAlternativos: newCodigos };
      });
    }
  };

  const updateCodigoAlternativo = (idx: number, valor: string) => {
    if (tipoProducto === "SIMPLE") {
      setFormDataSimple((prev) => {
        const newCodigos = [...(prev.codigosAlternativos ?? [])];
        newCodigos[idx] = { codigo_barras_alternativo: valor };
        return { ...prev, codigosAlternativos: newCodigos };
      });
    } else {
      setFormDataConfigurable((prev) => {
        const newCodigos = [...(prev.codigosAlternativos ?? [])];
        newCodigos[idx] = { codigo_barras_alternativo: valor };
        return { ...prev, codigosAlternativos: newCodigos };
      });
    }
  };

  const handleOpcionChange = (
    opcionIndex: number,
    updated: Partial<IOpcion>
  ) => {
    setFormDataConfigurable((prev) => {
      const newOpciones = [...prev.opciones];
      newOpciones[opcionIndex] = { ...newOpciones[opcionIndex], ...updated };
      return { ...prev, opciones: newOpciones };
    });
  };

  const addValor = (opcionIndex: number) => {
    setFormDataConfigurable((prev) => {
      const newOpciones = [...prev.opciones];
      const opcionActual = { ...newOpciones[opcionIndex] };

      opcionActual.valores = [
        ...opcionActual.valores,
        { nombre: "", precio: "", receta: [] },
      ];

      newOpciones[opcionIndex] = opcionActual;

      return { ...prev, opciones: newOpciones };
    });
  };

  const removeValor = (opcionIndex: number, valorIndex: number) => {
    setFormDataConfigurable((prev) => {
      const newOpciones = [...prev.opciones];
      newOpciones[opcionIndex].valores.splice(valorIndex, 1);
      return { ...prev, opciones: newOpciones };
    });
  };

  const handleValorChange = (
    opcionIndex: number,
    valorIndex: number,
    updated: Partial<IOpcionValor>
  ) => {
    setFormDataConfigurable((prev) => {
      const newOpciones = [...prev.opciones];
      newOpciones[opcionIndex].valores[valorIndex] = {
        ...newOpciones[opcionIndex].valores[valorIndex],
        ...updated,
      };
      return { ...prev, opciones: newOpciones };
    });
  };

  // CORREGIDO: Se protege el array `receta` para evitar errores
  const addReceta = (opcionIndex: number, valorIndex: number) => {
    setFormDataConfigurable((prev) => {
      const newOpciones = [...prev.opciones];
      const opcionActual = { ...newOpciones[opcionIndex] };
      const valoresActualizados = [...opcionActual.valores];

      const valorActual = { ...valoresActualizados[valorIndex] };
      valorActual.receta = [
        ...valorActual.receta,
        { ingrediente_id: "", cantidad_necesaria: "" },
      ];

      valoresActualizados[valorIndex] = valorActual;
      opcionActual.valores = valoresActualizados;
      newOpciones[opcionIndex] = opcionActual;

      return { ...prev, opciones: newOpciones };
    });
  };

  const removeReceta = (
    opcionIndex: number,
    valorIndex: number,
    recetaIndex: number
  ) => {
    setFormDataConfigurable((prev) => {
      const newOpciones = [...prev.opciones];
      newOpciones[opcionIndex].valores[valorIndex].receta.splice(
        recetaIndex,
        1
      );
      return { ...prev, opciones: newOpciones };
    });
  };

  const handleRecetaChange = (
    opcionIndex: number,
    valorIndex: number,
    recetaIndex: number,
    updated: Partial<IReceta>
  ) => {
    setFormDataConfigurable((prev) => {
      const newOpciones = [...prev.opciones];
      newOpciones[opcionIndex].valores[valorIndex].receta[recetaIndex] = {
        ...newOpciones[opcionIndex].valores[valorIndex].receta[recetaIndex],
        ...updated,
      };
      return { ...prev, opciones: newOpciones };
    });
  };

  const handleCancel = () => {
    resetForm();
    onClose();
  };

  //Para eliminar todo lo del form:
  const resetForm = () => {
    setFormDataSimple({
      id: "",
      categoria_id: "",
      imagen: null,
      nombre: "",
      descripcion: "",
      precio: "",
      imagen_url: "",
      activo: true,
      iva: false,
      ic: false,
      inc: false,
      codigo_barras: "",
      codigosAlternativos: [],
      receta: [],
      tipo: "simple",
    });

    setFormDataConfigurable({
      id: "",
      categoria_id: "",
      imagen: null,
      nombre: "",
      descripcion: "",
      precio_base: "",
      imagen_url: "",
      activo: true,
      iva: false,
      ic: false,
      inc: false,
      codigo_barras: "",
      codigosAlternativos: [],
      opciones: [
        { nombre: "Tamaño", es_multiple: false, valores: [] },
        { nombre: "Sabores", es_multiple: true, valores: [] },
      ],
      tipo: "configurable",
    });

    setTipoProducto("SIMPLE");
  };

  const resetErrors = () =>
    setErrors({
      categoria_id: false,
      nombre: false,
      descripcion: false,
      precio: false,
      receta: false,
      opciones: false,
    });

  const softReset = () => {
    resetErrors();
    onClose();
  };

  const currentFormData =
    tipoProducto === "SIMPLE" ? formDataSimple : formDataConfigurable;

  // Custom header con botón de volver
  const customHeader = (
    <header className="flex items-center justify-between mb-6">
      <button 
        onClick={softReset} 
        aria-label="Volver" 
        title="Volver"
        className="transition-colors cursor-pointer hover:text-orange-500"
      >
        <ArrowLeft className="w-6 h-6 text-gray-600 hover:text-orange-500 transition-colors" />
      </button>
      <h2 className="text-xl font-semibold text-gray-700">
        {producto ? "Editar" : "Crear"} Producto
      </h2>
      <div className="w-6" />
    </header>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={softReset}
      title={producto ? "Editar Producto" : "Crear Producto"}
      customHeader={customHeader}
      maxWidth="max-w-xl"
      maxHeight="max-h-[90vh]"
    >
      <div className="flex flex-col">
        {/* Tabs de navegación */}
        <Tabs
          tabs={[
            { id: "basica", label: "Información Básica" },
            { id: "codigos", label: "Códigos de Barras" },
            { id: "receta", label: "Receta e Imagen" },
          ]}
          activeTab={activeTab}
          onChange={setActiveTab}
        />

        <form onSubmit={handleSubmit} className="flex flex-col flex-1">
          {/* Contenedor de tabs con altura fija */}
          <div className="min-h-[450px] overflow-y-auto flex-shrink-0">
            {activeTab === "basica" && (
            <div className="space-y-4">
              <SimpleSelect
                label="Categoría"
                options={selectCategorias || []}
                placeholder="Seleccione una categoría"
                value={currentFormData.categoria_id ?? ""}
                onChange={handleCategoriaChange}
                error={errors.categoria_id}
              />

              <InputField
                label="Nombre"
                name="nombre"
                value={currentFormData.nombre ?? ""}
                onChange={
                  tipoProducto === "SIMPLE"
                    ? handleSimpleChange
                    : handleConfigurableChange
                }
                error={errors.nombre}
              />

              <InputField
                label="Descripción"
                name="descripcion"
                value={currentFormData.descripcion ?? ""}
                onChange={
                  tipoProducto === "SIMPLE"
                    ? handleSimpleChange
                    : handleConfigurableChange
                }
                error={errors.descripcion}
              />

              {tipoProducto === "SIMPLE" ? (
                <InputField
                  label="Precio"
                  name="precio"
                  type="number"
                  value={formDataSimple.precio ?? ""}
                  onChange={handleSimpleChange}
                  error={errors.precio}
                />
              ) : (
                <InputField
                  label="Precio Base"
                  name="precio_base"
                  type="number"
                  value={formDataConfigurable.precio_base ?? ""}
                  onChange={handleConfigurableChange}
                  error={errors.precio}
                />
              )}

              <Checkbox
                label="Activo"
                checked={currentFormData.activo}
                onChange={handleCheckboxChange}
              />
            </div>
          )}

          {activeTab === "codigos" && (
            <div className="space-y-4">
              {/* Código de Barras Principal */}
              <InputField
                label="Código de Barras Principal (Opcional)"
                name="codigo_barras"
                value={
                  tipoProducto === "SIMPLE"
                    ? formDataSimple.codigo_barras ?? ""
                    : formDataConfigurable.codigo_barras ?? ""
                }
                onChange={
                  tipoProducto === "SIMPLE"
                    ? handleSimpleChange
                    : handleConfigurableChange
                }
                placeholder="Ej: 7501234567890"
                max="100"
              />

              {/* Códigos Alternativos */}
              <div className="bg-gray-50 p-6 rounded-2xl shadow-inner space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-xl font-semibold text-gray-700">
                    Códigos Alternativos (Opcional)
                  </h3>
                  <span className="text-sm text-gray-500">
                    {tipoProducto === "SIMPLE"
                      ? formDataSimple.codigosAlternativos?.length ?? 0
                      : formDataConfigurable.codigosAlternativos?.length ?? 0}{" "}
                    códigos
                  </span>
                </div>
                {(tipoProducto === "SIMPLE"
                  ? formDataSimple.codigosAlternativos
                  : formDataConfigurable.codigosAlternativos
                )?.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-3 bg-white p-3 rounded-xl shadow-sm"
                  >
                    <input
                      type="text"
                      value={item.codigo_barras_alternativo}
                      onChange={(e) =>
                        updateCodigoAlternativo(idx, e.target.value)
                      }
                      placeholder="Ej: ALT001"
                      maxLength={100}
                      className="flex-1 border border-gray-300 rounded-full px-4 py-2 text-sm text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-300"
                      aria-label="Código de barras alternativo"
                    />
                    <button
                      type="button"
                      onClick={() => removeCodigoAlternativo(idx)}
                      className="text-[#ed4e05] hover:text-[#d44404] transition-colors"
                      title="Eliminar código"
                      aria-label="Eliminar código alternativo"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={addCodigoAlternativo}
                  className="flex items-center gap-2 text-[#ed4e05] hover:text-[#d44404] transition-colors font-medium"
                >
                  <PlusCircle className="w-4 h-4" /> Añadir código alternativo
                </button>
              </div>
            </div>
          )}

          {activeTab === "receta" && tipoProducto === "SIMPLE" && (
            <div className="space-y-4">
              {/* Receta para Producto Simple */}
              <div className="bg-gray-50 p-6 rounded-2xl shadow-inner space-y-4">
                <h3 className="text-xl font-semibold text-gray-700">Receta</h3>
                <h3 className="text-l font-light text-gray-600">
                  Ingredientes:
                </h3>
                {formDataSimple.receta?.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-3 bg-white p-3 rounded-xl shadow-sm"
                  >
                    {loadingIngrediente ? (
                      "Cargando..."
                    ) : (
                      <SelectConSearch
                        options={ingredientes}
                        value={item.ingrediente_id ?? ""}
                        onChange={(val) =>
                          updateReceta(idx, { ingrediente_id: val })
                        }
                        onCreate={async (nuevo) => {
                          const creado = await crearIngrediente({
                            nombre: nuevo,
                            unidad_medida: "kilogramos",
                            stock_actual: 10,
                            stock_minimo: 1,
                            costo_unitario: 1,
                            observaciones:
                              "ESTE INGREDIENTE SE CREÓ AUTOMÁTICAMENTE",
                          });

                          if (creado === null) return;

                          updateReceta(idx, { ingrediente_id: creado.id });
                        }}
                        placeholder="Selecciona ingrediente"
                      />
                    )}
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => decCantidad(idx)}
                        aria-label="Decrementar cantidad"
                        title="Decrementar"
                      >
                        <MinusCircle className="text-[#ed4e05] text-xm" />
                      </button>
                      <input
                        type="number"
                        min="0"
                        value={item.cantidad_necesaria ?? ""}
                        onChange={(e) =>
                          updateReceta(idx, {
                            cantidad_necesaria: e.target.value,
                          })
                        }
                        className="w-20 text-center border rounded-[25px] border-[#ed4e05] px-2 py-1 text-gray-700"
                        aria-label="Cantidad necesaria"
                      />
                      <button
                        type="button"
                        onClick={() => incCantidad(idx)}
                        aria-label="Incrementar cantidad"
                        title="Incrementar"
                      >
                        <PlusCircle className="text-[#ed4e05]" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeIngrediente(idx)}
                      className="text-[#ed4e05]"
                      aria-label="Eliminar ingrediente"
                      title="Eliminar"
                    >
                      <X />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={addIngrediente}
                  className="flex items-center gap-2 text-[#ed4e05] hover:text-[#d44404] transition-colors font-medium"
                >
                  <PlusCircle /> Añadir ingrediente
                </button>
              </div>

              {/* Imagen */}
              <InputImagen
                imagenUrl={formDataSimple.imagen_url}
                setArchivo={(value) => {
                  setFormDataSimple((prev) => ({ ...prev, imagen: value }));
                }}
              />
            </div>
          )}

          {activeTab === "receta" && tipoProducto === "CONFIGURABLE" && (
            <div className="space-y-4">
              {/* Opciones para Producto Configurable */}
              {formDataConfigurable.opciones?.map((opcion, opcionIndex) => (
                <div
                  key={opcionIndex}
                  className="bg-white p-4 rounded-xl shadow space-y-3"
                >
                  <div className="flex justify-between items-center">
                    <h4 className="font-medium text-gray-700">
                      {opcion.nombre}
                    </h4>
                  </div>

                  {opcion.nombre === "Sabores" && (
                    <Checkbox
                      label="¿Puede el cliente elegir varios sabores?"
                      checked={opcion.es_multiple}
                      onChange={(value) =>
                        handleOpcionChange(opcionIndex, { es_multiple: value })
                      }
                    />
                  )}
                  <div className="bg-gray-100 p-4 rounded-xl space-y-3">
                    <h5 className="font-semibold text-gray-600">
                      Opciones de {opcion.nombre || "la opción"}
                    </h5>

                    {opcion.valores?.map((valor, valorIndex) => (
                      <div
                        key={valorIndex}
                        className="bg-white p-3 rounded-lg shadow-sm"
                      >
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => removeValor(opcionIndex, valorIndex)}
                            className="text-red-500 hover:text-red-700"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                        <InputField
                          label="Nombre"
                          value={valor.nombre ?? ""}
                          onChange={(e) =>
                            handleValorChange(opcionIndex, valorIndex, {
                              nombre: e.target.value,
                            })
                          }
                          placeholder="Ej. Personal"
                        />
                        <InputField
                          label={
                            opcion.nombre === "Sabores"
                              ? "Precio adicional"
                              : "Precio"
                          }
                          type="number"
                          value={valor.precio ?? ""}
                          onChange={(e) =>
                            handleValorChange(opcionIndex, valorIndex, {
                              precio: e.target.value,
                            })
                          }
                          placeholder="0.00"
                        />
                        <div className="bg-gray-50 p-4 rounded-xl mt-3">
                          <h6 className="font-medium text-gray-700">
                            Receta para {valor.nombre || "este valor"}
                          </h6>
                          {valor.receta?.map((recetaItem, recetaIndex) => (
                            <div
                              key={recetaIndex}
                              className="flex items-center gap-3 bg-white p-2 rounded-xl shadow-sm my-2"
                            >
                              <SimpleSelect
                                label="Ingrediente"
                                options={ingredientes}
                                value={recetaItem.ingrediente_id ?? ""}
                                onChange={(val) =>
                                  handleRecetaChange(
                                    opcionIndex,
                                    valorIndex,
                                    recetaIndex,
                                    { ingrediente_id: val }
                                  )
                                }
                                placeholder="Selecciona ingrediente"
                              />
                              <InputField
                                label="Cantidad"
                                type="number"
                                value={recetaItem.cantidad_necesaria ?? ""}
                                onChange={(e) =>
                                  handleRecetaChange(
                                    opcionIndex,
                                    valorIndex,
                                    recetaIndex,
                                    { cantidad_necesaria: e.target.value }
                                  )
                                }
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  removeReceta(
                                    opcionIndex,
                                    valorIndex,
                                    recetaIndex
                                  )
                                }
                                className="text-red-500 mt-4"
                              >
                                <X />
                              </button>
                            </div>
                          ))}
                          <button
                            type="button"
                            onClick={() => addReceta(opcionIndex, valorIndex)}
                            className="flex items-center gap-2 text-[#ed4e05] mt-2"
                            aria-label="Añadir ingrediente"
                          >
                            <PlusCircle className="w-4 h-4" /> Añadir
                            ingrediente
                          </button>
                        </div>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => addValor(opcionIndex)}
                      className="w-full flex items-center justify-center gap-2 text-[#ed4e05] border border-[#ed4e05] rounded-full py-2 hover:bg-[#ed4e05] hover:text-white transition-colors"
                    >
                      <PlusCircle /> Añadir Opcion
                    </button>
                  </div>
                </div>
              ))}

              {/* Imagen para Producto Configurable */}
              <InputImagen
                imagenUrl={formDataConfigurable.imagen_url}
                setArchivo={(value) => {
                  setFormDataConfigurable((prev) => ({ ...prev, imagen: value }));
                }}
              />
            </div>
          )}
          </div>

          {/* Footer con botones siempre en la misma posición */}
          <footer className="flex justify-end space-x-3 mt-6 pt-4 border-t border-gray-200">
            <BotonRestaurante
              label="Cancelar"
              type="button"
              variacion="claro"
              onClick={handleCancel}
            />
            <BotonRestaurante
              type="submit"
              label={producto ? "Actualizar" : "Crear"}
            />
          </footer>
        </form>
        {loading && <Spinner />}
      </div>
    </Modal>
  );
};

export default FormProducto;
