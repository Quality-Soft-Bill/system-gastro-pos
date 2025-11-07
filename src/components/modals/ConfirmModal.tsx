"use client";

import React, { ReactNode } from 'react';
import { AlertCircle, AlertTriangle, Info, CheckCircle } from 'lucide-react';

type ConfirmModalVariant = 'danger' | 'warning' | 'info' | 'success';

interface ConfirmModalProps {
  /**
   * Whether the modal is open
   */
  isOpen: boolean;
  /**
   * Function to close the modal
   */
  onClose: () => void;
  /**
   * Function to execute on confirm
   */
  onConfirm: () => void | Promise<void>;
  /**
   * Modal title
   */
  title: string;
  /**
   * Modal description/message
   */
  message: string | ReactNode;
  /**
   * Visual variant of the modal
   */
  variant?: ConfirmModalVariant;
  /**
   * Confirm button text
   */
  confirmText?: string;
  /**
   * Cancel button text
   */
  cancelText?: string;
  /**
   * Optional details section (extra info to display)
   */
  details?: ReactNode;
  /**
   * Optional warning section
   */
  warning?: ReactNode;
  /**
   * Loading state
   */
  isLoading?: boolean;
  /**
   * Loading text
   */
  loadingText?: string;
  /**
   * Custom icon component
   */
  icon?: ReactNode;
}

/**
 * Reusable confirmation modal with consistent styling
 * 
 * @example
 * // Danger confirmation (delete)
 * <ConfirmModal
 *   isOpen={showModal}
 *   onClose={() => setShowModal(false)}
 *   onConfirm={handleDelete}
 *   variant="danger"
 *   title="Confirmar Eliminación"
 *   message="¿Está seguro que desea eliminar este registro?"
 *   confirmText="Sí, Eliminar"
 *   cancelText="Cancelar"
 * />
 * 
 * @example
 * // With details and warning
 * <ConfirmModal
 *   isOpen={showModal}
 *   onClose={() => setShowModal(false)}
 *   onConfirm={handleAction}
 *   variant="warning"
 *   title="Confirmar Acción"
 *   message="Esta acción afectará múltiples registros"
 *   details={<div>Detalles específicos...</div>}
 *   warning={<div>Advertencias importantes...</div>}
 * />
 */
const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  variant = 'danger',
  confirmText = 'Confirmar',
  cancelText = 'Cancelar',
  details,
  warning,
  isLoading = false,
  loadingText = 'Procesando...',
  icon
}) => {
  if (!isOpen) return null;

  const variantConfig = {
    danger: {
      iconBg: 'bg-red-100',
      iconColor: 'text-red-600',
      icon: icon || <AlertCircle size={24} />,
      confirmBg: 'bg-red-600 hover:bg-red-700',
      warningBorder: 'border-red-500',
      warningBg: 'bg-red-50',
      warningText: 'text-red-800'
    },
    warning: {
      iconBg: 'bg-yellow-100',
      iconColor: 'text-yellow-600',
      icon: icon || <AlertTriangle size={24} />,
      confirmBg: 'bg-yellow-600 hover:bg-yellow-700',
      warningBorder: 'border-yellow-500',
      warningBg: 'bg-yellow-50',
      warningText: 'text-yellow-800'
    },
    info: {
      iconBg: 'bg-blue-100',
      iconColor: 'text-blue-600',
      icon: icon || <Info size={24} />,
      confirmBg: 'bg-blue-600 hover:bg-blue-700',
      warningBorder: 'border-blue-500',
      warningBg: 'bg-blue-50',
      warningText: 'text-blue-800'
    },
    success: {
      iconBg: 'bg-green-100',
      iconColor: 'text-green-600',
      icon: icon || <CheckCircle size={24} />,
      confirmBg: 'bg-green-600 hover:bg-green-700',
      warningBorder: 'border-green-500',
      warningBg: 'bg-green-50',
      warningText: 'text-green-800'
    }
  };

  const config = variantConfig[variant];

  const handleConfirm = async () => {
    await onConfirm();
  };

  return (
    <div className="fixed inset-0 backdrop-blur-md bg-white/30 dark:bg-black/20 flex items-center justify-center z-[201] transition-all p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 animate-in fade-in zoom-in duration-200">
        {/* Header with Icon */}
        <div className="flex items-center gap-3 mb-4">
          <div className={`p-3 ${config.iconBg} rounded-full`}>
            <div className={config.iconColor}>
              {config.icon}
            </div>
          </div>
          <h3 className="text-xl font-bold text-gray-800">{title}</h3>
        </div>

        {/* Message */}
        <div className="text-gray-600 mb-4">
          {typeof message === 'string' ? <p>{message}</p> : message}
        </div>

        {/* Details Section */}
        {details && (
          <div className="bg-gray-50 rounded-lg p-4 mb-4">
            {details}
          </div>
        )}

        {/* Warning Section */}
        {warning && (
          <div className={`${config.warningBg} border-l-4 ${config.warningBorder} p-4 mb-6`}>
            <div className={config.warningText}>
              {warning}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-3">
          <button
            onClick={onClose}
            disabled={isLoading}
            className="flex-1 px-4 py-2.5 bg-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-300 transition-colors disabled:opacity-50 cursor-pointer"
          >
            {cancelText}
          </button>
          <button
            onClick={handleConfirm}
            disabled={isLoading}
            className={`flex-1 px-4 py-2.5 ${config.confirmBg} text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer`}
          >
            {isLoading ? (
              <span className="flex items-center justify-center gap-2">
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                {loadingText}
              </span>
            ) : (
              confirmText
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;
