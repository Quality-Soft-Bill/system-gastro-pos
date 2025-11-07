import React from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { ORANGE } from '@/styles/colors';

interface BackButtonProps {
  /**
   * Route to navigate to. If not provided, uses router.back()
   */
  route?: string;
  /**
   * Button text. Default is "Volver"
   */
  text?: string;
  /**
   * Custom onClick function. If provided, overrides default navigation
   */
  onClick?: () => void;
  /**
   * Additional CSS classes
   */
  className?: string;
  /**
   * Icon size. Default is 20
   */
  iconSize?: number;
}

/**
 * Reusable "Back" button component with arrow
 * Consistent with the application's design system
 * 
 * @example
 * // Simple back navigation
 * <BackButton />
 * 
 * @example
 * // Navigate to specific route
 * <BackButton route="/compras" text="Volver a Compras" />
 * 
 * @example
 * // With custom function
 * <BackButton onClick={() => console.log('Custom action')} />
 */
const BackButton: React.FC<BackButtonProps> = ({ 
  route, 
  text = 'Volver',
  onClick,
  className = '',
  iconSize = 20
}) => {
  const router = useRouter();

  const handleClick = () => {
    if (onClick) {
      onClick();
    } else if (route) {
      router.push(route);
    } else {
      router.back();
    }
  };

  return (
    <button
      onClick={handleClick}
      className={`
        back-button
        inline-flex items-center gap-2 
        px-3 py-2 
        text-gray-700 
        hover:bg-gray-100 
        rounded-lg 
        transition-colors 
        duration-200
        font-medium
        cursor-pointer
        ${className}
      `}
      title={text}
    >
      <ArrowLeft size={iconSize} />
      <span>{text}</span>
    </button>
  );
};

export default BackButton;
