'use client';

import React from 'react';

interface PermissionOption {
  value: string;
  label: string;
  permissions: string[];
}

interface PermissionSelectorProps {
  category: string;
  categoryLabel: string;
  currentPermissions: string[];
  onChange: (category: string, level: string) => void;
}

export const PermissionSelector: React.FC<PermissionSelectorProps> = ({
  category,
  categoryLabel,
  currentPermissions,
  onChange
}) => {
  // Definir opciones de permisos por categoría
  const getPermissionOptions = (cat: string): PermissionOption[] => {
    // Categorías con patrón estándar (view, create, manage, delete)
    if (['users', 'roles', 'venues', 'tournaments', 'teams'].includes(cat)) {
      const permissionBase = cat;
      return [
        { value: 'none', label: 'Sin acceso', permissions: [] },
        { value: 'view', label: 'Solo ver', permissions: [`view_${permissionBase}`] },
        { value: 'create', label: 'Ver y crear', permissions: [`view_${permissionBase}`, `create_${permissionBase}`] },
        { value: 'manage', label: 'Ver, crear y editar', permissions: [`view_${permissionBase}`, `create_${permissionBase}`, `manage_${permissionBase}`] },
        { value: 'full', label: 'Acceso completo (incluye eliminar)', permissions: [`view_${permissionBase}`, `create_${permissionBase}`, `manage_${permissionBase}`, `delete_${permissionBase}`] }
      ];
    }

    // Partidos y arbitraje - permisos específicos
    if (cat === 'matches') {
      return [
        { value: 'none', label: 'Sin acceso', permissions: [] },
        { value: 'view', label: 'Solo ver partidos', permissions: ['view_matches'] },
        { value: 'referee', label: 'Ver y asignar árbitros', permissions: ['view_matches', 'assign_referees'] },
        { value: 'results', label: 'Ver, árbitros y subir resultados', permissions: ['view_matches', 'assign_referees', 'upload_results', 'view_referee_matches', 'upload_match_results'] },
        { value: 'full', label: 'Acceso completo (incluye incidentes)', permissions: ['view_matches', 'assign_referees', 'upload_results', 'report_incidents', 'view_referee_matches', 'upload_match_results'] }
      ];
    }

    // Reportes y estadísticas
    if (cat === 'reports') {
      return [
        { value: 'none', label: 'Sin acceso', permissions: [] },
        { value: 'calendar', label: 'Solo ver calendarios', permissions: ['view_calendars', 'view_calendar'] },
        { value: 'stats', label: 'Solo ver estadísticas', permissions: ['view_statistics'] },
        { value: 'dashboard', label: 'Ver dashboard', permissions: ['view_dashboard'] },
        { value: 'both', label: 'Ver calendarios y estadísticas', permissions: ['view_calendars', 'view_statistics', 'view_calendar'] },
        { value: 'full', label: 'Acceso completo', permissions: ['view_calendars', 'view_statistics', 'view_calendar', 'view_dashboard'] }
      ];
    }

    // Configuración del sistema
    if (cat === 'system') {
      return [
        { value: 'none', label: 'Sin acceso', permissions: [] },
        { value: 'config', label: 'Configurar sistema', permissions: ['system_config'] },
        { value: 'documents', label: 'Gestionar tipos de documento', permissions: ['view_document_types', 'create_document_types', 'manage_document_types', 'delete_document_types'] },
        { value: 'sports', label: 'Gestionar tipos de deporte', permissions: ['view_sport_types', 'create_sport_types', 'manage_sport_types', 'delete_sport_types'] },
        { value: 'full', label: 'Acceso completo a configuración', permissions: ['system_config', 'view_document_types', 'create_document_types', 'manage_document_types', 'delete_document_types', 'view_sport_types', 'create_sport_types', 'manage_sport_types', 'delete_sport_types'] }
      ];
    }

    // Páginas públicas (NUEVO)
    if (cat === 'public_pages') {
      return [
        { value: 'none', label: 'Sin acceso', permissions: [] },
        { value: 'view', label: 'Solo ver páginas públicas', permissions: ['view_public_pages'] },
        { value: 'manage', label: 'Gestionar páginas públicas', permissions: ['manage_public_pages', 'view_public_pages'] },
        { value: 'create', label: 'Crear páginas públicas', permissions: ['create_public_pages', 'view_public_pages'] },
        { value: 'edit', label: 'Editar páginas públicas', permissions: ['edit_public_pages', 'view_public_pages'] },
        { value: 'full', label: 'Acceso completo a páginas públicas', permissions: ['manage_public_pages', 'view_public_pages', 'create_public_pages', 'edit_public_pages', 'delete_public_pages'] }
      ];
    }

    return [{ value: 'none', label: 'Sin acceso', permissions: [] }];
  };

  // Obtener el nivel actual
  const getCurrentLevel = (): string => {
    const options = getPermissionOptions(category);
    
    // Buscar de mayor a menor nivel
    for (let i = options.length - 1; i >= 0; i--) {
      const option = options[i];
      if (option.permissions.every(perm => currentPermissions.includes(perm))) {
        return option.value;
      }
    }
    return 'none';
  };

  const options = getPermissionOptions(category);
  const currentLevel = getCurrentLevel();

  return (
    <div className="rounded-lg p-4 border border-gray-200 bg-white shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h4 className="font-medium" style={{ color: '#0A1128' }}>
          {categoryLabel}
        </h4>
        <select
          value={currentLevel}
          onChange={(e) => onChange(category, e.target.value)}
          className="px-3 py-2 rounded-lg border text-sm min-w-56 font-medium"
          style={{ 
            backgroundColor: '#FEFCFB',
            borderColor: currentLevel !== 'none' ? '#034078' : '#d1d5db',
            color: currentLevel !== 'none' ? '#034078' : '#6b7280'
          }}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
      
      {/* Mostrar permisos actuales */}
      {currentLevel !== 'none' && (
        <div className="mt-3 pt-3 border-t border-gray-100">
          <div className="text-xs mb-2" style={{ color: '#001F54' }}>
            Permisos incluidos:
          </div>
          <div className="flex flex-wrap gap-2">
            {options
              .find(opt => opt.value === currentLevel)
              ?.permissions.map((permId) => (
                <span
                  key={permId}
                  className="px-2 py-1 rounded-full text-xs font-medium"
                  style={{ 
                    backgroundColor: '#e8f4f8',
                    color: '#0369a1',
                    border: '1px solid #0ea5e9'
                  }}
                >
                  {permId.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                </span>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}; 