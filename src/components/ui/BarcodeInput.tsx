"use client";

import React, { useState, useRef, useEffect } from 'react';
import { Barcode, Loader2, CheckCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';

interface BarcodeInputProps {
  onItemFound: (item: { tipo: 'PRODUCTO' | 'INGREDIENTE'; item: any }) => void;
  disabled?: boolean;
}

export default function BarcodeInput({ onItemFound, disabled }: BarcodeInputProps) {
  const [scanning, setScanning] = useState(false);
  const [barcode, setBarcode] = useState('');
  const [lastScanned, setLastScanned] = useState<string>('');
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-focus cuando se monta el componente
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleScan = async (code: string) => {
    if (!code.trim() || code.length < 3) {
      toast.error('Código de barras demasiado corto');
      return;
    }
    
    setScanning(true);
    try {
      const { buscarItemPorCodigoBarras } = await import('@/helpers/barcodeScanner');
      const { getTokenNoRedirect } = await import('@/helpers/getTokenSinRedireccion');
      
      const token = getTokenNoRedirect();
      if (!token) {
        toast.error('Error de autenticación');
        return;
      }

      console.log('🔍 Escaneando código:', code);
      const result = await buscarItemPorCodigoBarras(code, token);
      
      if (result) {
        const nombreItem = result.item.nombre || 'Sin nombre';
        toast.success(
          `${result.tipo === 'PRODUCTO' ? '📦' : '🥘'} ${result.tipo}: ${nombreItem}`,
          { duration: 2000 }
        );
        console.log('✅ Item encontrado:', result);
        onItemFound(result);
        setLastScanned(nombreItem);
        setBarcode('');
      } else {
        toast.error(`Código "${code}" no encontrado en el inventario`);
        console.log('❌ Código no encontrado:', code);
      }
    } catch (error) {
      console.error('Error escaneando:', error);
      toast.error('Error al buscar el código');
    } finally {
      setScanning(false);
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleScan(barcode);
    }
  };

  const handleFocus = () => {
    inputRef.current?.select();
  };

  return (
    <div className="space-y-2">
      <div className="relative">
        <div className="absolute left-3 top-1/2 -translate-y-1/2 z-10">
          {scanning ? (
            <Loader2 size={20} className="text-orange-500 animate-spin" />
          ) : (
            <Barcode size={20} className="text-gray-400" />
          )}
        </div>
        <input
          ref={inputRef}
          type="text"
          value={barcode}
          onChange={(e) => setBarcode(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={handleFocus}
          disabled={disabled || scanning}
          placeholder="Escanear código de barras o escribir código..."
          className="w-full pl-10 pr-4 py-3 rounded-lg border-2 border-orange-300 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 disabled:bg-gray-100 disabled:cursor-not-allowed text-base font-mono"
          autoComplete="off"
        />
      </div>
      
      <div className="flex items-center justify-between text-xs">
        <p className="text-gray-500">
          💡 Escanea con el lector o escribe el código y presiona <kbd className="px-1 py-0.5 bg-gray-100 border border-gray-300 rounded">Enter</kbd>
        </p>
        {lastScanned && (
          <p className="text-green-600 flex items-center gap-1">
            <CheckCircle size={14} />
            Último: {lastScanned}
          </p>
        )}
      </div>
    </div>
  );
}
