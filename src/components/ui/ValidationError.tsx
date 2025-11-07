"use client";

import React, { useState, useEffect } from 'react';
import { AlertCircle } from 'lucide-react';
import { COLOR_ERROR } from '@/styles/colors';

interface ValidationErrorProps {
  message?: string;
  show?: boolean;
  position?: 'top' | 'bottom' | 'left' | 'right';
  className?: string;
  duration?: number; // Tiempo en ms antes de desaparecer (opcional)
}

/**
 * Componente reutilizable para mostrar errores de validación en formularios
 * Muestra un tooltip con el mensaje de error cuando el campo no pasa la validación
 * El mensaje permanece visible el tiempo suficiente para que el usuario lo lea
 * 
 * @example
 * <div className="relative">
 *   <input {...register("email")} />
 *   <ValidationError message={errors.email?.message} show={!!errors.email} />
 * </div>
 */
export const ValidationError: React.FC<ValidationErrorProps> = ({
  message,
  show = false,
  position = 'bottom',
  className = '',
  duration = 0 // 0 = no auto-hide, el error se mantiene visible
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    if (show) {
      setIsVisible(true);
      setIsExiting(false);
      
      // Si se especifica duration, auto-ocultar después de ese tiempo
      if (duration > 0) {
        const timer = setTimeout(() => {
          setIsExiting(true);
          setTimeout(() => {
            setIsVisible(false);
          }, 800); // Tiempo de la animación fade-out (500ms) + delay (300ms)
        }, duration);
        
        return () => clearTimeout(timer);
      }
    } else {
      // Cuando show se vuelve false, esperar 10 segundos antes de iniciar animación de salida
      if (isVisible) {
        const delayTimer = setTimeout(() => {
          setIsExiting(true);
          const fadeTimer = setTimeout(() => {
            setIsVisible(false);
            setIsExiting(false);
          }, 800); // Tiempo de la animación fade-out (500ms) + delay (300ms)
          
          return () => clearTimeout(fadeTimer);
        }, 10000); // Mantener visible por 10 segundos
        
        return () => clearTimeout(delayTimer);
      }
    }
  }, [show, duration, isVisible]);

  if (!isVisible || !message) return null;

  const positionClasses = {
    top: 'bottom-full left-0 mb-2',
    bottom: 'top-full left-0 mt-2',
    left: 'right-full top-0 mr-2',
    right: 'left-full top-0 ml-2'
  };

  const arrowClasses = {
    top: 'bottom-[-6px] left-4 border-l-transparent border-r-transparent border-b-transparent',
    bottom: 'top-[-6px] left-4 border-l-transparent border-r-transparent border-t-transparent',
    left: 'right-[-6px] top-2 border-t-transparent border-b-transparent border-r-transparent',
    right: 'left-[-6px] top-2 border-t-transparent border-b-transparent border-l-transparent'
  };

  return (
    <div 
      className={`absolute ${positionClasses[position]} z-50 ${className}`}
      role="alert"
      aria-live="polite"
    >
      <div 
        className={`flex items-start gap-2 px-3 py-2 rounded-lg shadow-lg text-white text-sm font-medium max-w-xs whitespace-normal ${
          isExiting ? 'animate-fade-out' : 'animate-fade-in'
        }`}
        style={{ backgroundColor: COLOR_ERROR }}
      >
        <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
        <span>{message}</span>
      </div>
      {/* Flecha del tooltip */}
      <div 
        className={`absolute w-0 h-0 border-[6px] ${arrowClasses[position]} ${
          isExiting ? 'animate-fade-out' : 'animate-fade-in'
        }`}
        style={{ borderColor: COLOR_ERROR }}
      />
    </div>
  );
};

/**
 * Componente más simple para mostrar errores inline debajo del campo
 * Útil cuando no se necesita un tooltip flotante
 * 
 * @example
 * <input {...register("email")} />
 * <ValidationErrorInline message={errors.email?.message} />
 */
export const ValidationErrorInline: React.FC<{ message?: string; show?: boolean }> = ({ 
  message, 
  show = false 
}) => {
  if (!show || !message) return null;

  return (
    <div 
      className="flex items-center gap-1.5 mt-1 text-sm animate-fade-in"
      style={{ color: COLOR_ERROR }}
      role="alert"
      aria-live="polite"
    >
      <AlertCircle size={14} className="flex-shrink-0" />
      <span className="font-medium">{message}</span>
    </div>
  );
};

/**
 * Wrapper que combina el input con el error en un contenedor relativo
 * Simplifica el uso del ValidationError
 * 
 * @example
 * <InputWithError error={errors.email?.message}>
 *   <input {...register("email")} />
 * </InputWithError>
 */
export const InputWithError: React.FC<{
  children: React.ReactNode;
  error?: string;
  errorPosition?: 'top' | 'bottom' | 'left' | 'right';
  className?: string;
}> = ({ 
  children, 
  error, 
  errorPosition = 'bottom',
  className = '' 
}) => {
  return (
    <div className={`relative ${className}`}>
      {children}
      <ValidationError 
        message={error} 
        show={!!error} 
        position={errorPosition}
      />
    </div>
  );
};
