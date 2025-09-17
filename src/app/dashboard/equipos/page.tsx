'use client';

import { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-hot-toast';
import { Plus, Trash2, Users, Save, Search, Trophy, Shield } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import TeamsService, { Team, CreateTeamData, CreatePlayerData } from '@/services/teams';
import SportTypeService, { SportType } from '@/services/sportTypes';

export default function TeamsPage() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [sportTypes, setSportTypes] = useState<SportType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedSportType, setSelectedSportType] = useState<SportType | null>(null);
  
  const [teamFormData, setTeamFormData] = useState({
    name: '',
    description: '',
    sportTypeId: 0
  });
  
  const [players, setPlayers] = useState<CreatePlayerData[]>([]);

  // Cargar equipos
  const loadTeams = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await TeamsService.getTeams({ search: searchTerm });
      if (response.success && response.data) {
        setTeams(response.data.teams);
      } else {
        toast.error(response.error || 'Error al cargar equipos');
      }
    } catch (error) {
      console.error('Error al cargar equipos:', error);
      toast.error('Error al cargar los equipos');
    } finally {
      setIsLoading(false);
    }
  }, [searchTerm]);

  // Cargar tipos de deporte
  const loadSportTypes = useCallback(async () => {
    try {
      const response = await SportTypeService.getAll();
      if (response.success && response.data) {
        setSportTypes(response.data);
      } else {
        toast.error('Error al cargar tipos de deporte');
      }
    } catch (error) {
      console.error('Error al cargar tipos de deporte:', error);
      toast.error('Error al cargar los tipos de deporte');
    }
  }, []);

  useEffect(() => {
    loadTeams();
    loadSportTypes();
  }, [loadTeams, loadSportTypes]);

  const handleCreateTeam = () => {
    setTeamFormData({ name: '', description: '', sportTypeId: 0 });
    setPlayers([]);
    setSelectedSportType(null);
    setShowCreateModal(true);
  };

  const handleSportTypeSelect = (sportTypeId: number) => {
    const sportType = sportTypes.find(st => st.id === sportTypeId);
    setSelectedSportType(sportType || null);
    setTeamFormData({ ...teamFormData, sportTypeId });
    setPlayers([]);
  };

  const getMaxPlayersAllowed = (): number => {
    if (!selectedSportType) return 0;
    
    const maxStarters = selectedSportType.playersPerTeam;
    const maxSubs = selectedSportType.maxPlayersBench || 0;
    
    return maxStarters + maxSubs;
  };

  const canAddMorePlayers = (): boolean => {
    if (!selectedSportType) return false;
    
    const maxAllowed = getMaxPlayersAllowed();
    return players.length < maxAllowed;
  };

  const addPlayer = () => {
    if (!selectedSportType || !canAddMorePlayers()) return;
    
    const currentStarters = players.filter(p => p.isStarter).length;
    const currentSubs = players.filter(p => !p.isStarter).length;
    
    // Determinar si debe ser titular o suplente según disponibilidad
    const maxStarters = selectedSportType.playersPerTeam;
    const maxSubs = selectedSportType.maxPlayersBench || 0;
    
    let shouldBeStarter = true;
    
    // Si ya tenemos el máximo de titulares, debe ser suplente
    if (currentStarters >= maxStarters) {
      shouldBeStarter = false;
    }
    // Si ya tenemos el máximo de suplentes, debe ser titular
    else if (currentSubs >= maxSubs) {
      shouldBeStarter = true;
    }
    // Si hay espacio en ambos, preferir titular
    else {
      shouldBeStarter = true;
    }
    
    const newPlayer: CreatePlayerData = {
      fullName: '',
      jerseyNumber: getNextAvailableJersey(),
      age: 18,
      identificationNumber: '',
      isCaptain: false,
      isStarter: shouldBeStarter
    };
    
    setPlayers([...players, newPlayer]);
  };

  const getNextAvailableJersey = () => {
    const usedNumbers = players.map(p => p.jerseyNumber);
    for (let i = 1; i <= 99; i++) {
      if (!usedNumbers.includes(i)) {
        return i;
      }
    }
    return 1;
  };

  const removePlayer = (index: number) => {
    setPlayers(players.filter((_, i) => i !== index));
  };

  const updatePlayer = (index: number, field: keyof CreatePlayerData, value: string | number | boolean) => {
    const updatedPlayers = [...players];
    
    if (field === 'isCaptain' && value) {
      updatedPlayers.forEach((p, i) => {
        if (i !== index) p.isCaptain = false;
      });
    }

    // Validar límites al cambiar de titular a suplente o viceversa
    if (field === 'isStarter' && selectedSportType) {
      const currentStarters = updatedPlayers.filter(p => p.isStarter).length;
      const currentSubs = updatedPlayers.filter(p => !p.isStarter).length;
      
      const maxStarters = selectedSportType.playersPerTeam;
      const maxSubs = selectedSportType.maxPlayersBench || 0;
      
      // Si intenta marcar como titular pero ya hay el máximo
      if (value === true && !updatedPlayers[index].isStarter && currentStarters >= maxStarters) {
        toast.error(`No se pueden agregar más titulares. Máximo ${maxStarters} permitidos.`);
        return;
      }
      
      // Si intenta marcar como suplente pero ya hay el máximo
      if (value === false && updatedPlayers[index].isStarter && currentSubs >= maxSubs) {
        toast.error(`No se pueden agregar más suplentes. Máximo ${maxSubs} permitidos.`);
        return;
      }
    }

    updatedPlayers[index] = { ...updatedPlayers[index], [field]: value };
    setPlayers(updatedPlayers);
  };

  const handleSaveTeam = async () => {
    if (!teamFormData.name.trim() || !selectedSportType || players.length === 0) {
      toast.error('Complete todos los campos requeridos');
      return;
    }

    const captains = players.filter(p => p.isCaptain);
    if (captains.length !== 1) {
      toast.error('Debe designar exactamente un capitán');
      return;
    }

    try {
      const teamData: CreateTeamData = {
        name: teamFormData.name,
        description: teamFormData.description,
        sportTypeId: teamFormData.sportTypeId,
        players
      };

      const result = await TeamsService.createTeam(teamData);

      if (result.success) {
        toast.success('Equipo creado exitosamente');
        setShowCreateModal(false);
        loadTeams();
      } else {
        toast.error(result.error || 'Error al crear el equipo');
      }
    } catch (error) {
      console.error('Error al crear equipo:', error);
      toast.error('Error al crear el equipo');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gestión de Equipos</h1>
          <p className="text-gray-600">Administra los equipos de tu sede</p>
        </div>
        <Button onClick={handleCreateTeam} className="bg-blue-600 hover:bg-blue-700">
          <Plus size={20} className="mr-2" />
          Nuevo Equipo
        </Button>
      </div>

      {/* Lista de equipos */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-blue-600" />
            <h2 className="text-xl font-semibold text-gray-900">Equipos Registrados</h2>
          </div>
          
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
            <input
              type="text"
              placeholder="Buscar equipos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="text-gray-600 mt-2">Cargando equipos...</p>
          </div>
        ) : teams.length === 0 ? (
          <div className="text-center py-8">
            <Trophy className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No hay equipos registrados</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {teams.map((team) => (
              <div key={team.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">{team.name}</h3>
                    <p className="text-sm text-blue-600">{team.sportType.name}</p>
                  </div>
                </div>

                {team.description && (
                  <p className="text-sm text-gray-600 mb-3">{team.description}</p>
                )}

                <div className="space-y-2 text-sm text-gray-600 mb-4">
                  <div className="flex items-center gap-2">
                    <Users size={14} />
                    <span>{team.playersCount} jugadores</span>
                  </div>
                  {team.captain && (
                    <div className="flex items-center gap-2">
                      <Shield size={14} />
                      <span>Capitán: {team.captain.fullName}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Modal crear equipo */}
      {showCreateModal && (
        <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-xl font-bold text-gray-900">Crear Nuevo Equipo</h3>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6">
              <div className="space-y-6">
                {/* Información básica */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Nombre del Equipo <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={teamFormData.name}
                      onChange={(e) => setTeamFormData({ ...teamFormData, name: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 bg-white"
                      placeholder="Nombre del equipo"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Tipo de Deporte <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={teamFormData.sportTypeId}
                      onChange={(e) => handleSportTypeSelect(parseInt(e.target.value))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 bg-white"
                    >
                      <option value={0}>Seleccionar deporte</option>
                      {sportTypes.map((sport) => (
                        <option key={sport.id} value={sport.id}>
                          {sport.name} ({sport.playersPerTeam} jugadores)
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Descripción
                  </label>
                  <textarea
                    value={teamFormData.description}
                    onChange={(e) => setTeamFormData({ ...teamFormData, description: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 bg-white"
                    rows={3}
                    placeholder="Descripción del equipo (opcional)"
                  />
                </div>

                {/* Información del deporte seleccionado */}
                {selectedSportType && (
                  <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                    <h4 className="font-semibold text-blue-900 mb-2">Límites para {selectedSportType.name}:</h4>
                    <div className="text-sm text-blue-800 space-y-1">
                      <p>• Máximo {selectedSportType.playersPerTeam} jugadores titulares</p>
                      {selectedSportType.maxPlayersBench && (
                        <p>• Máximo {selectedSportType.maxPlayersBench} jugadores suplentes</p>
                      )}
                      <p>• Total máximo: {getMaxPlayersAllowed()} jugadores por equipo</p>
                      <p>• Duración del partido: {selectedSportType.matchDurationMinutes} minutos</p>
                    </div>
                  </div>
                )}

                {/* Jugadores */}
                {selectedSportType && (
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h4 className="text-lg font-semibold text-gray-900">
                          Jugadores ({players.length}/{getMaxPlayersAllowed()} agregados)
                        </h4>
                        <div className="text-sm text-gray-600 mt-1">
                          <span className="mr-4">
                            Titulares: {players.filter(p => p.isStarter).length}/{selectedSportType.playersPerTeam}
                          </span>
                          <span>
                            Suplentes: {players.filter(p => !p.isStarter).length}/{selectedSportType.maxPlayersBench || 0}
                          </span>
                        </div>
                      </div>
                      <Button 
                        onClick={addPlayer} 
                        size="sm" 
                        variant="outline"
                        disabled={!canAddMorePlayers()}
                      >
                        <Plus size={16} className="mr-1" />
                        Agregar Jugador
                      </Button>
                    </div>

                    {players.length === 0 ? (
                      <div className="text-center py-8 border-2 border-dashed border-gray-300 rounded-lg">
                        <Users className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                        <p className="text-gray-600">No hay jugadores agregados</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {players.map((player, index) => (
                          <div key={index} className="border border-gray-200 rounded-lg p-4">
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                  Nombre Completo
                                </label>
                                <input
                                  type="text"
                                  value={player.fullName}
                                  onChange={(e) => updatePlayer(index, 'fullName', e.target.value)}
                                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 bg-white"
                                  placeholder="Nombre completo"
                                />
                              </div>
                              
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                  Dorsal
                                </label>
                                <input
                                  type="number"
                                  value={player.jerseyNumber}
                                  onChange={(e) => updatePlayer(index, 'jerseyNumber', parseInt(e.target.value) || 1)}
                                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 bg-white"
                                  min="1"
                                  max="99"
                                />
                              </div>
                              
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                  Edad
                                </label>
                                <input
                                  type="number"
                                  value={player.age}
                                  onChange={(e) => updatePlayer(index, 'age', parseInt(e.target.value) || 18)}
                                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 bg-white"
                                  min="16"
                                  max="45"
                                />
                              </div>
                              
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                  Identificación
                                </label>
                                <input
                                  type="text"
                                  value={player.identificationNumber}
                                  onChange={(e) => updatePlayer(index, 'identificationNumber', e.target.value)}
                                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 bg-white"
                                  placeholder="Número de ID"
                                />
                              </div>
                            </div>
                            
                            <div className="flex items-center justify-between mt-4">
                              <div className="flex items-center gap-4">
                                <label className="flex items-center gap-2">
                                  <input
                                    type="checkbox"
                                    checked={player.isCaptain}
                                    onChange={(e) => updatePlayer(index, 'isCaptain', e.target.checked)}
                                    className="w-4 h-4 text-blue-600 border-gray-300 rounded"
                                  />
                                  <Shield size={16} className="text-yellow-500" />
                                  <span className="text-sm font-medium text-gray-700">Capitán</span>
                                </label>
                                
                                <label className="flex items-center gap-2">
                                  <input
                                    type="checkbox"
                                    checked={player.isStarter}
                                    onChange={(e) => updatePlayer(index, 'isStarter', e.target.checked)}
                                    className="w-4 h-4 text-blue-600 border-gray-300 rounded"
                                  />
                                  <span className="text-sm font-medium text-gray-700">Titular</span>
                                </label>
                              </div>
                              
                              <button
                                type="button"
                                onClick={() => removePlayer(index)}
                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-3 p-6 border-t border-gray-200">
              <Button variant="outline" onClick={() => setShowCreateModal(false)}>
                Cancelar
              </Button>
              <Button onClick={handleSaveTeam}>
                <Save size={16} className="mr-2" />
                Crear Equipo
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 