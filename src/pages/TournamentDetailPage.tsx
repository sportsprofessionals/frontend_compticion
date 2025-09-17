import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Calendar, MapPin, Trophy, Users, Clock, CheckCircle } from 'lucide-react';
import { tournamentsApi, Tournament, TournamentMatch, TournamentRound, TournamentStanding } from '@/services/tournaments';
import toast from 'react-hot-toast';

interface TournamentDetailPageProps {
  tournamentId?: string;
  onBack?: () => void;
}

export function TournamentDetailPage({ tournamentId, onBack }: TournamentDetailPageProps) {
  const [tournament, setTournament] = useState<Tournament | null>(null);
  const [matches, setMatches] = useState<{ round: TournamentRound; matches: TournamentMatch[] }[]>([]);
  const [standings, setStandings] = useState<TournamentStanding[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedMatch, setSelectedMatch] = useState<TournamentMatch | null>(null);
  const [showResultDialog, setShowResultDialog] = useState(false);
  const [showScheduleDialog, setShowScheduleDialog] = useState(false);

  useEffect(() => {
    if (tournamentId) {
      loadTournamentData();
    }
  }, [tournamentId]);

  const loadTournamentData = async () => {
    try {
      setLoading(true);
      const id = parseInt(tournamentId!);
      
      // Cargar datos básicos del torneo
      const tournamentData = await tournamentsApi.getTournament(id);
      setTournament(tournamentData);

      // Cargar partidos
      try {
        const matchesData = await tournamentsApi.getTournamentMatches(id);
        setMatches(matchesData.rounds);
      } catch (error) {
        console.error('Error loading matches:', error);
      }

      // Cargar tabla de posiciones si es round-robin
      if (tournamentData.tournamentType === 'round_robin') {
        try {
          const standingsData = await tournamentsApi.getTournamentStandings(id);
          setStandings(standingsData.standings);
        } catch (error) {
          console.error('Error loading standings:', error);
        }
      }

    } catch (error) {
      console.error('Error loading tournament:', error);
      alert('Error al cargar el torneo');
    } finally {
      setLoading(false);
    }
  };

  const handleMatchResult = async (matchId: number, resultData: { team1Score: number; team2Score: number; refereeNotes?: string }) => {
    try {
      await tournamentsApi.submitMatchResult(matchId, resultData);
      toast.success('¡Resultado registrado correctamente! 🏆');
      setShowResultDialog(false);
      setSelectedMatch(null);
      await loadTournamentData(); // Recargar datos
    } catch (error) {
      console.error('Error al registrar resultado:', error);
      toast.error('Error al registrar resultado. Inténtalo de nuevo.');
    }
  };

  const handleMatchSchedule = async (matchId: number, scheduleData: { scheduledDate?: string; location?: string }) => {
    try {
      await tournamentsApi.updateMatchSchedule(matchId, scheduleData);
      toast.success('¡Horario actualizado correctamente! 📅');
      setShowScheduleDialog(false);
      setSelectedMatch(null);
      await loadTournamentData(); // Recargar datos
    } catch (error) {
      console.error('Error al actualizar horario:', error);
      toast.error('Error al actualizar horario. Inténtalo de nuevo.');
    }
  };

  const handleShuffleMatches = async () => {
    if (!tournament) return;
    
    const confirmShuffle = window.confirm(
      '¿Estás seguro de que deseas sortear los partidos? ' +
      'Esto generará aleatoriamente todos los enfrentamientos del torneo.'
    );
    
    if (!confirmShuffle) return;
    
    try {
      setLoading(true);
      await tournamentsApi.shuffleTournamentMatches(tournament.id);
      toast.success('¡Partidos sorteados exitosamente! 🎲');
      await loadTournamentData(); // Recargar datos
    } catch (error) {
      console.error('Error al sortear partidos:', error);
      toast.error('Error al sortear partidos. Inténtalo de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  const getTournamentTypeIcon = (type: string) => {
    const icons = {
      single_elimination: '🥇',
      double_elimination: '🥈', 
      round_robin: '🥉',
      group_stage_knockout: '🏆',
      swiss_system: '🏅'
    };
    return icons[type as keyof typeof icons] || '🏆';
  };

  const getTournamentTypeName = (type: string) => {
    const names = {
      single_elimination: 'Eliminación Directa',
      double_elimination: 'Doble Eliminación',
      round_robin: 'Liga / Round-Robin',
      group_stage_knockout: 'Grupos + Eliminación',
      swiss_system: 'Sistema Suizo'
    };
    return names[type as keyof typeof names] || type;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft':
        return 'bg-gray-100 text-gray-800 px-2 py-1 rounded text-sm';
      case 'registration':
        return 'bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm';
      case 'in_progress':
        return 'bg-yellow-100 text-yellow-800 px-2 py-1 rounded text-sm';
      case 'completed':
        return 'bg-green-100 text-green-800 px-2 py-1 rounded text-sm';
      case 'cancelled':
        return 'bg-red-100 text-red-800 px-2 py-1 rounded text-sm';
      default:
        return 'bg-gray-100 text-gray-800 px-2 py-1 rounded text-sm';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'draft':
        return 'Borrador';
      case 'registration':
        return 'Inscripciones';
      case 'in_progress':
        return 'En Progreso';
      case 'completed':
        return 'Completado';
      case 'cancelled':
        return 'Cancelado';
      default:
        return status;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!tournament) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Torneo no encontrado</h1>
          <Button onClick={onBack}>
            Volver a Torneos
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        {onBack && (
          <Button 
            variant="outline" 
            onClick={onBack}
            className="mb-4"
          >
            ← Volver a Torneos
          </Button>
        )}

        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center space-x-3 mb-2">
              <span className="text-3xl">{getTournamentTypeIcon(tournament.tournamentType)}</span>
              <h1 className="text-3xl font-bold text-gray-900">{tournament.name}</h1>
            </div>
            
            <div className="flex items-center space-x-4 text-gray-600 mb-4">
              <span className="flex items-center space-x-1">
                <Trophy className="h-4 w-4" />
                <span>{getTournamentTypeName(tournament.tournamentType)}</span>
              </span>
              <span className="flex items-center space-x-1">
                <Users className="h-4 w-4" />
                <span>{tournament.sportType.name}</span>
              </span>
              <span className="flex items-center space-x-1">
                <MapPin className="h-4 w-4" />
                <span>{tournament.venue.name}</span>
              </span>
            </div>

            {tournament.description && (
              <p className="text-gray-700 mb-4">{tournament.description}</p>
            )}
          </div>

          <span className={getStatusColor(tournament.status)}>
            {getStatusText(tournament.status)}
          </span>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
          <Card>
            <CardContent className="p-4">
              <div className="text-2xl font-bold text-blue-600">{tournament.currentTeams}</div>
              <div className="text-sm text-gray-600">Equipos Registrados</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="text-2xl font-bold text-green-600">{tournament.maxTeams}</div>
              <div className="text-sm text-gray-600">Equipos Máximo</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="text-2xl font-bold text-yellow-600">
                {matches.reduce((total, round) => total + round.matches.filter(m => m.status === 'completed').length, 0)}
              </div>
              <div className="text-sm text-gray-600">Partidos Jugados</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="text-2xl font-bold text-purple-600">
                {matches.reduce((total, round) => total + round.matches.length, 0)}
              </div>
              <div className="text-sm text-gray-600">Total Partidos</div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex space-x-4 mb-6 border-b">
        <button
          className={`pb-2 px-1 font-medium text-sm ${
            activeTab === 'overview'
              ? 'border-b-2 border-blue-500 text-blue-600'
              : 'text-gray-500 hover:text-gray-700'
          }`}
          onClick={() => setActiveTab('overview')}
        >
          Resumen
        </button>
        <button
          className={`pb-2 px-1 font-medium text-sm ${
            activeTab === 'matches'
              ? 'border-b-2 border-blue-500 text-blue-600'
              : 'text-gray-500 hover:text-gray-700'
          }`}
          onClick={() => setActiveTab('matches')}
        >
          Partidos
        </button>
        {tournament.tournamentType === 'round_robin' && (
          <button
            className={`pb-2 px-1 font-medium text-sm ${
              activeTab === 'standings'
                ? 'border-b-2 border-blue-500 text-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab('standings')}
          >
            Tabla
          </button>
        )}
        {(tournament.tournamentType === 'single_elimination' || tournament.tournamentType === 'double_elimination') && (
          <button
            className={`pb-2 px-1 font-medium text-sm ${
              activeTab === 'bracket'
                ? 'border-b-2 border-blue-500 text-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab('bracket')}
          >
            Bracket
          </button>
        )}
      </div>

      {/* Content */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Información del Torneo */}
          <Card>
            <CardHeader>
              <CardTitle>Información del Torneo</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-600">Creado por</label>
                <p className="text-gray-900">{tournament.createdBy.name}</p>
              </div>
              {tournament.startDate && (
                <div>
                  <label className="text-sm font-medium text-gray-600">Fecha de Inicio</label>
                  <p className="text-gray-900">{new Date(tournament.startDate).toLocaleDateString()}</p>
                </div>
              )}
              {tournament.endDate && (
                <div>
                  <label className="text-sm font-medium text-gray-600">Fecha de Fin</label>
                  <p className="text-gray-900">{new Date(tournament.endDate).toLocaleDateString()}</p>
                </div>
              )}
              {tournament.prizeDescription && (
                <div>
                  <label className="text-sm font-medium text-gray-600">Premio</label>
                  <p className="text-gray-900">{tournament.prizeDescription}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Equipos Registrados */}
          <Card>
            <CardHeader>
              <CardTitle>Equipos Registrados</CardTitle>
              <CardDescription>{tournament.registeredTeams.length} de {tournament.maxTeams} equipos</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {tournament.registeredTeams.map((team) => (
                  <div key={team.id} className="flex items-center space-x-3 p-2 border rounded">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                      <Users className="h-4 w-4 text-blue-600" />
                    </div>
                    <span className="font-medium">{team.name}</span>
                  </div>
                ))}
              </div>
              
              {/* Botón de sortear partidos */}
              {(tournament.status === 'draft' || tournament.status === 'registration') && 
               tournament.registeredTeams.length >= 4 && (
                <div className="mt-6 pt-4 border-t">
                  <Button
                    onClick={handleShuffleMatches}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                    disabled={loading}
                  >
                    <Trophy className="h-4 w-4 mr-2" />
                    {loading ? 'Sorteando...' : '🎲 Sortear Partidos'}
                  </Button>
                  <p className="text-sm text-gray-600 mt-2 text-center">
                    Esto generará aleatoriamente todos los enfrentamientos del torneo
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'matches' && (
        <div className="space-y-6">
          {matches.map((roundData) => (
            <Card key={roundData.round.id}>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>{roundData.round.roundName}</span>
                  <span className={`px-2 py-1 rounded text-sm ${
                    roundData.round.isCompleted 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {roundData.round.isCompleted ? "Completada" : "Pendiente"}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {roundData.matches.map((match) => (
                    <div key={match.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <div className="text-center min-w-[120px]">
                            <div className="font-medium">{match.team1?.name || 'TBD'}</div>
                            <div className="text-sm text-gray-600">Local</div>
                          </div>
                          <div className="text-xl font-bold px-4">
                            {match.status === 'completed' 
                              ? `${match.team1Score} - ${match.team2Score}`
                              : 'vs'
                            }
                          </div>
                          <div className="text-center min-w-[120px]">
                            <div className="font-medium">{match.team2?.name || 'TBD'}</div>
                            <div className="text-sm text-gray-600">Visitante</div>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          {match.scheduledDate && (
                            <div className="text-sm text-gray-600 flex items-center space-x-1">
                              <Calendar className="h-4 w-4" />
                              <span>{new Date(match.scheduledDate).toLocaleDateString()}</span>
                            </div>
                          )}
                          
                          {(match.status === 'pending' || match.status === 'scheduled') && match.team1 && match.team2 && (
                            <>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setSelectedMatch(match);
                                  setShowScheduleDialog(true);
                                }}
                              >
                                <Clock className="h-4 w-4 mr-1" />
                                {match.status === 'scheduled' ? 'Reprogramar' : 'Programar'}
                              </Button>
                              <Button
                                size="sm"
                                onClick={() => {
                                  setSelectedMatch(match);
                                  setShowResultDialog(true);
                                }}
                              >
                                <CheckCircle className="h-4 w-4 mr-1" />
                                Resultado
                              </Button>
                            </>
                          )}
                          
                          {match.status === 'scheduled' && (
                            <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm flex items-center">
                              <Clock className="h-3 w-3 mr-1" />
                              Programado
                            </span>
                          )}
                          
                          {match.status === 'completed' && (
                            <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-sm flex items-center">
                              <CheckCircle className="h-3 w-3 mr-1" />
                              Completado
                            </span>
                          )}
                        </div>
                      </div>
                      
                      {match.location && (
                        <div className="mt-2 text-sm text-gray-600 flex items-center space-x-1">
                          <MapPin className="h-4 w-4" />
                          <span>{match.location}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {tournament.tournamentType === 'round_robin' && activeTab === 'standings' && (
        <Card>
          <CardHeader>
            <CardTitle>Tabla de Posiciones</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-2">Pos</th>
                    <th className="text-left p-2">Equipo</th>
                    <th className="text-center p-2">PJ</th>
                    <th className="text-center p-2">G</th>
                    <th className="text-center p-2">E</th>
                    <th className="text-center p-2">P</th>
                    <th className="text-center p-2">GF</th>
                    <th className="text-center p-2">GC</th>
                    <th className="text-center p-2">DG</th>
                    <th className="text-center p-2 font-bold">Pts</th>
                  </tr>
                </thead>
                <tbody>
                  {standings.map((standing, index) => (
                    <tr key={standing.team.id} className={`border-b ${index === 0 ? 'bg-yellow-50' : ''}`}>
                      <td className="p-2 font-medium">
                        {index + 1}
                        {index === 0 && <span className="ml-2">🏆</span>}
                      </td>
                      <td className="p-2 font-medium">{standing.team.name}</td>
                      <td className="text-center p-2">{standing.played}</td>
                      <td className="text-center p-2 text-green-600">{standing.won}</td>
                      <td className="text-center p-2 text-yellow-600">{standing.drew}</td>
                      <td className="text-center p-2 text-red-600">{standing.lost}</td>
                      <td className="text-center p-2">{standing.goals_for}</td>
                      <td className="text-center p-2">{standing.goals_against}</td>
                      <td className="text-center p-2">{standing.goal_difference}</td>
                      <td className="text-center p-2 font-bold text-blue-600">{standing.points}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {(tournament.tournamentType === 'single_elimination' || tournament.tournamentType === 'double_elimination') && activeTab === 'bracket' && (
        <div className="space-y-6">
          {tournament.tournamentType === 'double_elimination' && (
            <>
              {/* Explicación de Doble Eliminación */}
              <Card className="bg-blue-50 border-blue-200">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2 text-blue-700">
                    <span>ℹ️</span>
                    <span>¿Cómo funciona la Doble Eliminación?</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-blue-600">
                  <ul className="space-y-1">
                    <li>• <strong>Bracket de Ganadores:</strong> Los equipos que no han perdido aún</li>
                    <li>• <strong>Bracket de Perdedores:</strong> Los equipos que perdieron una vez (segunda oportunidad)</li>
                    <li>• <strong>Eliminación:</strong> Un equipo es eliminado solo después de perder DOS veces</li>
                    <li>• <strong>Gran Final:</strong> Campeón de cada bracket se enfrentan</li>
                    <li>• <strong>Gran Final Reset:</strong> Si gana el del bracket perdedores, se juega un partido extra</li>
                  </ul>
                </CardContent>
              </Card>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Bracket de Ganadores */}
                <Card className="border-green-200">
                  <CardHeader className="bg-green-50">
                    <CardTitle className="flex items-center space-x-2">
                      <span className="text-green-600">🏆</span>
                      <span className="text-green-700">Bracket de Ganadores</span>
                    </CardTitle>
                    <CardDescription className="text-green-600">
                      Equipos invictos - Una derrota y van al bracket de perdedores
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {matches
                        .filter(roundData => roundData.round.roundType === 'winners')
                        .sort((a, b) => a.round.roundNumber - b.round.roundNumber)
                        .map((roundData) => (
                          <div key={roundData.round.id} className="border border-green-200 rounded-lg p-4 bg-green-25">
                            <h4 className="font-bold text-green-800 mb-3 flex items-center">
                              <span className="mr-2">🔥</span>
                              {roundData.round.roundName}
                            </h4>
                            <div className="space-y-2">
                              {roundData.matches.map((match) => (
                                <div key={match.id} className="bg-white border border-green-300 rounded p-3 shadow-sm">
                                  <div className="flex items-center justify-between text-sm">
                                    <span className="font-medium text-green-900">{match.team1?.name || 'TBD'}</span>
                                    <span className="mx-2 font-bold text-green-700">
                                      {match.status === 'completed' 
                                        ? `${match.team1Score} - ${match.team2Score}`
                                        : 'vs'
                                      }
                                    </span>
                                    <span className="font-medium text-green-900">{match.team2?.name || 'TBD'}</span>
                                  </div>
                                  {match.winner && (
                                    <div className="text-xs text-green-600 text-center mt-2 font-medium">
                                      ✅ Avanza: {match.winner.name}
                                    </div>
                                  )}
                                  {match.status === 'completed' && match.team1 && match.team2 && (
                                    <div className="text-xs text-red-500 text-center mt-1">
                                      ❌ Al bracket perdedores: {match.winner?.id === match.team1?.id ? match.team2?.name : match.team1?.name}
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Bracket de Perdedores */}
                <Card className="border-red-200">
                  <CardHeader className="bg-red-50">
                    <CardTitle className="flex items-center space-x-2">
                      <span className="text-red-600">💔</span>
                      <span className="text-red-700">Bracket de Perdedores</span>
                    </CardTitle>
                    <CardDescription className="text-red-600">
                      Segunda oportunidad - Una derrota más y son eliminados
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {matches
                        .filter(roundData => roundData.round.roundType === 'losers')
                        .sort((a, b) => a.round.roundNumber - b.round.roundNumber)
                        .map((roundData) => (
                          <div key={roundData.round.id} className="border border-red-200 rounded-lg p-4 bg-red-25">
                            <h4 className="font-bold text-red-800 mb-3 flex items-center">
                              <span className="mr-2">⚡</span>
                              {roundData.round.roundName}
                            </h4>
                            <div className="space-y-2">
                              {roundData.matches.length > 0 ? (
                                roundData.matches.map((match) => (
                                  <div key={match.id} className="bg-white border border-red-300 rounded p-3 shadow-sm">
                                    <div className="flex items-center justify-between text-sm">
                                      <span className="font-medium text-red-900">{match.team1?.name || 'TBD'}</span>
                                      <span className="mx-2 font-bold text-red-700">
                                        {match.status === 'completed' 
                                          ? `${match.team1Score} - ${match.team2Score}`
                                          : 'vs'
                                        }
                                      </span>
                                      <span className="font-medium text-red-900">{match.team2?.name || 'TBD'}</span>
                                    </div>
                                    {match.winner && (
                                      <div className="text-xs text-orange-600 text-center mt-2 font-medium">
                                        ✅ Sobrevive: {match.winner.name}
                                      </div>
                                    )}
                                    {match.status === 'completed' && match.team1 && match.team2 && (
                                      <div className="text-xs text-red-600 text-center mt-1 font-medium">
                                        ❌ ELIMINADO: {match.winner?.id === match.team1?.id ? match.team2?.name : match.team1?.name}
                                      </div>
                                    )}
                                  </div>
                                ))
                              ) : (
                                <div className="text-center text-gray-500 italic py-4">
                                  Los partidos se crearán cuando lleguen perdedores del bracket de ganadores
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </>
          )}

          {/* Gran Final y Gran Final Reset */}
          {matches
            .filter(roundData => roundData.round.roundType === 'grand_final' || roundData.round.roundType === 'grand_final_reset')
            .sort((a, b) => a.round.roundNumber - b.round.roundNumber)
            .map((roundData) => (
              <Card key={roundData.round.id} className="border-4 border-yellow-400 bg-gradient-to-r from-yellow-50 to-orange-50">
                <CardHeader className="bg-gradient-to-r from-yellow-100 to-orange-100">
                  <CardTitle className="flex items-center justify-center space-x-2 text-yellow-700">
                    <span className="text-3xl">🏆</span>
                    <span className="text-2xl font-bold">
                      {roundData.round.roundType === 'grand_final_reset' ? '🔄 GRAN FINAL RESET' : '👑 GRAN FINAL'}
                    </span>
                    <span className="text-3xl">🏆</span>
                  </CardTitle>
                  <CardDescription className="text-center text-yellow-600 font-medium">
                    {roundData.round.roundType === 'grand_final_reset' 
                      ? '¡El del bracket perdedores ganó! Ahora ambos tienen 1 derrota - El ganador es CAMPEÓN'
                      : 'Campeón del bracket ganadores (0 derrotas) vs Campeón del bracket perdedores (1 derrota)'
                    }
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {roundData.matches.map((match) => (
                      <div key={match.id} className="bg-gradient-to-r from-yellow-100 to-orange-100 border-2 border-yellow-400 rounded-lg p-6">
                        <div className="flex items-center justify-center space-x-8 text-lg">
                          <div className="text-center">
                            <div className="font-bold text-xl text-green-700">{match.team1?.name || 'Campeón Ganadores'}</div>
                            <div className="text-sm text-green-600 font-medium">
                              {roundData.round.roundType === 'grand_final_reset' ? '1 derrota' : '0 derrotas'}
                            </div>
                          </div>
                          <div className="text-4xl font-bold text-yellow-600">
                            {match.status === 'completed' 
                              ? `${match.team1Score} - ${match.team2Score}`
                              : 'VS'
                            }
                          </div>
                          <div className="text-center">
                            <div className="font-bold text-xl text-red-700">{match.team2?.name || 'Campeón Perdedores'}</div>
                            <div className="text-sm text-red-600 font-medium">1 derrota</div>
                          </div>
                        </div>
                        {match.winner && (
                          <div className="text-center mt-6 p-6 bg-gradient-to-r from-yellow-200 to-orange-200 rounded-lg border-4 border-yellow-500">
                            <div className="text-4xl mb-2">🏆👑🏆</div>
                            <div className="text-3xl font-bold text-yellow-800 mb-2">
                              ¡CAMPEÓN DEL TORNEO!
                            </div>
                            <div className="text-2xl font-bold text-yellow-700">
                              {match.winner.name}
                            </div>
                            {roundData.round.roundType === 'grand_final' && match.winner.id !== match.team1?.id && (
                              <div className="text-sm text-orange-600 mt-2 font-medium">
                                ⚠️ Se necesita Gran Final Reset si este resultado se mantiene
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}

          {/* Eliminación Simple */}
          {tournament.tournamentType === 'single_elimination' && (
            <div className="space-y-4">
              {matches.map((roundData) => (
                <Card key={roundData.round.id}>
                  <CardHeader>
                    <CardTitle>{roundData.round.roundName}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-4">
                      {roundData.matches.map((match) => (
                        <div key={match.id} className="bg-blue-50 border border-blue-200 rounded p-4">
                          <div className="flex items-center justify-between">
                            <span className="font-medium">{match.team1?.name || 'TBD'}</span>
                            <span className="mx-4 text-lg font-bold">
                              {match.status === 'completed' 
                                ? `${match.team1Score} - ${match.team2Score}`
                                : 'vs'
                              }
                            </span>
                            <span className="font-medium">{match.team2?.name || 'TBD'}</span>
                          </div>
                          {match.winner && (
                            <div className="text-center mt-2 text-blue-600 font-medium">
                              🏆 Ganador: {match.winner.name}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Modal de Registrar Resultado */}
      {showResultDialog && selectedMatch && (
        <div className="fixed inset-0  flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-xl shadow-2xl max-w-md w-full mx-4 border border-gray-200">
            <h3 className="text-xl font-bold mb-6 text-gray-900 text-center">⚽ Registrar Resultado</h3>
            
            {/* Mostrar los equipos */}
            <div className="bg-blue-50 p-4 rounded-lg mb-6 border border-blue-200">
              <div className="flex items-center justify-center space-x-4">
                <div className="text-center">
                  <div className="font-bold text-lg text-blue-900">{selectedMatch.team1?.name}</div>
                  <div className="text-sm text-blue-600">Local</div>
                </div>
                <div className="text-2xl font-bold text-blue-700">VS</div>
                <div className="text-center">
                  <div className="font-bold text-lg text-blue-900">{selectedMatch.team2?.name}</div>
                  <div className="text-sm text-blue-600">Visitante</div>
                </div>
              </div>
            </div>

            <div className="space-y-5">
              <div>
                <label className="block text-sm font-bold mb-2 text-gray-800">
                  🥅 Goles {selectedMatch.team1?.name}
                </label>
                <input
                  type="number"
                  id="team1Score"
                  min="0"
                  className="w-full p-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 text-lg font-semibold text-gray-900"
                  placeholder="0"
                />
              </div>
              <div>
                <label className="block text-sm font-bold mb-2 text-gray-800">
                  🥅 Goles {selectedMatch.team2?.name}
                </label>
                <input
                  type="number"
                  id="team2Score"
                  min="0"
                  className="w-full p-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 text-lg font-semibold text-gray-900"
                  placeholder="0"
                />
              </div>
              <div>
                <label className="block text-sm font-bold mb-2 text-gray-800">📝 Notas del Árbitro</label>
                <textarea
                  id="refereeNotes"
                  className="w-full p-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 text-base font-medium text-gray-900"
                  rows={3}
                  placeholder="Observaciones, incidencias, tarjetas..."
                />
              </div>
              
              <div className="flex space-x-3 pt-4">
                <Button
                  onClick={() => {
                    const team1Score = parseInt((document.getElementById('team1Score') as HTMLInputElement).value);
                    const team2Score = parseInt((document.getElementById('team2Score') as HTMLInputElement).value);
                    const refereeNotes = (document.getElementById('refereeNotes') as HTMLTextAreaElement).value;
                    
                    if (isNaN(team1Score) || isNaN(team2Score)) {
                      toast.error('Por favor ingresa los goles de ambos equipos');
                      return;
                    }
                    
                    handleMatchResult(selectedMatch.id, {
                      team1Score,
                      team2Score,
                      refereeNotes
                    });
                  }}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-4 rounded-lg"
                >
                  💾 Guardar Resultado
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowResultDialog(false);
                    setSelectedMatch(null);
                  }}
                  className="flex-1 border-2 border-gray-300 hover:border-gray-400 text-gray-700 font-bold py-3 px-4 rounded-lg"
                >
                  ❌ Cancelar
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Programar Horario */}
      {showScheduleDialog && selectedMatch && (
        <div className="fixed inset-0  flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-xl shadow-2xl max-w-md w-full mx-4 border border-gray-200">
            <h3 className="text-xl font-bold mb-6 text-gray-900 text-center">📅 Programar Partido</h3>
            
            {/* Mostrar los equipos */}
            <div className="bg-blue-50 p-4 rounded-lg mb-6 border border-blue-200">
              <div className="flex items-center justify-center space-x-4">
                <div className="text-center">
                  <div className="font-bold text-lg text-blue-900">{selectedMatch.team1?.name}</div>
                  <div className="text-sm text-blue-600">Local</div>
                </div>
                <div className="text-2xl font-bold text-blue-700">VS</div>
                <div className="text-center">
                  <div className="font-bold text-lg text-blue-900">{selectedMatch.team2?.name}</div>
                  <div className="text-sm text-blue-600">Visitante</div>
                </div>
              </div>
            </div>

            <div className="space-y-5">
              <div>
                <label className="block text-sm font-bold mb-2 text-gray-800">🕒 Fecha y Hora</label>
                <input
                  type="datetime-local"
                  id="scheduledDate"
                  className="w-full p-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 text-base font-semibold text-gray-900"
                  defaultValue={selectedMatch.scheduledDate ? new Date(selectedMatch.scheduledDate).toISOString().slice(0, 16) : ''}
                />
              </div>
              <div>
                <label className="block text-sm font-bold mb-2 text-gray-800">📍 Ubicación</label>
                <input
                  type="text"
                  id="location"
                  className="w-full p-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 text-base font-semibold text-gray-900"
                  defaultValue={selectedMatch.location || ''}
                  placeholder="Ej: Cancha Principal, Estadio Central..."
                />
              </div>
              
              <div className="flex space-x-3 pt-4">
                <Button
                  onClick={() => {
                    const scheduledDate = (document.getElementById('scheduledDate') as HTMLInputElement).value;
                    const location = (document.getElementById('location') as HTMLInputElement).value;
                    
                    handleMatchSchedule(selectedMatch.id, {
                      scheduledDate: scheduledDate ? new Date(scheduledDate).toISOString() : undefined,
                      location
                    });
                  }}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg"
                >
                  💾 Guardar Horario
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowScheduleDialog(false);
                    setSelectedMatch(null);
                  }}
                  className="flex-1 border-2 border-gray-300 hover:border-gray-400 text-gray-700 font-bold py-3 px-4 rounded-lg"
                >
                  ❌ Cancelar
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 