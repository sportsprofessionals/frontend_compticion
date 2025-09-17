'use client';

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { tournamentsApi, TournamentMatch } from '@/services/tournaments';
import { authService } from '@/services/auth';
import { toast } from 'react-hot-toast';

interface CalendarMatch extends TournamentMatch {
  tournamentName?: string;
  roundName?: string;
}

export default function CalendarsPage() {
  const [matches, setMatches] = useState<CalendarMatch[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  useEffect(() => {
    const loadUserAndMatches = async () => {
      try {
        const user = await authService.getCurrentUser();
        
        if (user) {
          await loadAllMatches();
        }
      } catch (error) {
        console.error('Error cargando usuario:', error);
        toast.error('Error al cargar datos del usuario');
      }
    };

    loadUserAndMatches();
  }, []);

  const loadAllMatches = async () => {
    try {
      setIsLoading(true);
      console.log('Cargando todos los partidos para el calendario...');

      const allMatches: CalendarMatch[] = [];
      
      // Obtener todos los torneos
      const tournamentsResponse = await tournamentsApi.getTournaments();
      const tournaments = tournamentsResponse.tournaments || [];
      console.log('Torneos encontrados:', tournaments.length);

      // Para cada torneo, obtener todos los partidos
      for (const tournament of tournaments) {
        try {
          const tournamentMatchesResponse = await tournamentsApi.getTournamentMatches(tournament.id);
          console.log(`Partidos del torneo ${tournament.name}:`, tournamentMatchesResponse.rounds?.length || 0);

          // Extraer todos los partidos de todas las rondas
          const allTournamentMatches: TournamentMatch[] = [];
          if (tournamentMatchesResponse.rounds) {
            tournamentMatchesResponse.rounds.forEach(roundData => {
              if (roundData.matches) {
                allTournamentMatches.push(...roundData.matches);
              }
            });
          }

          // Agregar información del torneo y ronda a cada partido
          const matchesWithInfo = allTournamentMatches.map(match => ({
            ...match,
            tournamentName: tournament.name,
            roundName: match.roundType || `Ronda ${match.roundType}`
          }));

          allMatches.push(...matchesWithInfo);
        } catch (error) {
          console.error(`Error cargando partidos del torneo ${tournament.id}:`, error);
        }
      }

      console.log('Total de partidos cargados:', allMatches.length);
      setMatches(allMatches);
    } catch (error) {
      console.error('Error cargando partidos:', error);
      toast.error('Error al cargar el calendario de partidos');
      setMatches([]);
    } finally {
      setIsLoading(false);
    }
  };

  const getFilteredMatches = () => {
    let filtered = matches;

    // Filtrar por fecha seleccionada
    if (selectedDate) {
      filtered = filtered.filter(match => {
        if (!match.scheduledDate) return false;
        const matchDate = new Date(match.scheduledDate).toDateString();
        const selectedDateObj = new Date(selectedDate).toDateString();
        return matchDate === selectedDateObj;
      });
    }

    // Filtrar por estado
    if (filterStatus !== 'all') {
      filtered = filtered.filter(match => match.status === filterStatus);
    }

    return filtered;
  };

  const getMatchesByDate = () => {
    const filteredMatches = getFilteredMatches();
    const matchesByDate: { [key: string]: CalendarMatch[] } = {};

    filteredMatches.forEach(match => {
      if (match.scheduledDate) {
        const dateKey = new Date(match.scheduledDate).toDateString();
        if (!matchesByDate[dateKey]) {
          matchesByDate[dateKey] = [];
        }
        matchesByDate[dateKey].push(match);
      }
    });

    // Ordenar por fecha
    return Object.entries(matchesByDate)
      .sort(([dateA], [dateB]) => new Date(dateA).getTime() - new Date(dateB).getTime())
      .map(([date, matches]) => ({
        date,
        matches: matches.sort((a, b) => {
          const timeA = a.scheduledDate ? new Date(a.scheduledDate).getTime() : 0;
          const timeB = b.scheduledDate ? new Date(b.scheduledDate).getTime() : 0;
          return timeA - timeB;
        })
      }));
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'in_progress':
        return 'bg-blue-100 text-blue-800';
      case 'scheduled':
        return 'bg-yellow-100 text-yellow-800';
      case 'pending':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed':
        return 'Completado';
      case 'in_progress':
        return 'En Progreso';
      case 'scheduled':
        return 'Programado';
      case 'pending':
        return 'Pendiente';
      default:
        return status;
    }
  };

  const matchesByDate = getMatchesByDate();

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          📅 Calendario de Partidos
        </h1>
        <p className="text-gray-600">
          Vista general de todos los partidos programados
        </p>
      </div>

      {/* Filtros */}
      <Card className="p-6 mb-6">
        <div className="flex flex-wrap gap-4 items-center">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Filtrar por fecha:
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Estado del partido:
            </label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">Todos los estados</option>
              <option value="pending">Pendiente</option>
              <option value="scheduled">Programado</option>
              <option value="in_progress">En Progreso</option>
              <option value="completed">Completado</option>
            </select>
          </div>

          <Button
            onClick={() => {
              setSelectedDate('');
              setFilterStatus('all');
            }}
            variant="outline"
            className="mt-6"
          >
            Limpiar Filtros
          </Button>
        </div>
      </Card>

      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card className="p-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{matches.length}</div>
            <div className="text-sm text-gray-600">Total Partidos</div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-600">
              {matches.filter(m => m.status === 'scheduled').length}
            </div>
            <div className="text-sm text-gray-600">Programados</div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">
              {matches.filter(m => m.status === 'in_progress').length}
            </div>
            <div className="text-sm text-gray-600">En Progreso</div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {matches.filter(m => m.status === 'completed').length}
            </div>
            <div className="text-sm text-gray-600">Completados</div>
          </div>
        </Card>
      </div>

      {/* Calendario */}
      {isLoading ? (
        <Card className="p-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Cargando calendario...</p>
          </div>
        </Card>
      ) : matchesByDate.length === 0 ? (
        <Card className="p-8">
          <div className="text-center">
            <p className="text-gray-500 mb-2">
              {selectedDate || filterStatus !== 'all' 
                ? 'No hay partidos que coincidan con los filtros seleccionados'
                : 'No hay partidos programados en el calendario'
              }
            </p>
            <p className="text-sm text-gray-400">
              Los partidos aparecerán aquí cuando tengan fecha y hora programadas
            </p>
          </div>
        </Card>
      ) : (
        <div className="space-y-6">
          {matchesByDate.map(({ date, matches }) => (
            <Card key={date} className="p-6">
              <h3 className="text-xl font-semibold mb-4 text-blue-600">
                {formatDate(date)}
              </h3>
              
              <div className="space-y-4">
                {matches.map((match) => (
                  <div
                    key={match.id}
                    className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-sm font-medium text-gray-500">
                            {match.tournamentName}
                          </span>
                          <span className="text-xs text-gray-400">•</span>
                          <span className="text-sm text-gray-500">
                            {match.roundName}
                          </span>
                        </div>
                        
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">
                              {match.team1?.name || 'TBD'}
                            </span>
                            <span className="text-gray-400">vs</span>
                            <span className="font-medium">
                              {match.team2?.name || 'TBD'}
                            </span>
                          </div>
                          
                          {match.team1Score !== null && match.team2Score !== null && (
                            <div className="text-lg font-bold text-blue-600">
                              {match.team1Score} - {match.team2Score}
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex flex-col items-end gap-2 mt-2 md:mt-0">
                        {match.scheduledDate && (
                          <div className="text-sm text-gray-600">
                            🕐 {formatTime(match.scheduledDate)}
                          </div>
                        )}
                        
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(match.status)}`}>
                          {getStatusText(match.status)}
                        </span>
                        
                        {match.location && (
                          <div className="text-xs text-gray-500">
                            📍 {match.location}
                          </div>
                        )}
                        
                        {match.referee && (
                          <div className="text-xs text-gray-500">
                            👨‍⚖️ {match.referee.fullName}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
} 