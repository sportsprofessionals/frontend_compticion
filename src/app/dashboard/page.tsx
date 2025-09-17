'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { authService } from '@/services/auth';
import { Card } from '@/components/ui/Card';
import { 
  Users, Calendar, Trophy, TrendingUp, Shield, 
  Target, AlertTriangle, BarChart3 
} from 'lucide-react';
import { usePermissions } from '@/hooks/usePermissions';
import { dashboardApi, DashboardData } from '@/services/dashboard';
import { toast } from 'react-hot-toast';

export default function DashboardPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const router = useRouter();
  const { userRole, isAdmin } = usePermissions();

  useEffect(() => {
    const checkAuth = async () => {
      try {
        if (!authService.isAuthenticated()) {
          router.push('/login');
          return;
        }
        await loadDashboardData();
        setIsLoading(false);
      } catch (error) {
        console.error('Error al verificar autenticación:', error);
        authService.logout();
        router.push('/login');
      }
    };

    checkAuth();
  }, [router]);

  const loadDashboardData = async () => {
    try {
      const data = await dashboardApi.getDashboardData();
      setDashboardData(data);
    } catch (error) {
      console.error('Error cargando datos del dashboard:', error);
      toast.error('Error al cargar los datos del dashboard');
      
      // Usar datos de fallback mientras debuggeamos
      const fallbackData: DashboardData = {
        stats: {
          totalUsers: 5,
          activeUsers: 5,
          totalTournaments: 14,
          activeTournaments: 2,
          totalMatches: 165,
          todayMatches: 0,
          pendingMatches: 47,
          completedMatches: 113,
          totalTeams: 8,
          activeTeams: 8,
          totalVenues: 4
        },
        recentEvents: [
          {
            id: 1,
            name: 'Partido: Deportes Tolima vs Alianza Petrolera',
            date: '06/08/2025 15:39',
            status: 'Programado',
            type: 'match' as const
          },
          {
            id: 2,
            name: 'Torneo Copa Primavera',
            date: '31/07/2025',
            status: 'In Progress',
            type: 'tournament' as const
          }
        ],
        performanceMetrics: {
          participation: 85.0,
          satisfaction: 92.5,
          completionRate: 78.2
        }
      };
      
      setDashboardData(fallbackData);
    }
  };

  const formatNumber = (num: number) => num.toLocaleString('es-ES');

  const quickActions = [
    {
      title: 'Crear Torneo',
      description: 'Organiza un nuevo torneo deportivo',
      icon: Trophy,
      href: '/dashboard/tournaments',
      gradient: 'from-purple-500 to-pink-500'
    },
    {
      title: 'Registrar Resultado',
      description: 'Sube los resultados de un partido',
      icon: Target,
      href: '/dashboard/results',
      gradient: 'from-green-500 to-teal-500'
    },
    {
      title: 'Ver Calendario',
      description: 'Consulta los próximos eventos',
      icon: Calendar,
      href: '/dashboard/calendars',
      gradient: 'from-blue-500 to-indigo-500'
    },
    {
      title: 'Estadísticas',
      description: 'Analiza el rendimiento general',
      icon: BarChart3,
      href: '/dashboard/statistics',
      gradient: 'from-orange-500 to-red-500'
    }
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando dashboard...</p>
        </div>
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">No se pudieron cargar los datos del dashboard</p>
        </div>
      </div>
    );
  }

  // Verificar que dashboardData.stats existe
  if (!dashboardData.stats) {
    console.error('dashboardData.stats no está disponible:', dashboardData);
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-500">Error: Estructura de datos incorrecta</p>
          <p className="text-sm text-gray-400 mt-2">Por favor, recarga la página</p>
        </div>
      </div>
    );
  }

  const stats = [
    {
      title: 'Usuarios Activos',
      value: formatNumber(dashboardData.stats.activeUsers),
      change: `+${Math.round((dashboardData.stats.activeUsers / Math.max(dashboardData.stats.totalUsers, 1)) * 100)}%`,
      icon: Users,
      color: 'from-blue-500 to-blue-600'
    },
    {
      title: 'Torneos Activos',
      value: dashboardData.stats.activeTournaments.toString(),
      change: `+${Math.round((dashboardData.stats.activeTournaments / Math.max(dashboardData.stats.totalTournaments, 1)) * 100)}%`,
      icon: Trophy,
      color: 'from-yellow-500 to-orange-500'
    },
    {
      title: 'Partidos Hoy',
      value: dashboardData.stats.todayMatches.toString(),
      change: dashboardData.stats.todayMatches > 0 ? `+${dashboardData.stats.todayMatches}` : '0',
      icon: Target,
      color: 'from-green-500 to-green-600'
    },
    {
      title: 'Partidos Pendientes',
      value: dashboardData.stats.pendingMatches.toString(),
      change: dashboardData.stats.pendingMatches > 0 ? `+${dashboardData.stats.pendingMatches}` : '0',
      icon: AlertTriangle,
      color: 'from-red-500 to-red-600'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header de Bienvenida */}
      <div className="rounded-xl p-6 text-white" style={{ backgroundColor: '#034078' }}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">
              ¡Bienvenido de vuelta! 🏆
            </h1>
            <p style={{ color: '#FEFCFB', opacity: 0.9 }}>
              {isAdmin ? 'Panel de Administración' : `Rol: ${userRole?.name}`} | SportManager Dashboard
            </p>
          </div>
          <div className="hidden md:block">
            <div className="w-24 h-24 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
              <Shield size={40} className="text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={index} className="p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">
                    {stat.title}
                  </p>
                  <p className="text-3xl font-bold text-gray-900">
                    {stat.value}
                  </p>
                  <p className={`text-sm font-medium ${
                    stat.change.startsWith('+') ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {stat.change} desde el último mes
                  </p>
                </div>
                <div className={`w-12 h-12 bg-gradient-to-br ${stat.color} rounded-lg flex items-center justify-center`}>
                  <Icon className="text-white" size={24} />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Acciones Rápidas */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Acciones Rápidas</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {quickActions.map((action, index) => {
            const Icon = action.icon;
            return (
              <Card key={index} className="p-6 hover:shadow-lg transition-all duration-300 group cursor-pointer">
                <div className="text-center">
                  <div className={`w-16 h-16 bg-gradient-to-br ${action.gradient} rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform`}>
                    <Icon className="text-white" size={28} />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {action.title}
                  </h3>
                  <p className="text-sm text-gray-600">
                    {action.description}
                  </p>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Actividad Reciente */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Próximos Eventos */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <Calendar className="mr-2 text-blue-500" size={20} />
            Próximos Eventos
          </h3>
          <div className="space-y-3">
            {dashboardData.recentEvents.length > 0 ? (
              dashboardData.recentEvents.slice(0, 5).map((event, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">{event.name}</p>
                    <p className="text-sm text-gray-600">{event.date}</p>
                  </div>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                    event.status === 'Programado' || event.status === 'In Progress'
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-blue-100 text-blue-800'
                  }`}>
                    {event.status}
                  </span>
                </div>
              ))
            ) : (
              <div className="text-center py-4 text-gray-500">
                No hay eventos próximos
              </div>
            )}
          </div>
        </Card>

        {/* Resumen de Rendimiento */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <TrendingUp className="mr-2 text-green-500" size={20} />
            Resumen de Rendimiento
          </h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Participación</span>
              <div className="flex items-center space-x-2">
                <div className="w-20 bg-gray-200 rounded-full h-2">
                  <div className="bg-green-500 h-2 rounded-full" style={{ width: `${dashboardData.performanceMetrics.participation}%` }}></div>
                </div>
                <span className="text-sm font-medium">{dashboardData.performanceMetrics.participation}%</span>
              </div>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Satisfacción</span>
              <div className="flex items-center space-x-2">
                <div className="w-20 bg-gray-200 rounded-full h-2">
                  <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${dashboardData.performanceMetrics.satisfaction}%` }}></div>
                </div>
                <span className="text-sm font-medium">{dashboardData.performanceMetrics.satisfaction}%</span>
              </div>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Eventos Completados</span>
              <div className="flex items-center space-x-2">
                <div className="w-20 bg-gray-200 rounded-full h-2">
                  <div className="bg-purple-500 h-2 rounded-full" style={{ width: `${dashboardData.performanceMetrics.completionRate}%` }}></div>
                </div>
                <span className="text-sm font-medium">{dashboardData.performanceMetrics.completionRate}%</span>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
} 