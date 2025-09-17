"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { toast } from "react-hot-toast";
import {
  Building2,
  Plus,
  Edit,
  Trash2,
  MapPin,
  Users,
  Clock,
  Trophy,
  Settings,
  LogOut,
  FileText,
  CreditCard,
  CheckCircle,
} from "lucide-react";
import { venuesService, Venue } from "@/services/venues";
import SportTypeService, { SportType, CreateSportTypeData } from "@/services/sportTypes";
import DocumentTypeService, { DocumentType, CreateDocumentTypeData } from "@/services/documentTypes";
import { authService } from "@/services/auth";
import { useRouter } from "next/navigation";

const inputClassName = "w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-900 placeholder-gray-500 shadow-sm";
const textareaClassName = "w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-900 placeholder-gray-500 shadow-sm resize-none";

export default function ConfigPage() {
  const router = useRouter();
  
  // Estados para sedes
  const [venues, setVenues] = useState<Venue[]>([]);
  const [loadingVenues, setLoadingVenues] = useState(true);
  const [showVenueModal, setShowVenueModal] = useState(false);
  const [editingVenue, setEditingVenue] = useState<Venue | null>(null);
  const [venueFormData, setVenueFormData] = useState({
    name: "",
    address: "",
    city: "",
    capacity: undefined,
    phone: "",
    email: "",
    description: "",
  });

  // Estados para tipos de deporte
  const [sportTypes, setSportTypes] = useState<SportType[]>([]);
  const [loadingSportTypes, setLoadingSportTypes] = useState(true);
  const [showSportTypeModal, setShowSportTypeModal] = useState(false);
  const [editingSportType, setEditingSportType] = useState<SportType | null>(null);
  const [sportTypeFormData, setSportTypeFormData] = useState<CreateSportTypeData>({
    name: "",
    description: "",
    playersPerTeam: 11,
    maxPlayersBench: 7,
    matchDurationMinutes: 90,
  });

  // Estados para tipos de documentos
  const [documentTypes, setDocumentTypes] = useState<DocumentType[]>([]);
  const [loadingDocumentTypes, setLoadingDocumentTypes] = useState(true);
  const [showDocumentTypeModal, setShowDocumentTypeModal] = useState(false);
  const [editingDocumentType, setEditingDocumentType] = useState<DocumentType | null>(null);
  const [documentTypeFormData, setDocumentTypeFormData] = useState<CreateDocumentTypeData>({
    name: "",
    code: "",
    description: "",
    requiresExpiration: false,
  });

  // Estados para confirmación
  const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false,
    title: "",
    message: "",
    onConfirm: () => {},
    type: "danger" as "danger" | "warning" | "info",
  });

  // Cargar datos
  const loadVenues = useCallback(async () => {
    setLoadingVenues(true);
    try {
      const result = await venuesService.getAll();
      if (result.success) {
        setVenues(result.data);
      } else {
        toast.error(result.error || "Error al cargar las sedes");
      }
    } finally {
      setLoadingVenues(false);
    }
  }, []);

  const loadSportTypes = useCallback(async () => {
    setLoadingSportTypes(true);
    try {
      const result = await SportTypeService.getAll();
      if (result.success) {
        setSportTypes(result.data);
      } else {
        toast.error(result.error || "Error al cargar los tipos de deporte");
      }
    } finally {
      setLoadingSportTypes(false);
    }
  }, []);

  const loadDocumentTypes = useCallback(async () => {
    setLoadingDocumentTypes(true);
    try {
      const result = await DocumentTypeService.getAll();
      if (result.success) {
        setDocumentTypes(result.data);
      } else {
        toast.error(result.error || "Error al cargar los tipos de documentos");
      }
    } finally {
      setLoadingDocumentTypes(false);
    }
  }, []);

  useEffect(() => {
    loadVenues();
    loadSportTypes();
    loadDocumentTypes();
  }, [loadVenues, loadSportTypes, loadDocumentTypes]);

  // Funciones para sedes
  const handleCreateVenue = () => {
    setEditingVenue(null);
    setVenueFormData({
      name: "",
      address: "",
      city: "",
      capacity: undefined,
      phone: "",
      email: "",
      description: "",
    });
    setShowVenueModal(true);
  };

  const handleEditVenue = (venue: Venue) => {
    setEditingVenue(venue);
    setVenueFormData({
      name: venue.name,
      address: venue.address,
      city: venue.city,
      capacity: venue.capacity,
      phone: venue.phone || "",
      email: venue.email || "",
      description: venue.description || "",
    });
    setShowVenueModal(true);
  };

  const handleSaveVenue = async () => {
    try {
      let result;
      if (editingVenue) {
        result = await venuesService.update(editingVenue.id, venueFormData);
      } else {
        result = await venuesService.create(venueFormData);
      }

      if (result.success) {
        toast.success(result.message || `Sede ${editingVenue ? "actualizada" : "creada"} exitosamente`);
        setShowVenueModal(false);
        loadVenues();
      } else {
        toast.error(result.error || "Error al guardar la sede");
      }
    } catch {
      toast.error("Error al guardar la sede");
    }
  };

  const handleDeleteVenue = (venue: Venue) => {
    setConfirmDialog({
      isOpen: true,
      title: "Eliminar Sede",
      message: `¿Estás seguro de que quieres eliminar la sede "${venue.name}"?`,
      type: "danger",
      onConfirm: async () => {
        try {
          const result = await venuesService.delete(venue.id);
          if (result.success) {
            toast.success(result.message || "Sede eliminada exitosamente");
            loadVenues();
          } else {
            toast.error(result.error || "Error al eliminar la sede");
          }
        } catch {
          toast.error("Error al eliminar la sede");
        }
        setConfirmDialog({ ...confirmDialog, isOpen: false });
      },
    });
  };

  // Funciones para tipos de deporte
  const handleCreateSportType = () => {
    setEditingSportType(null);
    setSportTypeFormData({
      name: "",
      description: "",
      playersPerTeam: 11,
      maxPlayersBench: 7,
      matchDurationMinutes: 90,
    });
    setShowSportTypeModal(true);
  };

  const handleEditSportType = (sportType: SportType) => {
    setEditingSportType(sportType);
    setSportTypeFormData({
      name: sportType.name,
      description: sportType.description || "",
      playersPerTeam: sportType.playersPerTeam,
      maxPlayersBench: sportType.maxPlayersBench,
      matchDurationMinutes: sportType.matchDurationMinutes,
    });
    setShowSportTypeModal(true);
  };

  const handleSaveSportType = async () => {
    try {
      let result;
      if (editingSportType) {
        result = await SportTypeService.update(editingSportType.id, sportTypeFormData);
      } else {
        result = await SportTypeService.create(sportTypeFormData);
      }

      if (result.success) {
        toast.success(result.message || `Tipo de deporte ${editingSportType ? "actualizado" : "creado"} exitosamente`);
        setShowSportTypeModal(false);
        loadSportTypes();
      } else {
        toast.error(result.error || "Error al guardar el tipo de deporte");
      }
    } catch {
      toast.error("Error al guardar el tipo de deporte");
    }
  };

  const handleDeleteSportType = (sportType: SportType) => {
    setConfirmDialog({
      isOpen: true,
      title: "Eliminar Tipo de Deporte",
      message: `¿Estás seguro de que quieres eliminar el tipo de deporte "${sportType.name}"?`,
      type: "danger",
      onConfirm: async () => {
        try {
          const result = await SportTypeService.delete(sportType.id);
          if (result.success) {
            toast.success(result.message || "Tipo de deporte eliminado exitosamente");
            loadSportTypes();
          } else {
            toast.error(result.error || "Error al eliminar el tipo de deporte");
          }
        } catch {
          toast.error("Error al eliminar el tipo de deporte");
        }
        setConfirmDialog({ ...confirmDialog, isOpen: false });
      },
    });
  };

  const handleInitializeDefaults = async () => {
    try {
      const result = await SportTypeService.initializeDefaults();
      if (result.success) {
        toast.success(result.message || "Tipos de deporte por defecto creados");
        loadSportTypes();
      } else {
        toast.error(result.error || "Error al inicializar tipos de deporte");
      }
    } catch {
      toast.error("Error al inicializar tipos de deporte");
    }
  };

  // Funciones para tipos de documentos
  const handleCreateDocumentType = () => {
    setEditingDocumentType(null);
    setDocumentTypeFormData({
      name: "",
      code: "",
      description: "",
      requiresExpiration: false,
    });
    setShowDocumentTypeModal(true);
  };

  const handleEditDocumentType = (documentType: DocumentType) => {
    setEditingDocumentType(documentType);
    setDocumentTypeFormData({
      name: documentType.name,
      code: documentType.code,
      description: documentType.description || "",
      requiresExpiration: documentType.requiresExpiration,
    });
    setShowDocumentTypeModal(true);
  };

  const handleSaveDocumentType = async () => {
    try {
      let result;
      if (editingDocumentType) {
        result = await DocumentTypeService.update(editingDocumentType.id, documentTypeFormData);
      } else {
        result = await DocumentTypeService.create(documentTypeFormData);
      }

      if (result.success) {
        toast.success(result.message || `Tipo de documento ${editingDocumentType ? "actualizado" : "creado"} exitosamente`);
        setShowDocumentTypeModal(false);
        loadDocumentTypes();
      } else {
        toast.error(result.error || "Error al guardar el tipo de documento");
      }
    } catch {
      toast.error("Error al guardar el tipo de documento");
    }
  };

  const handleDeleteDocumentType = (documentType: DocumentType) => {
    setConfirmDialog({
      isOpen: true,
      title: "Eliminar Tipo de Documento",
      message: `¿Estás seguro de que quieres eliminar el tipo de documento "${documentType.name}"?`,
      type: "danger",
      onConfirm: async () => {
        try {
          const result = await DocumentTypeService.delete(documentType.id);
          if (result.success) {
            toast.success(result.message || "Tipo de documento eliminado exitosamente");
            loadDocumentTypes();
          } else {
            toast.error(result.error || "Error al eliminar el tipo de documento");
          }
        } catch {
          toast.error("Error al eliminar el tipo de documento");
        }
        setConfirmDialog({ ...confirmDialog, isOpen: false });
      },
    });
  };

  const handleInitializeDefaultDocuments = async () => {
    try {
      const result = await DocumentTypeService.initializeDefaults();
      if (result.success) {
        toast.success(result.message || "Tipos de documentos por defecto creados");
        loadDocumentTypes();
      } else {
        toast.error(result.error || "Error al inicializar tipos de documentos");
      }
    } catch {
      toast.error("Error al inicializar tipos de documentos");
    }
  };

  const handleLogout = () => {
    setConfirmDialog({
      isOpen: true,
      title: "Cerrar Sesión",
      message: "¿Estás seguro de que quieres cerrar sesión?",
      type: "warning",
      onConfirm: () => {
        authService.logout();
        router.push("/login");
        setConfirmDialog({ ...confirmDialog, isOpen: false });
      },
    });
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          <Settings className="h-8 w-8 text-blue-600" />
          <h1 className="text-3xl font-bold text-gray-900">Configuración del Sistema</h1>
        </div>
        <Button
          onClick={handleLogout}
          variant="outline"
          className="flex items-center gap-2 text-red-600 border-red-600 hover:bg-red-50"
        >
          <LogOut size={20} />
          Cerrar Sesión
        </Button>
      </div>

      {/* Sección de Sedes */}
      <Card>
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-3">
              <Building2 className="h-6 w-6 text-blue-600" />
              <h2 className="text-xl font-semibold text-gray-900">Gestión de Sedes</h2>
            </div>
            <Button onClick={handleCreateVenue} className="flex items-center gap-2">
              <Plus size={20} />
              Nueva Sede
            </Button>
          </div>

          {loadingVenues ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="text-gray-600 mt-2">Cargando sedes...</p>
            </div>
          ) : venues.length === 0 ? (
            <div className="text-center py-8">
              <Building2 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No hay sedes registradas</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {venues.map((venue) => (
                <div key={venue.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <h3 className="font-semibold text-gray-900 mb-2">{venue.name}</h3>
                  <div className="space-y-1 text-sm text-gray-600 mb-4">
                    <div className="flex items-center gap-2">
                      <MapPin size={14} />
                      <span>{venue.address}, {venue.city}</span>
                    </div>
                    {venue.capacity && (
                      <div className="flex items-center gap-2">
                        <Users size={14} />
                        <span>Capacidad: {venue.capacity} personas</span>
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEditVenue(venue)}
                      className="flex items-center gap-1"
                    >
                      <Edit size={14} />
                      Editar
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDeleteVenue(venue)}
                      className="flex items-center gap-1 text-red-600 border-red-600 hover:bg-red-50"
                    >
                      <Trash2 size={14} />
                      Eliminar
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>

      {/* Sección de Tipos de Deporte */}
      <Card>
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-3">
              <Trophy className="h-6 w-6 text-blue-600" />
              <h2 className="text-xl font-semibold text-gray-900">Tipos de Deporte</h2>
            </div>
            <div className="flex gap-2">
              <Button 
                onClick={handleInitializeDefaults} 
                variant="outline"
                className="flex items-center gap-2"
              >
                <Settings size={20} />
                Crear Por Defecto
              </Button>
              <Button onClick={handleCreateSportType} className="flex items-center gap-2">
                <Plus size={20} />
                Nuevo Tipo
              </Button>
            </div>
          </div>

          {loadingSportTypes ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="text-gray-600 mt-2">Cargando tipos de deporte...</p>
            </div>
          ) : sportTypes.length === 0 ? (
            <div className="text-center py-8">
              <Trophy className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No hay tipos de deporte registrados</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {sportTypes.map((sportType) => (
                <div key={sportType.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <h3 className="font-semibold text-gray-900 mb-2">{sportType.name}</h3>
                  {sportType.description && (
                    <p className="text-sm text-gray-600 mb-3">{sportType.description}</p>
                  )}
                  <div className="space-y-1 text-sm text-gray-600 mb-4">
                    <div className="flex items-center gap-2">
                      <Users size={14} />
                      <span>{sportType.playersPerTeam} jugadores por equipo</span>
                    </div>
                    {sportType.maxPlayersBench && (
                      <div className="flex items-center gap-2">
                        <Users size={14} />
                        <span>{sportType.maxPlayersBench} suplentes máximo</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <Clock size={14} />
                      <span>{sportType.matchDurationMinutes} minutos de duración</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEditSportType(sportType)}
                      className="flex items-center gap-1"
                    >
                      <Edit size={14} />
                      Editar
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDeleteSportType(sportType)}
                      className="flex items-center gap-1 text-red-600 border-red-600 hover:bg-red-50"
                    >
                      <Trash2 size={14} />
                      Eliminar
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>

      {/* Sección de Tipos de Documentos */}
      <Card>
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-3">
              <FileText className="h-6 w-6 text-blue-600" />
              <h2 className="text-xl font-semibold text-gray-900">Tipos de Documentos</h2>
            </div>
            <div className="flex gap-2">
              <Button 
                onClick={handleInitializeDefaultDocuments} 
                variant="outline"
                className="flex items-center gap-2"
              >
                <Settings size={20} />
                Crear Por Defecto
              </Button>
              <Button onClick={handleCreateDocumentType} className="flex items-center gap-2">
                <Plus size={20} />
                Nuevo Tipo
              </Button>
            </div>
          </div>

          {loadingDocumentTypes ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="text-gray-600 mt-2">Cargando tipos de documentos...</p>
            </div>
          ) : documentTypes.length === 0 ? (
            <div className="text-center py-8">
              <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No hay tipos de documentos registrados</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {documentTypes.map((documentType) => (
                <div key={documentType.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-2 mb-2">
                    <CreditCard className="h-5 w-5 text-blue-600" />
                    <h3 className="font-semibold text-gray-900">{documentType.name}</h3>
                  </div>
                  <div className="bg-gray-100 text-gray-800 text-xs font-mono px-2 py-1 rounded mb-2 inline-block">
                    {documentType.code}
                  </div>
                  {documentType.description && (
                    <p className="text-sm text-gray-600 mb-3">{documentType.description}</p>
                  )}
                  <div className="flex items-center gap-2 mb-4">
                    {documentType.requiresExpiration ? (
                      <div className="flex items-center gap-1 text-orange-600">
                        <Clock size={14} />
                        <span className="text-xs">Requiere expiración</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1 text-green-600">
                        <CheckCircle size={14} />
                        <span className="text-xs">Sin expiración</span>
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEditDocumentType(documentType)}
                      className="flex items-center gap-1"
                    >
                      <Edit size={14} />
                      Editar
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDeleteDocumentType(documentType)}
                      className="flex items-center gap-1 text-red-600 border-red-600 hover:bg-red-50"
                    >
                      <Trash2 size={14} />
                      Eliminar
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>

      {/* Modal para Sedes */}
      {showVenueModal && (
        <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl border border-gray-200">
            <div className="flex-shrink-0 p-6 border-b border-gray-200 bg-gray-50 rounded-t-xl">
              <h3 className="text-xl font-bold text-gray-900">
                {editingVenue ? "Editar Sede" : "Nueva Sede"}
              </h3>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Nombre <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={venueFormData.name}
                    onChange={(e) => setVenueFormData({ ...venueFormData, name: e.target.value })}
                    className={inputClassName}
                    placeholder="Nombre de la sede"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Ciudad <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={venueFormData.city}
                    onChange={(e) => setVenueFormData({ ...venueFormData, city: e.target.value })}
                    className={inputClassName}
                    placeholder="Ciudad"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Dirección <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={venueFormData.address}
                    onChange={(e) => setVenueFormData({ ...venueFormData, address: e.target.value })}
                    className={inputClassName}
                    placeholder="Dirección completa"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Capacidad
                  </label>
                  <input
                    type="number"
                    value={venueFormData.capacity || ""}
                    onChange={(e) => setVenueFormData({ ...venueFormData, capacity: e.target.value ? parseInt(e.target.value) : undefined })}
                    className={inputClassName}
                    placeholder="Número de personas"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Teléfono
                  </label>
                  <input
                    type="tel"
                    value={venueFormData.phone}
                    onChange={(e) => setVenueFormData({ ...venueFormData, phone: e.target.value })}
                    className={inputClassName}
                    placeholder="Número de teléfono"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    value={venueFormData.email}
                    onChange={(e) => setVenueFormData({ ...venueFormData, email: e.target.value })}
                    className={inputClassName}
                    placeholder="correo@ejemplo.com"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Descripción
                  </label>
                  <textarea
                    value={venueFormData.description}
                    onChange={(e) => setVenueFormData({ ...venueFormData, description: e.target.value })}
                    className={textareaClassName}
                    rows={3}
                    placeholder="Descripción adicional de la sede"
                  />
                </div>
              </div>
            </div>

            <div className="flex-shrink-0 p-6 border-t border-gray-200 bg-gray-50 rounded-b-xl flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setShowVenueModal(false)}
              >
                Cancelar
              </Button>
              <Button
                onClick={handleSaveVenue}
                disabled={!venueFormData.name || !venueFormData.address || !venueFormData.city}
              >
                {editingVenue ? "Actualizar" : "Crear"} Sede
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Modal para Tipos de Deporte */}
      {showSportTypeModal && (
        <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md max-h-[90vh] flex flex-col shadow-2xl border border-gray-200">
            <div className="flex-shrink-0 p-6 border-b border-gray-200 bg-gray-50 rounded-t-xl">
              <h3 className="text-xl font-bold text-gray-900">
                {editingSportType ? "Editar Tipo de Deporte" : "Nuevo Tipo de Deporte"}
              </h3>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Nombre <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={sportTypeFormData.name}
                    onChange={(e) => setSportTypeFormData({ ...sportTypeFormData, name: e.target.value })}
                    className={inputClassName}
                    placeholder="Nombre del deporte"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Descripción
                  </label>
                  <input
                    type="text"
                    value={sportTypeFormData.description}
                    onChange={(e) => setSportTypeFormData({ ...sportTypeFormData, description: e.target.value })}
                    className={inputClassName}
                    placeholder="Descripción del deporte"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Jugadores por Equipo <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    value={sportTypeFormData.playersPerTeam}
                    onChange={(e) => setSportTypeFormData({ ...sportTypeFormData, playersPerTeam: parseInt(e.target.value) || 0 })}
                    className={inputClassName}
                    min="1"
                    max="30"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Suplentes Máximo
                  </label>
                  <input
                    type="number"
                    value={sportTypeFormData.maxPlayersBench || ""}
                    onChange={(e) => setSportTypeFormData({ ...sportTypeFormData, maxPlayersBench: e.target.value ? parseInt(e.target.value) : undefined })}
                    className={inputClassName}
                    min="0"
                    max="20"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Duración del Partido (minutos) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    value={sportTypeFormData.matchDurationMinutes}
                    onChange={(e) => setSportTypeFormData({ ...sportTypeFormData, matchDurationMinutes: parseInt(e.target.value) || 0 })}
                    className={inputClassName}
                    min="1"
                    max="300"
                  />
                </div>
              </div>
            </div>

            <div className="flex-shrink-0 p-6 border-t border-gray-200 bg-gray-50 rounded-b-xl flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setShowSportTypeModal(false)}
              >
                Cancelar
              </Button>
              <Button
                onClick={handleSaveSportType}
                disabled={!sportTypeFormData.name || sportTypeFormData.playersPerTeam <= 0 || sportTypeFormData.matchDurationMinutes <= 0}
              >
                {editingSportType ? "Actualizar" : "Crear"} Tipo
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Modal para Tipos de Documentos */}
      {showDocumentTypeModal && (
        <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md max-h-[90vh] flex flex-col shadow-2xl border border-gray-200">
            <div className="flex-shrink-0 p-6 border-b border-gray-200 bg-gray-50 rounded-t-xl">
              <h3 className="text-xl font-bold text-gray-900">
                {editingDocumentType ? "Editar Tipo de Documento" : "Nuevo Tipo de Documento"}
              </h3>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Nombre <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={documentTypeFormData.name}
                    onChange={(e) => setDocumentTypeFormData({ ...documentTypeFormData, name: e.target.value })}
                    className={inputClassName}
                    placeholder="Nombre del tipo de documento"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Código <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={documentTypeFormData.code}
                    onChange={(e) => setDocumentTypeFormData({ ...documentTypeFormData, code: e.target.value.toUpperCase() })}
                    className={inputClassName}
                    placeholder="CC, PAS, TI, etc."
                    maxLength={10}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Descripción
                  </label>
                  <textarea
                    value={documentTypeFormData.description}
                    onChange={(e) => setDocumentTypeFormData({ ...documentTypeFormData, description: e.target.value })}
                    className={textareaClassName}
                    rows={3}
                    placeholder="Descripción del tipo de documento"
                  />
                </div>

                <div>
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={documentTypeFormData.requiresExpiration}
                      onChange={(e) => setDocumentTypeFormData({ ...documentTypeFormData, requiresExpiration: e.target.checked })}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className="text-sm font-semibold text-gray-700">
                      Requiere fecha de expiración
                    </span>
                  </label>
                  <p className="text-xs text-gray-500 mt-1 ml-7">
                    Marca esta opción si el documento tiene fecha de vencimiento
                  </p>
                </div>
              </div>
            </div>

            <div className="flex-shrink-0 p-6 border-t border-gray-200 bg-gray-50 rounded-b-xl flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setShowDocumentTypeModal(false)}
              >
                Cancelar
              </Button>
              <Button
                onClick={handleSaveDocumentType}
                disabled={!documentTypeFormData.name || !documentTypeFormData.code}
              >
                {editingDocumentType ? "Actualizar" : "Crear"} Tipo
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Diálogo de Confirmación */}
      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        onClose={() => setConfirmDialog({ ...confirmDialog, isOpen: false })}
        onConfirm={confirmDialog.onConfirm}
        title={confirmDialog.title}
        message={confirmDialog.message}
        type={confirmDialog.type}
        icon={confirmDialog.type === "danger" ? <Trash2 size={24} /> : <LogOut size={24} />}
      />
    </div>
  );
} 