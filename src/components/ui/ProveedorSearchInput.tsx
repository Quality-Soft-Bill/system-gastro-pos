"use client";

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Search, Plus, Building2, Loader2, AlertCircle, X } from 'lucide-react';
import { IProveedor } from '@/types/models';
import { useProveedoresStore } from '@/stores/proveedoresStore';
import { ORANGE, COLOR_INPUT_BG } from '@/styles/colors';
import FormProveedores from '@/features/proveedores/FormProveedores';

type TipoBusqueda = 'documento' | 'nombre';

interface ProveedorSearchInputProps {
  selectedProveedor: IProveedor | null;
  onProveedorSelected: (proveedor: IProveedor | null) => void;
  onProveedorCreated?: (proveedor: IProveedor) => void;
  error?: boolean;
  disabled?: boolean;
}

const ProveedorSearchInput: React.FC<ProveedorSearchInputProps> = ({
  selectedProveedor,
  onProveedorSelected,
  onProveedorCreated,
  error = false,
  disabled = false
}) => {
  const { buscarProveedores } = useProveedoresStore();
  
  // Estados principales
  const [tipoBusqueda, setTipoBusqueda] = useState<TipoBusqueda>('documento');
  const [searchTerm, setSearchTerm] = useState('');
  const [resultados, setResultados] = useState<IProveedor[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isCreatingProveedor, setIsCreatingProveedor] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Limpiar timeout al desmontar
  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, []);

  // Cerrar dropdown al hacer clic afuera
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Función de búsqueda con debounce
  const handleSearch = useCallback(async (value: string) => {
    // Limpiar timeout anterior
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    setSearchTerm(value);

    // Validación: documento requiere al menos 1 carácter, nombre al menos 2
    const minLength = tipoBusqueda === 'documento' ? 1 : 2;
    
    if (!value.trim() || value.trim().length < minLength) {
      setResultados([]);
      setShowDropdown(false);
      setIsSearching(false);
      return;
    }

    // Indicar que está buscando
    console.log(`🔍 Buscando ${tipoBusqueda}: "${value}"`);
    setIsSearching(true);
    setShowDropdown(true);

    // Debounce de 500ms
    searchTimeoutRef.current = setTimeout(async () => {
      try {
        console.log(`📡 Llamando API para ${tipoBusqueda}: "${value}"`);
        const proveedores = await buscarProveedores(value, tipoBusqueda);
        console.log(`✅ Resultados recibidos:`, proveedores.length, proveedores);
        setResultados(proveedores);
        setIsSearching(false);
      } catch (error) {
        console.error('❌ Error en búsqueda:', error);
        setResultados([]);
        setIsSearching(false);
      }
    }, 500);
  }, [buscarProveedores, tipoBusqueda]);

  // Seleccionar proveedor
  const handleSelectProveedor = (proveedor: IProveedor) => {
    onProveedorSelected(proveedor);
    // Actualizar el campo de búsqueda con el valor correspondiente
    const valor = tipoBusqueda === 'documento' 
      ? (proveedor.documento || proveedor.nit || '') 
      : proveedor.nombre;
    setSearchTerm(valor);
    setShowDropdown(false);
    setResultados([]);
  };

  // Limpiar selección
  const handleClearSelection = () => {
    onProveedorSelected(null);
    setSearchTerm('');
    setResultados([]);
    setShowDropdown(false);
  };

  // Cambiar tipo de búsqueda
  const handleChangeTipoBusqueda = (tipo: TipoBusqueda) => {
    setTipoBusqueda(tipo);
    setSearchTerm('');
    setResultados([]);
    setShowDropdown(false);
    onProveedorSelected(null);
  };

  // Abrir modal de creación
  const handleCreateProveedor = () => {
    setIsCreatingProveedor(true);
  };

  // Cerrar modal de creación
  const handleCloseCreateModal = () => {
    setIsCreatingProveedor(false);
  };

  // Guardar nuevo proveedor
  const handleSaveNewProveedor = async (newProveedor: IProveedor) => {
    if (onProveedorCreated) {
      await onProveedorCreated(newProveedor);
    }
    
    // Seleccionar el nuevo proveedor
    onProveedorSelected(newProveedor);
    const valor = tipoBusqueda === 'documento' 
      ? (newProveedor.documento || newProveedor.nit || '') 
      : newProveedor.nombre;
    setSearchTerm(valor);
    setIsCreatingProveedor(false);
  };

  return (
    <div className="space-y-4">
      {/* Campos de búsqueda lado a lado */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Campo 1: Búsqueda por Documento */}
        <div>
          <label className="flex items-center gap-2 mb-2 cursor-pointer">
            <input
              type="radio"
              name="tipoBusqueda"
              value="documento"
              checked={tipoBusqueda === 'documento'}
              onChange={() => handleChangeTipoBusqueda('documento')}
              disabled={disabled}
              className="w-4 h-4 text-orange-500 focus:ring-orange-500"
            />
            <span className="text-sm font-medium text-gray-700">
              Documento (RUT/NIT/Cédula) *
            </span>
          </label>
          
          <div className="relative">
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
              {isSearching && tipoBusqueda === 'documento' ? (
                <Loader2 size={20} className="animate-spin text-orange-500" />
              ) : (
                <Search size={20} />
              )}
            </div>
            
            <input
              type="text"
              value={tipoBusqueda === 'documento' 
                ? (selectedProveedor 
                    ? (selectedProveedor.documento || selectedProveedor.nit || '') 
                    : searchTerm
                  )
                : ''
              }
              onChange={(e) => {
                if (tipoBusqueda === 'documento' && !selectedProveedor) {
                  handleSearch(e.target.value);
                }
              }}
              onFocus={() => {
                if (tipoBusqueda === 'documento' && !selectedProveedor && searchTerm.length >= 1) {
                  setShowDropdown(true);
                }
              }}
              placeholder="Ej: 900123456, NIT..."
              disabled={disabled || !!selectedProveedor || tipoBusqueda !== 'documento'}
              className={`w-full pl-10 pr-10 py-2 rounded-lg border ${
                tipoBusqueda === 'documento'
                  ? error 
                    ? 'border-red-500' 
                    : selectedProveedor
                      ? 'border-green-500 bg-green-50'
                      : 'border-gray-300'
                  : 'border-gray-200 bg-gray-50'
              } focus:outline-none focus:ring-2 focus:ring-orange-500 ${
                selectedProveedor || tipoBusqueda !== 'documento' ? 'cursor-not-allowed opacity-60' : ''
              }`}
              style={!selectedProveedor && tipoBusqueda === 'documento' ? { backgroundColor: COLOR_INPUT_BG } : {}}
            />

            {selectedProveedor && tipoBusqueda === 'documento' && (
              <button
                type="button"
                onClick={handleClearSelection}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                aria-label="Limpiar selección"
              >
                <X size={18} />
              </button>
            )}
          </div>
        </div>

        {/* Campo 2: Búsqueda por Nombre */}
        <div>
          <label className="flex items-center gap-2 mb-2 cursor-pointer">
            <input
              type="radio"
              name="tipoBusqueda"
              value="nombre"
              checked={tipoBusqueda === 'nombre'}
              onChange={() => handleChangeTipoBusqueda('nombre')}
              disabled={disabled}
              className="w-4 h-4 text-orange-500 focus:ring-orange-500"
            />
            <span className="text-sm font-medium text-gray-700">
              Nombre del Proveedor *
            </span>
          </label>
          
          <div className="relative">
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
              {isSearching && tipoBusqueda === 'nombre' ? (
                <Loader2 size={20} className="animate-spin text-orange-500" />
              ) : (
                <Search size={20} />
              )}
            </div>
            
            <input
              type="text"
              value={tipoBusqueda === 'nombre' 
                ? (selectedProveedor 
                    ? selectedProveedor.nombre
                    : searchTerm
                  )
                : ''
              }
              onChange={(e) => {
                if (tipoBusqueda === 'nombre' && !selectedProveedor) {
                  handleSearch(e.target.value);
                }
              }}
              onFocus={() => {
                if (tipoBusqueda === 'nombre' && !selectedProveedor && searchTerm.length >= 2) {
                  setShowDropdown(true);
                }
              }}
              placeholder="Ej: Proveedor XYZ..."
              disabled={disabled || !!selectedProveedor || tipoBusqueda !== 'nombre'}
              className={`w-full pl-10 pr-10 py-2 rounded-lg border ${
                tipoBusqueda === 'nombre'
                  ? error 
                    ? 'border-red-500' 
                    : selectedProveedor
                      ? 'border-green-500 bg-green-50'
                      : 'border-gray-300'
                  : 'border-gray-200 bg-gray-50'
              } focus:outline-none focus:ring-2 focus:ring-orange-500 ${
                selectedProveedor || tipoBusqueda !== 'nombre' ? 'cursor-not-allowed opacity-60' : ''
              }`}
              style={!selectedProveedor && tipoBusqueda === 'nombre' ? { backgroundColor: COLOR_INPUT_BG } : {}}
            />

            {selectedProveedor && tipoBusqueda === 'nombre' && (
              <button
                type="button"
                onClick={handleClearSelection}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                aria-label="Limpiar selección"
              >
                <X size={18} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Dropdown de resultados */}
      {showDropdown && !selectedProveedor && (
        <div ref={dropdownRef} className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-80 overflow-y-auto">
              {/* Loading */}
              {isSearching && (
                <div className="px-4 py-8 text-center">
                  <Loader2 size={32} className="animate-spin text-orange-500 mx-auto mb-2" />
                  <p className="text-sm text-gray-600">Buscando proveedores...</p>
                </div>
              )}

              {/* Sin resultados */}
              {!isSearching && resultados.length === 0 && (
                (tipoBusqueda === 'documento' && searchTerm.length >= 1) || 
                (tipoBusqueda === 'nombre' && searchTerm.length >= 2)
              ) && (
                <div className="px-4 py-8 text-center">
                  <AlertCircle size={32} className="text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-600 mb-3">
                    No se encontraron proveedores {tipoBusqueda === 'documento' 
                      ? `con el documento "${searchTerm}"` 
                      : `con el nombre "${searchTerm}"`
                    }
                  </p>
                  <button
                    type="button"
                    onClick={handleCreateProveedor}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-white transition-all hover:opacity-90"
                    style={{ backgroundColor: ORANGE }}
                  >
                    <Plus size={18} />
                    Crear Nuevo Proveedor
                  </button>
                </div>
              )}

              {/* Resultados */}
              {!isSearching && resultados.length > 0 && (
                <>
                  <div className="px-3 py-2 bg-gray-50 border-b border-gray-200">
                    <p className="text-xs font-semibold text-gray-600">
                      {resultados.length} resultado{resultados.length !== 1 ? 's' : ''} encontrado{resultados.length !== 1 ? 's' : ''}
                      {tipoBusqueda === 'documento' && resultados.length === 10 && (
                        <span className="text-orange-600 ml-1">(máx. 10)</span>
                      )}
                      {tipoBusqueda === 'nombre' && resultados.length === 20 && (
                        <span className="text-orange-600 ml-1">(máx. 20)</span>
                      )}
                    </p>
                    {((tipoBusqueda === 'documento' && resultados.length === 10) || 
                      (tipoBusqueda === 'nombre' && resultados.length === 20)) && (
                      <p className="text-xs text-orange-600 mt-1">
                        💡 Refina tu búsqueda para resultados más precisos
                      </p>
                    )}
                  </div>
                  
                  {resultados.map((proveedor) => (
                    <div
                      key={proveedor.id}
                      onClick={() => handleSelectProveedor(proveedor)}
                      className="px-4 py-3 hover:bg-orange-50 cursor-pointer border-b border-gray-100 last:border-b-0 transition-colors"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <Building2 size={16} className="text-orange-600" />
                            <h4 className="font-semibold text-gray-900">{proveedor.nombre}</h4>
                          </div>
                          <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-gray-600">
                            <div>
                              <span className="font-medium">Doc:</span> {proveedor.documento || proveedor.nit || 'N/A'}
                            </div>
                            <div>
                              <span className="font-medium">Tel:</span> {proveedor.telefono || 'N/A'}
                            </div>
                            <div className="col-span-2">
                              <span className="font-medium">Email:</span> {proveedor.email || 'N/A'}
                            </div>
                          </div>
                        </div>
                        <div className="text-xs text-orange-600 font-medium">
                          Seleccionar →
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Opción de crear nuevo al final */}
                  <div className="px-4 py-3 bg-gray-50 border-t border-gray-200">
                    <button
                      type="button"
                      onClick={handleCreateProveedor}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg border-2 border-dashed border-orange-300 text-orange-600 hover:bg-orange-50 transition-all"
                    >
                      <Plus size={18} />
                      ¿No está en la lista? Crear nuevo proveedor
                    </button>
                  </div>
                </>
              )}
        </div>
      )}

      {/* Tarjeta de información del proveedor seleccionado */}
      {selectedProveedor && (
        <div className="p-4 rounded-lg border-2 border-green-200 bg-green-50">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <Building2 size={18} className="text-green-600" />
                <h4 className="font-semibold text-green-900">{selectedProveedor.nombre}</h4>
              </div>
              <div className="grid grid-cols-2 gap-2 text-sm text-green-700">
                <div>
                  <span className="font-medium">Documento:</span> {selectedProveedor.documento || selectedProveedor.nit || 'N/A'}
                </div>
                <div>
                  <span className="font-medium">Teléfono:</span> {selectedProveedor.telefono || 'N/A'}
                </div>
                <div>
                  <span className="font-medium">Email:</span> {selectedProveedor.email || 'N/A'}
                </div>
                <div>
                  <span className="font-medium">Contacto:</span> {selectedProveedor.contacto || 'N/A'}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={handleClearSelection}
              className="text-red-600 hover:text-red-800 text-sm font-medium flex items-center gap-1"
            >
              <X size={16} />
              Cambiar
            </button>
          </div>
        </div>
      )}

      {/* Modal para crear proveedor */}
      {isCreatingProveedor && (
        <FormProveedores
          isOpen={isCreatingProveedor}
          onClose={handleCloseCreateModal}
          onSave={handleSaveNewProveedor}
          proveedor={{
            id: '',
            nombre: '',
            nit: searchTerm,
            documento: searchTerm,
            contacto: '',
            telefono: '',
            email: ''
          }}
        />
      )}
    </div>
  );
};

export default ProveedorSearchInput;
