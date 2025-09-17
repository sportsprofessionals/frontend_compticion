'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Edit3, Trash2, Users, Save, X, Eye, EyeOff, Shield, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { usersService, User, CreateUserRequest, UpdateUserRequest } from '@/services/users';
import { rolesService } from '@/services/roles';
import DocumentTypeService, { DocumentType } from '@/services/documentTypes';
import { venuesService, Venue } from '@/services/venues';
import toast from 'react-hot-toast';

// Interfaces locales
interface Role {
  id: string;
  name: string;
  description: string;
  permissions: string[];
  isAdmin: boolean;
  createdAt: string;
  updatedAt: string;
}

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [documentTypes, setDocumentTypes] = useState<DocumentType[]>([]);
  const [venues, setVenues] = useState<Venue[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadingRoles, setLoadingRoles] = useState(true);
  const [loadingDocumentTypes, setLoadingDocumentTypes] = useState(true);
  const [loadingVenues, setLoadingVenues] = useState(true);

  // Estados para búsqueda y paginación
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);
  const perPage = 10;

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    first_name: '',
    last_name: '',
    document_type_id: 0,
    document_number: '',
    is_active: true,
    role_id: 0,
  });

  // Estado para manejo de múltiples sedes
  const [selectedVenues, setSelectedVenues] = useState<number[]>([]);
  const [primaryVenueId, setPrimaryVenueId] = useState<number>(0);

  // Estado para el diálogo de confirmación
  const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false,
    userId: 0,
    userEmail: ''
  });

  // Cargar datos iniciales
  const loadUsers = useCallback(async (search?: string, page?: number) => {
    setIsLoading(true);
    try {
      const response = await usersService.getAllUsers({
        search: search || searchTerm,
        page: page || currentPage,
        per_page: perPage
      });
      setUsers(response.users);
      setTotalUsers(response.total);
      setTotalPages(response.pages);
      setCurrentPage(response.page);
    } catch (error) {
      console.error('Error al cargar usuarios:', error);
      toast.error('Error al cargar los usuarios');
    } finally {
      setIsLoading(false);
    }
  }, [searchTerm, currentPage, perPage]);

  const loadRoles = useCallback(async () => {
    setLoadingRoles(true);
    try {
      // Usar el endpoint que filtra roles según permisos del usuario actual
      const response = await rolesService.getRolesForAssignment();
      if (response.success && response.data) {
        setRoles(response.data);
      } else {
        toast.error('Error al cargar los roles');
      }
    } catch (error) {
      console.error('Error al cargar roles:', error);
      toast.error('Error al cargar los roles');
    } finally {
      setLoadingRoles(false);
    }
  }, []);

  const loadDocumentTypes = useCallback(async () => {
    setLoadingDocumentTypes(true);
    try {
      const response = await DocumentTypeService.getAll();
      if (response.success && response.data) {
        setDocumentTypes(response.data);
      } else {
        toast.error('Error al cargar los tipos de documento');
      }
    } catch (error) {
      console.error('Error al cargar tipos de documento:', error);
      toast.error('Error al cargar los tipos de documento');
    } finally {
      setLoadingDocumentTypes(false);
    }
  }, []);

  const loadVenues = useCallback(async () => {
    setLoadingVenues(true);
    try {
      const response = await venuesService.getAvailableForUserCreation();
      if (response.success && response.data) {
        setVenues(response.data);
      } else {
        toast.error('Error al cargar las sedes disponibles');
      }
    } catch (error) {
      console.error('Error al cargar sedes:', error);
      toast.error('Error al cargar las sedes disponibles');
    } finally {
      setLoadingVenues(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
    loadRoles();
    loadDocumentTypes();
    loadVenues();
  }, [loadUsers, loadRoles, loadDocumentTypes, loadVenues]);

  // Función para manejar la búsqueda
  const handleSearch = (term: string) => {
    setSearchTerm(term);
    setCurrentPage(1); // Resetear a la primera página
    loadUsers(term, 1);
  };

  // Función para manejar cambio de página
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    loadUsers(searchTerm, page);
  };

  const handleCreateUser = () => {
    setEditingUser(null);
    setFormData({
      email: '',
      password: '',
      first_name: '',
      last_name: '',
      document_type_id: 0,
      document_number: '',
      is_active: true,
      role_id: 0,
    });
    setSelectedVenues([]);
    setPrimaryVenueId(0);
    setShowCreateModal(true);
  };

  const handleEditUser = (user: User) => {
    setEditingUser(user);
    setFormData({
      email: user.email,
      password: '', // No mostrar contraseña
      first_name: user.firstName,
      last_name: user.lastName,
      document_type_id: user.documentType?.id || 0,
      document_number: user.documentNumber || '',
      is_active: user.isActive,
      role_id: user.role ? parseInt(user.role.id.toString()) : 0,
    });
    // TODO: Cargar múltiples sedes del usuario
    setSelectedVenues(user.venue?.id ? [user.venue.id] : []);
    setPrimaryVenueId(user.venue?.id || 0);
    setShowEditModal(true);
  };

  const handleSaveUser = async () => {
    try {
      // Validaciones básicas
      if (!formData.email.trim()) {
        toast.error('El email es requerido');
        return;
      }
      if (!editingUser && !formData.password.trim()) {
        toast.error('La contraseña es requerida');
        return;
      }
      if (!formData.first_name.trim()) {
        toast.error('El nombre es requerido');
        return;
      }
      if (!formData.last_name.trim()) {
        toast.error('El apellido es requerido');
        return;
      }
      if (!formData.document_type_id) {
        toast.error('El tipo de documento es requerido');
        return;
      }
      if (!formData.document_number.trim()) {
        toast.error('El número de documento es requerido');
        return;
      }
      if (!formData.role_id) {
        toast.error('El rol es requerido');
        return;
      }
      if (selectedVenues.length === 0) {
        toast.error('Debe seleccionar al menos una sede');
        return;
      }
      if (!primaryVenueId || !selectedVenues.includes(primaryVenueId)) {
        toast.error('Debe seleccionar una sede principal válida');
        return;
      }

      let response;
      if (editingUser) {
        // Actualizar usuario existente
        const updateData: UpdateUserRequest = { 
          ...formData,
          venue_ids: selectedVenues,
          primary_venue_id: primaryVenueId
        };
        if (!formData.password.trim()) {
          delete updateData.password; // No actualizar contraseña si está vacía
        }
        response = await usersService.updateUser(editingUser.id, updateData);
        toast.success(response.message || 'Usuario actualizado exitosamente');
        setShowEditModal(false);
      } else {
        // Crear nuevo usuario
        const createData: CreateUserRequest = {
          ...formData,
          venue_ids: selectedVenues,
          primary_venue_id: primaryVenueId
        };
        response = await usersService.createUser(createData);
        toast.success(response.message || 'Usuario creado exitosamente');
        setShowCreateModal(false);
      }
      
      loadUsers();
    } catch (error) {
      console.error('Error al guardar usuario:', error);
      toast.error(error instanceof Error ? error.message : 'Error al guardar el usuario');
    }
  };

  const inputClassName = "w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-gray-900 placeholder-gray-500";
  const selectClassName = "w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white text-gray-900";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gestión de Usuarios</h1>
          <p className="text-gray-600 mt-2">Administrar usuarios del sistema</p>
        </div>
        <Button 
          onClick={handleCreateUser}
          className="flex items-center gap-2"
        >
          <Plus size={20} />
          Crear Usuario
        </Button>
      </div>

      {/* Lista de usuarios */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-blue-600" />
            <h2 className="text-xl font-semibold text-gray-900">Usuarios Registrados</h2>
            {totalUsers > 0 && (
              <span className="bg-blue-100 text-blue-800 text-sm px-2 py-1 rounded-full">
                {totalUsers} usuario{totalUsers !== 1 ? 's' : ''}
              </span>
            )}
          </div>
          
          {/* Barra de búsqueda */}
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="text"
                placeholder="Buscar por nombre, email o documento..."
                value={searchTerm}
                onChange={(e) => handleSearch(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent w-80"
              />
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="text-gray-600 mt-2">Cargando usuarios...</p>
          </div>
        ) : users.length === 0 ? (
          <div className="text-center py-8">
            <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No hay usuarios registrados</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Usuario</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Email</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Documento</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Rol</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Sede</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Estado</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                          <span className="text-blue-600 text-sm font-semibold">
                            {user.firstName[0]}{user.lastName[0]}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{user.fullName}</p>
                          {user.isAdmin && (
                            <span className="inline-flex items-center gap-1 px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded-full">
                              <Shield size={12} />
                              Admin
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-gray-700">{user.email}</td>
                    <td className="py-3 px-4">
                      {user.documentType && user.documentNumber ? (
                        <div className="text-sm">
                          <span className="font-mono bg-gray-100 px-2 py-1 rounded text-xs">
                            {user.documentType.code}
                          </span>
                          <p className="text-gray-600 mt-1">{user.documentNumber}</p>
                        </div>
                      ) : (
                        <span className="text-gray-400">No especificado</span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      {user.role ? (
                        <span className="inline-flex items-center px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full">
                          {user.role.name}
                        </span>
                      ) : (
                        <span className="text-gray-400">Sin rol</span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      {user.venue ? (
                        <div className="text-sm">
                          <p className="font-medium text-gray-900">{user.venue.name}</p>
                          <p className="text-gray-600">{user.venue.city}</p>
                        </div>
                      ) : (
                        <span className="text-gray-400">Sin sede</span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center px-3 py-1 text-sm rounded-full ${
                        user.isActive 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {user.isActive ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEditUser(user)}
                          title="Editar usuario"
                        >
                          <Edit3 size={16} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-red-600 hover:text-red-800"
                          onClick={() => setConfirmDialog({
                            isOpen: true,
                            userId: user.id,
                            userEmail: user.email
                          })}
                        >
                          <Trash2 size={16} />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Paginación */}
        {!isLoading && totalPages > 1 && (
          <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-200">
            <div className="text-sm text-gray-600">
              Mostrando {users.length} de {totalUsers} usuarios
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
              >
                <ChevronLeft size={16} />
                Anterior
              </Button>
              
              <div className="flex items-center gap-1">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }

                  return (
                    <Button
                      key={pageNum}
                      variant={currentPage === pageNum ? "default" : "ghost"}
                      size="sm"
                      onClick={() => handlePageChange(pageNum)}
                      className="w-8 h-8 p-0"
                    >
                      {pageNum}
                    </Button>
                  );
                })}
              </div>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
              >
                Siguiente
                <ChevronRight size={16} />
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* Modal para crear/editar usuario */}
      {(showCreateModal || showEditModal) && (
        <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl border border-gray-200">
            <div className="flex-shrink-0 p-6 border-b border-gray-200 bg-gray-50 rounded-t-xl">
              <h3 className="text-xl font-bold text-gray-900">
                {editingUser ? 'Editar Usuario' : 'Crear Nuevo Usuario'}
              </h3>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6">
              <div className="space-y-6">
                {/* Información personal */}
                <div>
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">Información Personal</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Nombre <span className="text-red-500">*</span>
                      </label>
                      <Input
                        type="text"
                        value={formData.first_name}
                        onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                        className={inputClassName}
                        placeholder="Nombres del usuario"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Apellido <span className="text-red-500">*</span>
                      </label>
                      <Input
                        type="text"
                        value={formData.last_name}
                        onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                        className={inputClassName}
                        placeholder="Apellidos del usuario"
                      />
                    </div>
                  </div>
                </div>

                {/* Documento de identidad */}
                <div>
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">Documento de Identidad</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Tipo de Documento <span className="text-red-500">*</span>
                      </label>
                      {loadingDocumentTypes ? (
                        <div className="text-center py-2">Cargando...</div>
                      ) : (
                        <select
                          value={formData.document_type_id}
                          onChange={(e) => setFormData({ ...formData, document_type_id: parseInt(e.target.value) })}
                          className={selectClassName}
                        >
                          <option value={0}>Seleccionar tipo</option>
                          {documentTypes.map((docType) => (
                            <option key={docType.id} value={docType.id}>
                              {docType.code} - {docType.name}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Número de Documento <span className="text-red-500">*</span>
                      </label>
                      <Input
                        type="text"
                        value={formData.document_number}
                        onChange={(e) => setFormData({ ...formData, document_number: e.target.value })}
                        className={inputClassName}
                        placeholder="Número de identificación"
                      />
                    </div>
                  </div>
                </div>

                {/* Información de acceso */}
                <div>
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">Información de Acceso</h4>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Email <span className="text-red-500">*</span>
                      </label>
                      <Input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className={inputClassName}
                        placeholder="correo@ejemplo.com"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Contraseña <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <Input
                          type={showPassword ? "text" : "password"}
                          value={formData.password}
                          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                          className={`${inputClassName} pr-12`}
                          placeholder="Mínimo 6 caracteres"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                        >
                          {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Asignaciones */}
                <div>
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">Asignaciones</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Rol <span className="text-red-500">*</span>
                      </label>
                      {loadingRoles ? (
                        <div className="text-center py-2">Cargando...</div>
                      ) : (
                        <select
                          value={formData.role_id}
                          onChange={(e) => setFormData({ ...formData, role_id: parseInt(e.target.value) })}
                          className={selectClassName}
                        >
                          <option value={0}>Seleccionar rol</option>
                          {roles.map((role) => (
                            <option key={role.id} value={parseInt(role.id)}>
                              {role.name} - {role.description}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Sedes <span className="text-red-500">*</span>
                      </label>
                      {loadingVenues ? (
                        <div className="text-center py-2">Cargando...</div>
                      ) : (
                        <div className="space-y-3">
                          {venues.map((venue) => (
                            <div key={venue.id} className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
                              <input
                                type="checkbox"
                                id={`venue-${venue.id}`}
                                checked={selectedVenues.includes(venue.id)}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setSelectedVenues([...selectedVenues, venue.id]);
                                    if (selectedVenues.length === 0) {
                                      setPrimaryVenueId(venue.id);
                                    }
                                  } else {
                                    setSelectedVenues(selectedVenues.filter(id => id !== venue.id));
                                    if (primaryVenueId === venue.id) {
                                      setPrimaryVenueId(selectedVenues.find(id => id !== venue.id) || 0);
                                    }
                                  }
                                }}
                                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                              />
                              <div className="flex-1">
                                <label htmlFor={`venue-${venue.id}`} className="cursor-pointer">
                                  <div className="font-medium text-gray-900">{venue.name}</div>
                                  <div className="text-sm text-gray-600">{venue.city}</div>
                                </label>
                              </div>
                              {selectedVenues.includes(venue.id) && (
                                <div className="flex items-center gap-2">
                                  <input
                                    type="radio"
                                    name="primary-venue"
                                    checked={primaryVenueId === venue.id}
                                    onChange={() => setPrimaryVenueId(venue.id)}
                                    className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                                  />
                                  <span className="text-xs text-blue-600 font-medium">Principal</span>
                                </div>
                              )}
                            </div>
                          ))}
                          {selectedVenues.length === 0 && (
                            <p className="text-sm text-gray-500 italic">Seleccione al menos una sede</p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Estado */}
                <div>
                  <label className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={formData.is_active}
                      onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                      className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className="text-sm font-semibold text-gray-700">Usuario activo</span>
                  </label>
                </div>
              </div>
            </div>
            
            <div className="flex-shrink-0 flex justify-end gap-3 p-6 border-t border-gray-200 bg-gray-50 rounded-b-xl">
              <Button 
                variant="ghost" 
                onClick={() => {
                  setShowCreateModal(false);
                  setShowEditModal(false);
                }}
                className="flex items-center gap-2"
              >
                <X size={16} />
                Cancelar
              </Button>
              <Button 
                onClick={handleSaveUser}
                className="flex items-center gap-2"
              >
                <Save size={16} />
                {editingUser ? 'Actualizar Usuario' : 'Crear Usuario'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Diálogo de confirmación para eliminar */}
      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        title="Eliminar Usuario"
        message={`¿Estás seguro de que quieres eliminar el usuario "${confirmDialog.userEmail}"?`}
        type="danger"
        onConfirm={async () => {
          // TODO: Implementar eliminación
          toast.success('Funcionalidad de eliminación pendiente de implementar');
        }}
        onClose={() => setConfirmDialog({ ...confirmDialog, isOpen: false })}
      />
    </div>
  );
} 