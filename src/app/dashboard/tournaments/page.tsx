'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { TournamentCard } from '@/components/ui/TournamentCard';
import { TournamentTypeSelector } from '@/components/ui/TournamentTypeSelector';
import { tournamentsApi, Tournament, TournamentType, CreateTournamentData } from '@/services/tournaments';
import { Plus, Search } from 'lucide-react';
import TeamsService, { Team } from '@/services/teams';

interface CreateTournamentFormData {
  name: string;
  description: string;
  tournamentType: 'single_elimination' | 'double_elimination' | 'round_robin' | 'group_stage_knockout' | 'swiss_system';
  sportTypeId: string;
  maxTeams: string;
  startDate: string;
  endDate: string;
  registrationDeadline: string;
  prizeDescription: string;
  rules: string;
}

export default function TorneosPage() {
  const router = useRouter();
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Estado del formulario de creación
  const [selectedTournamentType, setSelectedTournamentType] = useState<TournamentType | null>(null);
  const [availableTeams, setAvailableTeams] = useState<Team[]>([]);
  const [selectedTeams, setSelectedTeams] = useState<number[]>([]);
  const [loadingTeams, setLoadingTeams] = useState(false);
  const [formData, setFormData] = useState<CreateTournamentFormData>({
    name: '',
    description: '',
    tournamentType: 'single_elimination',
    sportTypeId: '1', // Por defecto fútbol
    maxTeams: '16',
    startDate: '',
    endDate: '',
    registrationDeadline: '',
    prizeDescription: '',
    rules: ''
  });
  const [isCreating, setIsCreating] = useState(false);

  // Cargar torneos
  const loadTournaments = async () => {
    try {
      setLoading(true);
      const response = await tournamentsApi.getTournaments({
        search: searchTerm,
        status: statusFilter,
        page: 1,
        per_page: 12
      });
      
      setTournaments(response.tournaments ?? []);
    } catch (err) {
      setError('Error al cargar los torneos');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTournaments();
  }, [searchTerm, statusFilter]);

  // Manejar creación de torneo
  const handleCreateTournament = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTournamentType) return;

    // Validar que se hayan seleccionado equipos
    if (selectedTeams.length === 0) {
      setError('Debes seleccionar al menos un equipo para el torneo');
      return;
    }

    setIsCreating(true);
    try {
      const tournamentData: CreateTournamentData = {
        name: formData.name,
        description: formData.description || undefined,
        tournamentType: formData.tournamentType,
        sportTypeId: parseInt(formData.sportTypeId),
        maxTeams: parseInt(formData.maxTeams),
        startDate: formData.startDate || undefined,
        endDate: formData.endDate || undefined,
        registrationDeadline: formData.registrationDeadline || undefined,
        prizeDescription: formData.prizeDescription || undefined,
        rules: formData.rules || undefined
      };

      const createdTournament = await tournamentsApi.createTournament(tournamentData);
      
      // Registrar equipos seleccionados en el torneo
      for (const teamId of selectedTeams) {
        try {
          await tournamentsApi.registerTeam(createdTournament.id, { teamId });
        } catch (teamError) {
          console.warn(`Error al registrar equipo ${teamId}:`, teamError);
        }
      }
      
      // Resetear formulario
      setFormData({
        name: '',
        description: '',
        tournamentType: 'single_elimination',
        sportTypeId: '1',
        maxTeams: '16',
        startDate: '',
        endDate: '',
        registrationDeadline: '',
        prizeDescription: '',
        rules: ''
      });
      setSelectedTournamentType(null);
      setSelectedTeams([]);
      setShowCreateForm(false);
      
      // Recargar lista
      loadTournaments();
    } catch (err) {
      console.error('Error al crear torneo:', err);
      setError('Error al crear el torneo');
    } finally {
      setIsCreating(false);
    }
  };

  // Cargar equipos de la sede
  const loadAvailableTeams = async () => {
    setLoadingTeams(true);
    try {
      const result = await TeamsService.getTeams({ per_page: 100 });
      if (result.success && result.data) {
        setAvailableTeams(result.data.teams);
      }
    } catch (error) {
      console.error('Error al cargar equipos:', error);
    } finally {
      setLoadingTeams(false);
    }
  };

  // Manejar selección de tipo de torneo
  const handleTournamentTypeSelect = (type: TournamentType) => {
    setSelectedTournamentType(type);
    setFormData(prev => ({
      ...prev,
      tournamentType: type.type as 'single_elimination' | 'double_elimination',
      maxTeams: type.requiresPowerOfTwo ? '16' : '12'
    }));
    
    // Cargar equipos cuando se selecciona el tipo
    loadAvailableTeams();
    // Limpiar equipos seleccionados
    setSelectedTeams([]);
  };

  // Manejar selección de equipos
  const handleTeamSelection = (teamId: number, isSelected: boolean) => {
    if (isSelected) {
      if (selectedTeams.length < parseInt(formData.maxTeams)) {
        setSelectedTeams(prev => [...prev, teamId]);
      }
    } else {
      setSelectedTeams(prev => prev.filter(id => id !== teamId));
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestión de Torneos</h1>
          <p className="mt-2 text-gray-600">
            Crea y administra torneos de eliminación directa y doble eliminación
          </p>
        </div>
        <Button
          onClick={() => setShowCreateForm(true)}
          className="mt-4 sm:mt-0"
        >
          <Plus className="w-4 h-4 mr-2" />
          Crear Torneo
        </Button>
      </div>

      {/* Filtros */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Buscar torneos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
          <div className="sm:w-48">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Todos los estados</option>
              <option value="draft">Borrador</option>
              <option value="registration">Inscripciones</option>
              <option value="in_progress">En progreso</option>
              <option value="completed">Completado</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Error */}
      {error && (
        <Card className="p-4 border-red-200 bg-red-50">
          <p className="text-red-600">{error}</p>
        </Card>
      )}

      {/* Lista de torneos */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="p-6 animate-pulse">
              <div className="space-y-4">
                <div className="h-6 bg-gray-200 rounded"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-20 bg-gray-200 rounded"></div>
              </div>
            </Card>
          ))}
        </div>
      ) : tournaments.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="max-w-md mx-auto">
            <div className="text-6xl mb-4">🏆</div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              No hay torneos
            </h3>
            <p className="text-gray-600 mb-6">
              Crea tu primer torneo para comenzar a organizar competiciones deportivas.
            </p>
            <Button onClick={() => setShowCreateForm(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Crear Primer Torneo
            </Button>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tournaments.map((tournament) => (
            <TournamentCard
              key={tournament.id}
              tournament={tournament}
              onDelete={async (tournamentId) => {
                try {
                  await tournamentsApi.deleteTournament(tournamentId);
                  loadTournaments();
                } catch {
                  setError('Error al eliminar el torneo');
                }
              }}
              onStart={async (tournamentId) => {
                try {
                  await tournamentsApi.startTournament(tournamentId);
                  loadTournaments();
                } catch {
                  setError('Error al iniciar el torneo');
                }
              }}
              onView={(tournament) => {
                router.push(`/dashboard/tournaments/${tournament.id}`);
              }}
              onEdit={(tournament) => {
                console.log('Editar torneo:', tournament);
              }}
              onRegisterTeam={(tournamentId) => {
                console.log('Registrar equipo en torneo:', tournamentId);
              }}
            />
          ))}
        </div>
      )}

      {/* Modal de creación */}
      {showCreateForm && (
        <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
          {/* Overlay completamente transparente */}
          <div className="fixed inset-0 transition-opacity" onClick={() => setShowCreateForm(false)}></div>
          
          {/* Contenedor del modal */}
          <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
            <div className="relative transform overflow-hidden rounded-lg bg-white text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-4xl" onClick={(e) => e.stopPropagation()}>
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-gray-900" id="modal-title">Crear Nuevo Torneo</h3>
                  <button
                    onClick={() => setShowCreateForm(false)}
                    className="text-gray-400 hover:text-gray-500"
                  >
                    <span className="sr-only">Cerrar</span>
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                <form onSubmit={handleCreateTournament} className="space-y-6">
                  {/* Selector de tipo de torneo */}
                  <TournamentTypeSelector
                    selectedType={selectedTournamentType?.type}
                    onSelect={handleTournamentTypeSelect}
                    disabled={isCreating}
                  />

                  {selectedTournamentType && (
                    <div className="space-y-4">
                      {/* Información básica */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                            Nombre del torneo *
                          </label>
                          <input
                            type="text"
                            id="name"
                            required
                            value={formData.name}
                            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-500"
                            placeholder="Ej: Copa de Fútbol 2024"
                          />
                        </div>

                        <div>
                          <label htmlFor="maxTeams" className="block text-sm font-medium text-gray-700 mb-1">
                            Máximo de equipos *
                          </label>
                          <select
                            id="maxTeams"
                            required
                            value={formData.maxTeams}
                            onChange={(e) => {
                              setFormData(prev => ({ ...prev, maxTeams: e.target.value }));
                              // Limpiar selección si excede el nuevo máximo
                              setSelectedTeams(prev => prev.slice(0, parseInt(e.target.value)));
                            }}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
                          >
                            {selectedTournamentType.requiresPowerOfTwo ? (
                              <>
                                <option value="4">4 equipos</option>
                                <option value="8">8 equipos</option>
                                <option value="16">16 equipos</option>
                                <option value="32">32 equipos</option>
                                <option value="64">64 equipos</option>
                              </>
                            ) : (
                              <>
                                <option value="4">4 equipos</option>
                                <option value="6">6 equipos</option>
                                <option value="8">8 equipos</option>
                                <option value="12">12 equipos</option>
                                <option value="16">16 equipos</option>
                                <option value="20">20 equipos</option>
                                <option value="24">24 equipos</option>
                                <option value="32">32 equipos</option>
                              </>
                            )}
                          </select>
                        </div>
                      </div>

                      <div>
                        <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                          Descripción
                        </label>
                        <textarea
                          id="description"
                          rows={3}
                          value={formData.description}
                          onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-500"
                          placeholder="Describe el torneo, sus objetivos y características especiales..."
                        />
                      </div>

                      {/* Equipos disponibles */}
                      <div>
                        <h4 className="text-sm font-medium text-gray-700 mb-3">
                          Selecciona Equipos ({selectedTeams.length} de {formData.maxTeams} máximo)
                        </h4>
                        {loadingTeams ? (
                          <div className="flex items-center justify-center py-8">
                            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500"></div>
                            <span className="ml-2 text-gray-600">Cargando equipos...</span>
                          </div>
                        ) : availableTeams.length === 0 ? (
                          <div className="text-center py-8 bg-gray-50 rounded-lg">
                            <div className="text-gray-500">
                              <div className="text-4xl mb-2">⚽</div>
                              <p>No hay equipos disponibles en esta sede</p>
                              <p className="text-sm">Crea equipos primero para poder inscribirlos</p>
                            </div>
                          </div>
                        ) : (
                          <div className="max-h-60 overflow-y-auto space-y-2 border border-gray-200 rounded-lg p-3">
                            {availableTeams.map((team) => {
                              const isSelected = selectedTeams.includes(team.id);
                              const isDisabled = !isSelected && selectedTeams.length >= parseInt(formData.maxTeams);
                              
                              return (
                                <div 
                                  key={team.id} 
                                  className={`flex items-center p-3 rounded-lg border cursor-pointer transition-colors ${
                                    isSelected 
                                      ? 'bg-blue-50 border-blue-200' 
                                      : isDisabled 
                                        ? 'bg-gray-50 border-gray-200 opacity-50 cursor-not-allowed'
                                        : 'bg-white border-gray-200 hover:bg-gray-50'
                                  }`}
                                  onClick={() => !isDisabled && handleTeamSelection(team.id, !isSelected)}
                                >
                                  <input
                                    type="checkbox"
                                    checked={isSelected}
                                    onChange={(e) => handleTeamSelection(team.id, e.target.checked)}
                                    disabled={isDisabled}
                                    className="mr-3 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                  />
                                  <div className="flex-1">
                                    <h5 className="font-medium text-gray-900">{team.name}</h5>
                                    <p className="text-sm text-gray-600">
                                      {team.playersCount} jugadores • {team.sportType.name}
                                    </p>
                                  </div>
                                  <div className="text-right">
                                    {isSelected ? (
                                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                        Seleccionado
                                      </span>
                                    ) : (
                                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                        Disponible
                                      </span>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                        {selectedTeams.length > 0 && (
                          <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                            <p className="text-sm text-blue-700">
                              <strong>{selectedTeams.length} equipos seleccionados</strong> para participar en el torneo
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Acciones */}
                  <div className="flex justify-end space-x-3 pt-6 border-t">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowCreateForm(false)}
                      disabled={isCreating}
                    >
                      Cancelar
                    </Button>
                                      <Button
                    type="submit"
                    disabled={!selectedTournamentType || isCreating || selectedTeams.length === 0}
                  >
                    {isCreating ? 'Creando...' : `Crear Torneo${selectedTeams.length > 0 ? ` con ${selectedTeams.length} equipos` : ''}`}
                  </Button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
