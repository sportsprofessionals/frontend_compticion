import React from 'react';
import { AlertTriangle, X, Check } from 'lucide-react';

interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: 'danger' | 'warning' | 'info';
  icon?: React.ReactNode;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirmar',
  cancelText = 'Cancelar',
  type = 'danger',
  icon
}) => {
  if (!isOpen) return null;

  const getTypeStyles = () => {
    switch (type) {
      case 'danger':
        return {
          iconBg: '#fee2e2',
          iconColor: '#dc2626',
          confirmBg: '#dc2626',
          confirmHover: '#b91c1c'
        };
      case 'warning':
        return {
          iconBg: '#fef3c7',
          iconColor: '#d97706',
          confirmBg: '#d97706',
          confirmHover: '#b45309'
        };
      case 'info':
        return {
          iconBg: '#dbeafe',
          iconColor: '#2563eb',
          confirmBg: '#2563eb',
          confirmHover: '#1d4ed8'
        };
      default:
        return {
          iconBg: '#fee2e2',
          iconColor: '#dc2626',
          confirmBg: '#dc2626',
          confirmHover: '#b91c1c'
        };
    }
  };

  const styles = getTypeStyles();

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(10, 17, 40, 0.5)' }}
      onClick={handleBackdropClick}
    >
      <div 
        className="w-full max-w-md rounded-xl shadow-2xl overflow-hidden"
        style={{ backgroundColor: '#FEFCFB' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 pb-4">
          <div className="flex items-center space-x-4">
            {/* Icon */}
            <div 
              className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: styles.iconBg }}
            >
              {icon || <AlertTriangle size={24} style={{ color: styles.iconColor }} />}
            </div>
            
            {/* Content */}
            <div className="flex-1">
              <h3 
                className="text-lg font-semibold mb-1"
                style={{ color: '#0A1128' }}
              >
                {title}
              </h3>
              <p 
                className="text-sm"
                style={{ color: '#001F54' }}
              >
                {message}
              </p>
            </div>

            {/* Close button */}
            <button
              onClick={onClose}
              className="p-1 rounded-lg transition-colors hover:bg-gray-100"
              style={{ color: '#6b7280' }}
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Actions */}
        <div 
          className="px-6 py-4 flex justify-end space-x-3"
          style={{ backgroundColor: '#f9fafb' }}
        >
          <button
            onClick={onClose}
            className="inline-flex items-center px-4 py-2 font-medium rounded-lg border transition-colors hover:bg-gray-50"
            style={{ 
              borderColor: '#d1d5db',
              color: '#374151',
              backgroundColor: '#ffffff'
            }}
          >
            {cancelText}
          </button>
          
          <button
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="inline-flex items-center px-4 py-2 text-white font-medium rounded-lg transition-colors hover:opacity-90"
            style={{ 
              backgroundColor: styles.confirmBg
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = styles.confirmHover;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = styles.confirmBg;
            }}
          >
            <Check size={16} className="mr-2" />
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}; 