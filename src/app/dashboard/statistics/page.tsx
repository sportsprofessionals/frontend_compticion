'use client';

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { statisticsApi, GeneralStatistics } from '@/services/statistics';
import { authService } from '@/services/auth';
import { toast } from 'react-hot-toast';

export default function StatisticsPage() {
  const [statistics, setStatistics] = useState<GeneralStatistics | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const loadStatistics = async () => {
      try {
        const user = await authService.getCurrentUser();
        if (user) {
          await loadGeneralStatistics();
        }
      } catch (error) {
        console.error('Error cargando estadísticas:', error);
        toast.error('Error al cargar las estadísticas');
      }
    };

    loadStatistics();
  }, []);

  const loadGeneralStatistics = async () => {
    try {
      setIsLoading(true);
      const data = await statisticsApi.getGeneralStatistics();
      setStatistics(data);
    } catch (error) {
      console.error('Error cargando estadísticas generales:', error);
      toast.error('Error al cargar las estadísticas');
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'in_progress':
        return 'bg-blue-100 text-blue-800';
      case 'registration':
        return 'bg-yellow-100 text-yellow-800';
      case 'draft':
        return 'bg-gray-100 text-gray-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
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
      case 'registration':
        return 'Inscripciones';
      case 'draft':
        return 'Borrador';
      case 'cancelled':
        return 'Cancelado';
      default:
        return status;
    }
  };

  const formatNumber = (num: number) => {
    return num.toLocaleString('es-ES');
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando estadísticas...</p>
        </div>
      </div>
    );
  }

  if (!statistics) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <p className="text-gray-500">No se pudieron cargar las estadísticas</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          📊 Estadísticas Generales
        </h1>
        <p className="text-gray-600">
          Vista general de métricas y estadísticas del sistema
        </p>
      </div>

      {/* Métricas Principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-blue-100">
              <span className="text-2xl">⚽</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Equipos</p>
              <p className="text-2xl font-bold text-blue-600">
                {formatNumber(statistics.overview.totalTeams)}
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-green-100">
              <span className="text-2xl">👥</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Jugadores</p>
              <p className="text-2xl font-bold text-green-600">
                {formatNumber(statistics.overview.totalPlayers)}
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-purple-100">
              <span className="text-2xl">🏆</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Torneos</p>
              <p className="text-2xl font-bold text-purple-600">
                {formatNumber(statistics.overview.totalTournaments)}
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-orange-100">
              <span className="text-2xl">⚔️</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Partidos</p>
              <p className="text-2xl font-bold text-orange-600">
                {formatNumber(statistics.overview.totalMatches)}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Estadísticas Detalladas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Estadísticas de Usuarios */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">👥 Usuarios del Sistema</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Total de Usuarios</span>
              <span className="font-semibold">{formatNumber(statistics.overview.totalUsers)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Administradores</span>
              <span className="font-semibold text-blue-600">{formatNumber(statistics.overview.adminUsers)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Usuarios Regulares</span>
              <span className="font-semibold text-green-600">{formatNumber(statistics.overview.regularUsers)}</span>
            </div>
          </div>
        </Card>

        {/* Estadísticas de Jugadores */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">🏃 Jugadores</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Total de Jugadores</span>
              <span className="font-semibold">{formatNumber(statistics.overview.totalPlayers)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Titulares</span>
              <span className="font-semibold text-blue-600">{formatNumber(statistics.overview.starters)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Suplentes</span>
              <span className="font-semibold text-green-600">{formatNumber(statistics.overview.substitutes)}</span>
            </div>
          </div>
        </Card>
      </div>

      {/* Próximos Partidos */}
      <Card className="p-6 mb-8">
        <h3 className="text-lg font-semibold mb-4">📅 Próximos Partidos</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">{statistics.upcomingMatches.today}</div>
            <div className="text-sm text-gray-600">Hoy</div>
          </div>
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <div className="text-2xl font-bold text-green-600">{statistics.upcomingMatches.thisWeek}</div>
            <div className="text-sm text-gray-600">Esta Semana</div>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <div className="text-2xl font-bold text-purple-600">{statistics.upcomingMatches.thisMonth}</div>
            <div className="text-sm text-gray-600">Este Mes</div>
          </div>
        </div>
      </Card>

      {/* Gráficos y Listas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Torneos por Estado */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">🏆 Torneos por Estado</h3>
          <div className="space-y-3">
            {Object.entries(statistics.tournamentsByStatus).map(([status, count]) => (
              <div key={status} className="flex justify-between items-center">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(status)}`}>
                  {getStatusText(status)}
                </span>
                <span className="font-semibold">{count}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Partidos por Estado */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">⚔️ Partidos por Estado</h3>
          <div className="space-y-3">
            {Object.entries(statistics.matchesByStatus).map(([status, count]) => (
              <div key={status} className="flex justify-between items-center">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(status)}`}>
                  {getStatusText(status)}
                </span>
                <span className="font-semibold">{count}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Top Equipos y Deportes Populares */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
        {/* Top Equipos */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">🏆 Equipos con Más Jugadores</h3>
          <div className="space-y-3">
            {statistics.topTeams.map((team, index) => (
              <div key={team.name} className="flex justify-between items-center">
                <div className="flex items-center">
                  <span className="text-sm font-medium text-gray-500 mr-2">#{index + 1}</span>
                  <span className="font-medium">{team.name}</span>
                </div>
                <span className="text-sm text-gray-600">{team.playerCount} jugadores</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Deportes Populares */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">⚽ Deportes Más Populares</h3>
          <div className="space-y-3">
            {statistics.popularSports.map((sport, index) => (
              <div key={sport.name} className="flex justify-between items-center">
                <div className="flex items-center">
                  <span className="text-sm font-medium text-gray-500 mr-2">#{index + 1}</span>
                  <span className="font-medium">{sport.name}</span>
                </div>
                <span className="text-sm text-gray-600">{sport.teamCount} equipos</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Torneos y Partidos Recientes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
        {/* Torneos Recientes */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">🏆 Torneos Recientes</h3>
          <div className="space-y-3">
            {statistics.recentTournaments.slice(0, 5).map((tournament) => (
              <div key={tournament.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <div>
                  <div className="font-medium">{tournament.name}</div>
                  <div className="text-sm text-gray-500">{tournament.tournamentType}</div>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(tournament.status)}`}>
                  {getStatusText(tournament.status)}
                </span>
              </div>
            ))}
          </div>
        </Card>

        {/* Partidos Recientes */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">⚔️ Partidos Recientes</h3>
          <div className="space-y-3">
            {statistics.recentMatches.slice(0, 5).map((match) => (
              <div key={match.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <div>
                  <div className="font-medium">
                    {match.team1?.name || 'TBD'} vs {match.team2?.name || 'TBD'}
                  </div>
                  <div className="text-sm text-gray-500">{match.roundType}</div>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(match.status)}`}>
                  {getStatusText(match.status)}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
} 