'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Edit3, Trash2, Shield, Users, Save, X, MapPin, Target, BarChart3, Settings, Globe } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { PermissionSelector } from '@/components/ui/PermissionSelector';
import { Role, PERMISSIONS } from '@/types/permissions';
import { rolesService } from '@/services/roles';
import { usePermissions } from '@/hooks/usePermissions';
import toast from 'react-hot-toast';

export default function RolesPage() {
  const { permissions: userPermissions, isAdmin } = usePermissions();
  const [roles, setRoles] = useState<Role[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    permissions: [] as string[]
  });

  // Estado para el diálogo de confirmación
  const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false,
    roleId: '',
    roleName: ''
  });

  // Verificar permisos del usuario actual
  const hasPermission = (permission: string): boolean => {
    if (isAdmin) return true;
    return userPermissions.includes(permission);
  };

  const canViewRoles = hasPermission('view_roles');
  const canCreateRoles = hasPermission('create_roles');
  const canManageRoles = hasPermission('manage_roles');

  // Usar los permisos definidos en types/permissions
  const permissions = PERMISSIONS;

  // Cargar roles desde la API usando useCallback para evitar dobles peticiones
  const loadRoles = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await rolesService.getRoles();
      if (response.success && response.data) {
        setRoles(response.data);
        toast.success('Roles cargados correctamente');
      } else {
        console.error('Error al cargar roles:', response.error);
        toast.error('Error al cargar los roles');
      }
    } catch (error) {
      console.error('Error al cargar roles:', error);
      toast.error('Error de conexión al cargar roles');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRoles();
  }, [loadRoles]);



  const handleCreateRole = () => {
    setFormData({ name: '', description: '', permissions: [] });
    setEditingRole(null);
    setShowCreateModal(true);
  };

  const handleEditRole = (role: Role) => {
    if (role.isAdmin) return; // No se puede editar el rol admin
    
    setFormData({
      name: role.name,
      description: role.description,
      permissions: [...role.permissions]
    });
    setEditingRole(role);
    setShowCreateModal(true);
  };

  const handleDeleteRole = (roleId: string) => {
    const role = roles.find(r => r.id === roleId);
    if (role?.isAdmin) return; // No se puede eliminar el rol admin
    
    setConfirmDialog({
      isOpen: true,
      roleId,
      roleName: role?.name || ''
    });
  };

  const confirmDeleteRole = async () => {
    const toastId = toast.loading('Eliminando rol...');
    try {
      const response = await rolesService.deleteRole(confirmDialog.roleId);
      if (response.success) {
        await loadRoles(); // Recargar roles
        toast.success('Rol eliminado exitosamente', { id: toastId });
      } else {
        console.error('Error al eliminar rol:', response.error);
        toast.error(response.error || 'Error al eliminar el rol', { id: toastId });
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error('Error de conexión con el servidor', { id: toastId });
    }
    setConfirmDialog({ isOpen: false, roleId: '', roleName: '' });
  };

  const handleSaveRole = async () => {
    if (!formData.name.trim()) {
      toast.error('El nombre del rol es obligatorio');
      return;
    }

    if (formData.permissions.length === 0) {
      toast.error('Debes seleccionar al menos un permiso para el rol');
      return;
    }

    const toastId = toast.loading(editingRole ? 'Actualizando rol...' : 'Creando rol...');
    
    try {
      if (editingRole) {
        // Editar rol existente
        const response = await rolesService.updateRole({
          id: editingRole.id,
          name: formData.name,
          description: formData.description,
          permissions: formData.permissions
        });

        if (response.success) {
          await loadRoles(); // Recargar roles
          setShowCreateModal(false);
          setEditingRole(null);
          toast.success('Rol actualizado exitosamente', { id: toastId });
        } else {
          console.error('Error al actualizar rol:', response.error);
          toast.error(response.error || 'Error al actualizar el rol', { id: toastId });
        }
      } else {
        // Crear nuevo rol
        const response = await rolesService.createRole({
          name: formData.name,
          description: formData.description,
          permissions: formData.permissions
        });

        if (response.success) {
          await loadRoles(); // Recargar roles
          setShowCreateModal(false);
          setEditingRole(null);
          toast.success('Rol creado exitosamente', { id: toastId });
        } else {
          console.error('Error al crear rol:', response.error);
          toast.error(response.error || 'Error al crear el rol', { id: toastId });
        }
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error('Error de conexión con el servidor', { id: toastId });
    }
  };

  // Manejar cambio de nivel de permisos por categoría
  const handleCategoryPermissionChange = (category: string, level: string) => {
    const getOptionsForCategory = (cat: string) => {
      if (['users', 'roles', 'venues', 'tournaments', 'teams'].includes(cat)) {
        const optionsMap = {
          'none': [],
          'view': [`view_${cat}`],
          'create': [`view_${cat}`, `create_${cat}`],
          'manage': [`view_${cat}`, `create_${cat}`, `manage_${cat}`],
          'full': [`view_${cat}`, `create_${cat}`, `manage_${cat}`, `delete_${cat}`]
        };
        return optionsMap[level as keyof typeof optionsMap] || [];
      }

      if (cat === 'matches') {
        const optionsMap = {
          'none': [],
          'view': ['view_matches'],
          'referee': ['view_matches', 'assign_referees'],
          'results': ['view_matches', 'assign_referees', 'upload_results', 'view_referee_matches', 'upload_match_results'],
          'full': ['view_matches', 'assign_referees', 'upload_results', 'report_incidents', 'view_referee_matches', 'upload_match_results']
        };
        return optionsMap[level as keyof typeof optionsMap] || [];
      }

      if (cat === 'reports') {
        const optionsMap = {
          'none': [],
          'calendar': ['view_calendars', 'view_calendar'],
          'stats': ['view_statistics'],
          'dashboard': ['view_dashboard'],
          'both': ['view_calendars', 'view_statistics', 'view_calendar'],
          'full': ['view_calendars', 'view_statistics', 'view_calendar', 'view_dashboard']
        };
        return optionsMap[level as keyof typeof optionsMap] || [];
      }

      if (cat === 'system') {
        const optionsMap = {
          'none': [],
          'config': ['system_config'],
          'documents': ['view_document_types', 'create_document_types', 'manage_document_types', 'delete_document_types'],
          'sports': ['view_sport_types', 'create_sport_types', 'manage_sport_types', 'delete_sport_types'],
          'full': ['system_config', 'view_document_types', 'create_document_types', 'manage_document_types', 'delete_document_types', 'view_sport_types', 'create_sport_types', 'manage_sport_types', 'delete_sport_types']
        };
        return optionsMap[level as keyof typeof optionsMap] || [];
      }

      if (cat === 'public_pages') {
        const optionsMap = {
          'none': [],
          'view': ['view_public_pages'],
          'manage': ['manage_public_pages', 'view_public_pages'],
          'create': ['create_public_pages', 'view_public_pages'],
          'edit': ['edit_public_pages', 'view_public_pages'],
          'full': ['manage_public_pages', 'view_public_pages', 'create_public_pages', 'edit_public_pages', 'delete_public_pages']
        };
        return optionsMap[level as keyof typeof optionsMap] || [];
      }

      return [];
    };

    const selectedPermissions = getOptionsForCategory(category);
    
    setFormData(prev => {
      let newPermissions = [...prev.permissions];
      
      // Definir patrones de permisos por categoría para remover
      const removePatterns = {
        'users': ['view_users', 'create_users', 'manage_users', 'delete_users'],
        'roles': ['view_roles', 'create_roles', 'manage_roles', 'delete_roles'],
        'venues': ['view_venues', 'create_venues', 'manage_venues', 'delete_venues'],
        'tournaments': ['view_tournaments', 'create_tournaments', 'manage_tournaments', 'delete_tournaments'],
        'teams': ['view_teams', 'create_teams', 'manage_teams', 'delete_teams'],
        'matches': ['view_matches', 'assign_referees', 'upload_results', 'report_incidents', 'view_referee_matches', 'upload_match_results'],
        'reports': ['view_calendars', 'view_statistics', 'view_calendar', 'view_dashboard'],
        'system': ['system_config', 'view_document_types', 'create_document_types', 'manage_document_types', 'delete_document_types', 'view_sport_types', 'create_sport_types', 'manage_sport_types', 'delete_sport_types'],
        'public_pages': ['manage_public_pages', 'view_public_pages', 'create_public_pages', 'edit_public_pages', 'delete_public_pages']
      };
      
      // Remover todos los permisos de esta categoría
      const permsToRemove = removePatterns[category as keyof typeof removePatterns] || [];
      newPermissions = newPermissions.filter(p => !permsToRemove.includes(p));
      
      // Agregar los nuevos permisos
      selectedPermissions.forEach((perm: string) => {
        if (!newPermissions.includes(perm)) {
          newPermissions.push(perm);
        }
      });
      
      return {
        ...prev,
        permissions: newPermissions
      };
    });
  };



  // Verificar acceso a la página
  if (!canViewRoles && !canCreateRoles && !canManageRoles) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div 
          className="p-6 rounded-lg border-l-4 text-center"
          style={{ 
            backgroundColor: '#fef2f2',
            borderColor: '#dc2626'
          }}
        >
          <h2 className="text-xl font-bold mb-2" style={{ color: '#dc2626' }}>
            Acceso Denegado
          </h2>
          <p style={{ color: '#7f1d1d' }}>
            No tienes permisos para acceder a la gestión de roles.
          </p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-t-4 rounded-full animate-spin mx-auto mb-4" 
               style={{ 
                 borderColor: '#e5e7eb', 
                 borderTopColor: '#034078' 
               }}>
          </div>
          <p style={{ color: '#001F54' }}>Cargando roles...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold" style={{ color: '#0A1128' }}>
            Gestión de Roles
          </h1>
          <p className="mt-2" style={{ color: '#001F54' }}>
            Administra los roles del sistema y sus permisos asociados
          </p>
        </div>
        {canCreateRoles && (
          <Button 
            onClick={handleCreateRole}
            className="text-white font-medium"
            style={{ backgroundColor: '#034078' }}
          >
            <Plus size={20} className="mr-2" />
            Crear Rol
          </Button>
        )}
      </div>

      {/* Mensaje informativo para usuarios con permisos limitados */}
      {canViewRoles && !canCreateRoles && !canManageRoles && (
        <div 
          className="mb-6 p-4 rounded-lg border-l-4"
          style={{ 
            backgroundColor: '#e0f2fe',
            borderColor: '#0288d1'
          }}
        >
          <p className="text-sm" style={{ color: '#01579b' }}>
            ℹ️ Tienes permiso de solo lectura. Puedes ver los roles pero no crear, editar o eliminar.
          </p>
        </div>
      )}
      
      {canViewRoles && canCreateRoles && !canManageRoles && (
        <div 
          className="mb-6 p-4 rounded-lg border-l-4"
          style={{ 
            backgroundColor: '#fff8e1',
            borderColor: '#ff8f00'
          }}
        >
          <p className="text-sm" style={{ color: '#e65100' }}>
            ℹ️ Puedes ver y crear roles, pero no editarlos o eliminarlos.
          </p>
        </div>
      )}

      {/* Roles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {roles.map((role) => (
          <Card key={role.id} className="p-6 hover:shadow-lg transition-shadow" style={{ backgroundColor: '#FEFCFB' }}>
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className={`
                  w-12 h-12 rounded-full flex items-center justify-center
                `} style={{ 
                  backgroundColor: role.isAdmin ? '#1282A2' : '#034078' 
                }}>
                  <Shield className="text-white" size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-lg" style={{ color: '#0A1128' }}>
                    {role.name}
                  </h3>
                  <p className="text-sm" style={{ color: '#001F54' }}>
                    {role.description}
                  </p>
                </div>
              </div>
              
              {!role.isAdmin && canManageRoles && (
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleEditRole(role)}
                    className="p-2 rounded-lg transition-colors"
                    style={{ color: '#034078' }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f3f4f6'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    <Edit3 size={16} />
                  </button>
                  <button
                    onClick={() => handleDeleteRole(role.id)}
                    className="p-2 rounded-lg transition-colors"
                    style={{ color: '#dc2626' }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#fef2f2'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span style={{ color: '#001F54' }}>Permisos:</span>
                <span className="font-medium" style={{ color: '#0A1128' }}>
                  {role.permissions.length} de {permissions.length}
                </span>
              </div>
              
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="h-2 rounded-full transition-all"
                  style={{ 
                    width: `${(role.permissions.length / permissions.length) * 100}%`,
                    backgroundColor: '#1282A2'
                  }}
                />
              </div>

              <div className="flex items-center space-x-2 text-sm" style={{ color: '#001F54' }}>
                <Users size={14} />
                <span>
                  {role.isAdmin ? 'Administrador del sistema' : 'Rol personalizado'}
                </span>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Modal de Crear/Editar Rol */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: 'rgba(10, 17, 40, 0.4)' }}>
          <div className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-xl shadow-2xl" style={{ backgroundColor: '#FEFCFB' }}>
            {/* Header del Modal */}
            <div className="px-6 py-4 text-white flex-shrink-0" style={{ backgroundColor: '#034078' }}>
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold">
                  {editingRole ? 'Editar Rol' : 'Crear Nuevo Rol'}
                </h2>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* Content con scroll */}
            <div className="p-6 overflow-y-auto flex-1">
              {/* Información del Rol */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: '#0A1128' }}>
                    Nombre del Rol
                  </label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Ej: Manager de Torneos"
                    className="w-full"
                    style={{ 
                      backgroundColor: '#FEFCFB',
                      borderColor: '#034078',
                      color: '#0A1128'
                    }}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: '#0A1128' }}>
                    Descripción
                  </label>
                  <Input
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Breve descripción del rol"
                    className="w-full"
                    style={{ 
                      backgroundColor: '#FEFCFB',
                      borderColor: '#034078',
                      color: '#0A1128'
                    }}
                  />
                </div>
              </div>

              {/* Permisos por Categoría */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold" style={{ color: '#0A1128' }}>
                    Permisos del Rol
                  </h3>
                  <div className="text-sm" style={{ color: '#001F54' }}>
                    {formData.permissions.length} de {permissions.length} permisos seleccionados
                  </div>
                </div>
                
                {formData.permissions.length === 0 && (
                  <div 
                    className="mb-4 p-3 rounded-lg border-l-4"
                    style={{ 
                      backgroundColor: '#fef3c7',
                      borderColor: '#d97706'
                    }}
                  >
                    <p className="text-sm" style={{ color: '#92400e' }}>
                      ⚠️ Debes seleccionar al menos un permiso para crear el rol.
                    </p>
                  </div>
                )}
                
                <div className="space-y-8">
                  {/* Sección: Gestión Principal */}
                  <div>
                    <div className="mb-4 pb-2 border-b-2" style={{ borderColor: '#034078' }}>
                      <h3 className="text-lg font-bold flex items-center" style={{ color: '#034078' }}>
                        <Users size={20} className="mr-2" />
                        Gestión Principal
                      </h3>
                      <p className="text-sm" style={{ color: '#001F54' }}>
                        Control de usuarios, roles y estructura organizacional
                      </p>
                    </div>
                    <div className="space-y-4">
                      {[
                        { category: 'users', label: 'Gestión de Usuarios' },
                        { category: 'roles', label: 'Gestión de Roles' }
                      ].map(({ category, label }) => (
                        <PermissionSelector
                          key={category}
                          category={category}
                          categoryLabel={label}
                          currentPermissions={formData.permissions}
                          onChange={handleCategoryPermissionChange}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Sección: Infraestructura Deportiva */}
                  <div>
                    <div className="mb-4 pb-2 border-b-2" style={{ borderColor: '#1282A2' }}>
                      <h3 className="text-lg font-bold flex items-center" style={{ color: '#1282A2' }}>
                        <MapPin size={20} className="mr-2" />
                        Infraestructura Deportiva
                      </h3>
                      <p className="text-sm" style={{ color: '#001F54' }}>
                        Administración de sedes, torneos y equipos
                      </p>
                    </div>
                    <div className="space-y-4">
                      {[
                        { category: 'venues', label: 'Gestión de Sedes' },
                        { category: 'tournaments', label: 'Gestión de Torneos' },
                        { category: 'teams', label: 'Gestión de Equipos' }
                      ].map(({ category, label }) => (
                        <PermissionSelector
                          key={category}
                          category={category}
                          categoryLabel={label}
                          currentPermissions={formData.permissions}
                          onChange={handleCategoryPermissionChange}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Sección: Operaciones de Partidos */}
                  <div>
                    <div className="mb-4 pb-2 border-b-2" style={{ borderColor: '#ff6b35' }}>
                      <h3 className="text-lg font-bold flex items-center" style={{ color: '#ff6b35' }}>
                        <Target size={20} className="mr-2" />
                        Partidos y Arbitraje
                      </h3>
                      <p className="text-sm" style={{ color: '#001F54' }}>
                        Control de partidos, árbitros, resultados e incidentes
                      </p>
                    </div>
                    <div className="space-y-4">
                      <PermissionSelector
                        category="matches"
                        categoryLabel="Partidos y Arbitraje"
                        currentPermissions={formData.permissions}
                        onChange={handleCategoryPermissionChange}
                      />
                    </div>
                  </div>

                  {/* Sección: Información y Reportes */}
                  <div>
                    <div className="mb-4 pb-2 border-b-2" style={{ borderColor: '#9c27b0' }}>
                      <h3 className="text-lg font-bold flex items-center" style={{ color: '#9c27b0' }}>
                        <BarChart3 size={20} className="mr-2" />
                        Reportes y Estadísticas
                      </h3>
                      <p className="text-sm" style={{ color: '#001F54' }}>
                        Acceso a calendarios, estadísticas y reportes
                      </p>
                    </div>
                    <div className="space-y-4">
                      <PermissionSelector
                        category="reports"
                        categoryLabel="Reportes y Estadísticas"
                        currentPermissions={formData.permissions}
                        onChange={handleCategoryPermissionChange}
                      />
                    </div>
                  </div>

                  {/* Sección: Configuración del Sistema */}
                  <div>
                    <div className="mb-4 pb-2 border-b-2" style={{ borderColor: '#607d8b' }}>
                      <h3 className="text-lg font-bold flex items-center" style={{ color: '#607d8b' }}>
                        <Settings size={20} className="mr-2" />
                        Configuración del Sistema
                      </h3>
                      <p className="text-sm" style={{ color: '#001F54' }}>
                        Acceso a configuraciones avanzadas del sistema
                      </p>
                    </div>
                    <div className="space-y-4">
                      <PermissionSelector
                        category="system"
                        categoryLabel="Configuración del Sistema"
                        currentPermissions={formData.permissions}
                        onChange={handleCategoryPermissionChange}
                      />
                    </div>
                  </div>

                  {/* Sección: Páginas Públicas */}
                  <div>
                    <div className="mb-4 pb-2 border-b-2" style={{ borderColor: '#034078' }}>
                      <h3 className="text-lg font-bold flex items-center" style={{ color: '#034078' }}>
                        <Globe size={20} className="mr-2" />
                        Páginas Públicas
                      </h3>
                      <p className="text-sm" style={{ color: '#001F54' }}>
                        Control de contenido y acceso a páginas para usuarios no autenticados
                      </p>
                    </div>
                    <div className="space-y-4">
                      <PermissionSelector
                        category="public_pages"
                        categoryLabel="Páginas Públicas"
                        currentPermissions={formData.permissions}
                        onChange={handleCategoryPermissionChange}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer del Modal */}
            <div className="px-6 py-4 flex justify-end space-x-3 flex-shrink-0 border-t" style={{ backgroundColor: '#f9fafb', borderColor: '#e5e7eb' }}>
              <button
                onClick={() => setShowCreateModal(false)}
                className="inline-flex items-center px-4 py-2 font-medium rounded-md border transition-colors"
                style={{ 
                  borderColor: '#034078',
                  color: '#034078',
                  backgroundColor: 'transparent'
                }}
              >
                Cancelar
              </button>
              <button
                onClick={handleSaveRole}
                disabled={!formData.name.trim() || formData.permissions.length === 0}
                className="inline-flex items-center px-4 py-2 text-white font-medium rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ 
                  backgroundColor: (!formData.name.trim() || formData.permissions.length === 0) ? '#9ca3af' : '#034078',
                  border: 'none'
                }}
                title={
                  !formData.name.trim() 
                    ? 'Ingresa un nombre para el rol' 
                    : formData.permissions.length === 0 
                    ? 'Selecciona al menos un permiso' 
                    : ''
                }
              >
                <Save size={16} className="mr-2" />
                {editingRole ? 'Actualizar Rol' : 'Crear Rol'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Diálogo de Confirmación */}
      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        onClose={() => setConfirmDialog({ isOpen: false, roleId: '', roleName: '' })}
        onConfirm={confirmDeleteRole}
        title="Eliminar Rol"
        message={`¿Estás seguro de que quieres eliminar el rol "${confirmDialog.roleName}"? Esta acción no se puede deshacer.`}
        confirmText="Eliminar"
        cancelText="Cancelar"
        type="danger"
        icon={<Trash2 size={24} />}
      />
    </div>
  );
} 