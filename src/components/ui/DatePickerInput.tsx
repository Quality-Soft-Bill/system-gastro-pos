import { Calendar } from "lucide-react";
import React, { useState } from "react";
import DatePicker, { registerLocale } from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { es } from 'date-fns/locale';
import BotonRestaurante from "./Boton";
import { ORANGE } from "@/styles/colors";

// Registrar locale español
registerLocale('es', es);

interface DatePickerInputProps {
  value: string;
  error?: boolean;
  onChange: (newValue: string) => void;
}

const DatePickerInput: React.FC<DatePickerInputProps> = ({
  value,
  error = false,
  onChange,
}) => {
  const [showCalendar, setShowCalendar] = useState(false);

  // Convertir string YYYY-MM-DD a objeto Date en hora local
  const parseLocalDate = (dateString: string): Date | null => {
    if (!dateString) return null;
    const [year, month, day] = dateString.split('-').map(Number);
    return new Date(year, month - 1, day);
  };

  const handleDateChange = (date: Date | null) => {
    if (date) {
      // Formatear la fecha local como 'YYYY-MM-DD' sin conversión a UTC
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const formattedDate = `${year}-${month}-${day}`;
      
      // Siempre actualizar el valor (aunque sea el mismo) para asegurar consistencia
      onChange(formattedDate);
    } else {
      onChange("");
    }
    // Cerrar el calendario después de seleccionar
    setShowCalendar(false);
  };

  const handleDayClick = (date: Date | null) => {
    // Manejar el click explícito en un día
    if (date) {
      handleDateChange(date);
    }
  };

  // Formatear fecha para mostrar (más legible)
  const formatDisplayDate = (dateString: string): string => {
    if (!dateString) return '';
    const date = parseLocalDate(dateString);
    if (!date) return '';
    
    const options: Intl.DateTimeFormatOptions = { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    };
    return date.toLocaleDateString('es-ES', options);
  };

  return (
    <div className="flex-1 w-full relative">
      <div className="relative cursor-pointer" onClick={() => setShowCalendar(true)}>
        {/* Input oculto para mantener el valor en formato YYYY-MM-DD */}
        <input
          type="date"
          style={{
            border: `1px solid ${ORANGE}`,
          }}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-label="Fecha de emisión"
          className={`w-full h-10 px-4 pr-10 border ${
            error ? "border-red-500" : "border-[#00A7E1]"
          } text-transparent rounded-[25px] text-sm focus:ring-blue-300 focus:outline-none shadow-sm appearance-none [&::-webkit-calendar-picker-indicator]:hidden cursor-pointer hover:bg-orange-50 transition-colors`}
        />
        
        {/* Label superpuesto para mostrar fecha formateada */}
        {value && (
          <div className="absolute left-4 top-1/2 transform -translate-y-1/2 pointer-events-none">
            <span className="text-gray-800 font-semibold text-sm bg-white px-1">
              📅 {formatDisplayDate(value)}
            </span>
          </div>
        )}
        
        {/* Placeholder cuando no hay fecha */}
        {!value && (
          <div className="absolute left-4 top-1/2 transform -translate-y-1/2 pointer-events-none">
            <span className="text-gray-400 text-sm">
              Selecciona una fecha...
            </span>
          </div>
        )}
        
        <Calendar
          onClick={(e) => {
            e.stopPropagation();
            setShowCalendar(true);
          }}
          className="absolute right-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-orange-500 cursor-pointer hover:text-orange-600 hover:scale-110 transition-all"
        />
      </div>

      {showCalendar && (
        <div className="fixed inset-0 backdrop-blur-md bg-white/30 dark:bg-black/20 flex items-center justify-center z-[202] p-4">
          <div className="bg-white p-6 rounded-xl shadow-2xl w-full max-w-md">
            <h2 className="text-center text-lg font-semibold mb-4 text-gray-800">
              Seleccionar Fecha
            </h2>
            <div className="w-full mb-4">
              <DatePicker
                selected={parseLocalDate(value)}
                onChange={handleDateChange}
                onSelect={handleDayClick}
                inline
                locale="es"
                className="w-full"
              />
            </div>
            <div className="flex justify-center">
              <BotonRestaurante
                label="Cerrar"
                onClick={() => setShowCalendar(false)}
                variacion="claro"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DatePickerInput;
