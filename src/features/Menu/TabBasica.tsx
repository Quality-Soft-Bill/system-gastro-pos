import React from "react";
import InputField from "@/components/ui/InputField";
import SimpleSelect from "@/components/ui/SimpleSelect";
import Checkbox from "@/components/ui/CheckBox";

interface TabBasicaProps {
  tipoProducto: "SIMPLE" | "CONFIGURABLE";
  currentFormData: any;
  selectCategorias: any[];
  errors: any;
  handleCategoriaChange: (value: string) => void;
  handleSimpleChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleConfigurableChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleCheckboxChange: (value: boolean) => void;
  formDataSimple: any;
  formDataConfigurable: any;
}

const TabBasica: React.FC<TabBasicaProps> = ({
  tipoProducto,
  currentFormData,
  selectCategorias,
  errors,
  handleCategoriaChange,
  handleSimpleChange,
  handleConfigurableChange,
  handleCheckboxChange,
  formDataSimple,
  formDataConfigurable,
}) => {
  return (
    <div className="space-y-4 pt-4">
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
          tipoProducto === "SIMPLE" ? handleSimpleChange : handleConfigurableChange
        }
        error={errors.nombre}
      />

      <InputField
        label="Descripción"
        name="descripcion"
        value={currentFormData.descripcion ?? ""}
        onChange={
          tipoProducto === "SIMPLE" ? handleSimpleChange : handleConfigurableChange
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
  );
};

export default TabBasica;
