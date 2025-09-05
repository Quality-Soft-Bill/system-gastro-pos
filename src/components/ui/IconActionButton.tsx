// src/components/ui/IconActionButton.tsx
import React, { ReactNode } from 'react';
import BotonRestaurante from './Boton';

// Define las propiedades que nuestro nuevo botón necesita
interface IconActionButtonProps {
  label: string;
  icon: ReactNode;
  onClick: () => void | Promise<void>;
  disabled?: boolean;
}

const IconActionButton: React.FC<IconActionButtonProps> = ({ label, icon, onClick, disabled = false }) => {
  return (
    <BotonRestaurante
      label={label}
      onClick={onClick}
      disabled={disabled}
      className="!p-2 !rounded-lg" // Clases para hacer el botón más pequeño y cuadrado
    >
      {icon}
    </BotonRestaurante>
  );
};

export default IconActionButton;