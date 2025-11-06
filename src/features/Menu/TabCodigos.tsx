import React from "react";
import { PlusCircle, X } from "lucide-react";
import InputField from "@/components/ui/InputField";

interface TabCodigosProps {
  tipoProducto: "SIMPLE" | "CONFIGURABLE";
  formDataSimple: any;
  formDataConfigurable: any;
  handleSimpleChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleConfigurableChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  addCodigoAlternativo: () => void;
  removeCodigoAlternativo: (index: number) => void;
  updateCodigoAlternativo: (index: number, value: string) => void;
}

const TabCodigos: React.FC<TabCodigosProps> = ({
  tipoProducto,
  formDataSimple,
  formDataConfigurable,
  handleSimpleChange,
  handleConfigurableChange,
  addCodigoAlternativo,
  removeCodigoAlternativo,
  updateCodigoAlternativo,
}) => {
  const codigosAlternativos =
    tipoProducto === "SIMPLE"
      ? formDataSimple.codigosAlternativos
      : formDataConfigurable.codigosAlternativos;

  const codigoBarras =
    tipoProducto === "SIMPLE"
      ? formDataSimple.codigo_barras
      : formDataConfigurable.codigo_barras;

  return (
    <div className="space-y-4 pt-4">
      <InputField
        label="Código de Barras Principal (Opcional)"
        name="codigo_barras"
        value={codigoBarras ?? ""}
        onChange={
          tipoProducto === "SIMPLE" ? handleSimpleChange : handleConfigurableChange
        }
        placeholder="Ej: 7501234567890"
        max="100"
      />

      <div className="bg-gray-50 p-6 rounded-2xl shadow-inner space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-xl font-semibold text-gray-700">
            Códigos Alternativos (Opcional)
          </h3>
          <span className="text-sm text-gray-500">
            {codigosAlternativos?.length ?? 0} códigos
          </span>
        </div>

        {codigosAlternativos?.map((item: any, idx: number) => (
          <div
            key={idx}
            className="flex items-center gap-3 bg-white p-3 rounded-xl shadow-sm"
          >
            <input
              type="text"
              value={item.codigo_barras_alternativo}
              onChange={(e) => updateCodigoAlternativo(idx, e.target.value)}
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
  );
};

export default TabCodigos;
