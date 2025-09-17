'use client';

import React, { useState, useEffect, use } from 'react';
import { 
  Trophy, Users, MapPin, Phone, Mail, 
  Facebook, Instagram, Twitter, Globe, 
  Users as UsersIcon, Target as TargetIcon, Eye
} from 'lucide-react';
import { venuesService, VenuePublicSettings } from '@/services/venues';

interface PublicVenuePageProps {
  params: Promise<{
    venue: string;
  }>;
}

export default function PublicVenuePage({ params }: PublicVenuePageProps) {
  const [settings, setSettings] = useState<VenuePublicSettings | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Usar React.use() para unwrap params en Next.js 15
  const resolvedParams = use(params);
  const venueSlug = resolvedParams?.venue;

  useEffect(() => {
    const loadVenueData = async () => {
      try {
        if (!venueSlug) {
          setError('URL de sede no válida');
          setIsLoading(false);
          return;
        }

        const venueData = await venuesService.getPublicVenueData(venueSlug);
        setSettings(venueData);
        setIsLoading(false);
      } catch (error) {
        console.error('Error cargando datos de la sede:', error);
        setError('No se pudo cargar la información de la sede');
        setIsLoading(false);
      }
    };

    if (venueSlug) {
      loadVenueData();
    }
  }, [venueSlug]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando página...</p>
        </div>
      </div>
    );
  }

  if (error || !settings) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-pink-100">
        <div className="text-center">
          <Globe className="mx-auto mb-4 text-red-500" size={48} />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Página no encontrada</h1>
          <p className="text-gray-600">{error || 'La sede solicitada no existe o no está disponible'}</p>
        </div>
      </div>
    );
  }

  if (!settings.isPublic) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="text-center">
          <Eye className="mx-auto mb-4 text-gray-500" size={48} />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Página Privada</h1>
          <p className="text-gray-600">Esta página no está disponible públicamente</p>
        </div>
      </div>
    );
  }

  // Colores del tema
  const colors = settings.colors || {
    primary: '#034078',
    secondary: '#1282A2',
    accent: '#ff6b35',
    background: '#ffffff',
    text: '#0A1128'
  };

  // Datos mockeados para la demo
  const mockTournaments = [
    { id: 1, name: 'Copa Primavera 2025', status: 'En Progreso', participants: 16, image: '/trophy1.jpg' },
    { id: 2, name: 'Liga Local', status: 'Inscripciones Abiertas', participants: 8, image: '/trophy2.jpg' },
    { id: 3, name: 'Torneo de Verano', status: 'Finalizado', participants: 12, image: '/trophy3.jpg' }
  ];

  const mockMatches = [
    { id: 1, team1: 'Deportes Tolima', team2: 'Alianza Petrolera', tournament: 'Copa Primavera 2025', status: 'Completado', score: '2-1', date: '2025-01-15' },
    { id: 2, team1: 'Atlético Nacional', team2: 'Independiente Medellín', tournament: 'Liga Local', status: 'Programado', score: null, date: '2025-01-20' },
    { id: 3, team1: 'Millonarios', team2: 'Santa Fe', tournament: 'Copa Primavera 2025', status: 'Pendiente', score: null, date: '2025-01-25' }
  ];

  const mockStats = {
    totalTournaments: 14,
    activePlayers: 156,
    completedMatches: 89,
    totalTeams: 23
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.background }}>
      {/* Hero Section */}
      {settings.showHero && (
        <section className="relative overflow-hidden bg-gradient-to-r" style={{ 
          background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.secondary} 100%)` 
        }}>
          <div className="absolute inset-0 bg-black opacity-20"></div>
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
            <div className="text-center">
              <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
                {settings.heroTitle || `Bienvenidos a ${settings.venueName}`}
              </h1>
              <p className="text-xl md:text-2xl text-white/90 mb-8 max-w-3xl mx-auto">
                {settings.heroSubtitle || `El mejor centro deportivo de la región`}
              </p>
              {settings.customMessage && (
                <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 max-w-2xl mx-auto">
                  <p className="text-white/95 text-lg">{settings.customMessage}</p>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Estadísticas */}
      {settings.showStats && (
        <section className="py-16 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold" style={{ color: colors.text }}>
                Nuestros Números
              </h2>
              <p className="text-gray-600 mt-4">Estadísticas que hablan por sí solas</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              <div className="text-center">
                <div className="bg-white rounded-lg p-6 shadow-lg">
                  <Trophy className="mx-auto mb-4" style={{ color: colors.accent }} size={32} />
                  <div className="text-3xl font-bold" style={{ color: colors.primary }}>
                    {mockStats.totalTournaments}
                  </div>
                  <div className="text-sm text-gray-600">Torneos</div>
                </div>
              </div>
              <div className="text-center">
                <div className="bg-white rounded-lg p-6 shadow-lg">
                  <UsersIcon className="mx-auto mb-4" style={{ color: colors.accent }} size={32} />
                  <div className="text-3xl font-bold" style={{ color: colors.primary }}>
                    {mockStats.activePlayers}
                  </div>
                  <div className="text-sm text-gray-600">Jugadores</div>
                </div>
              </div>
              <div className="text-center">
                <div className="bg-white rounded-lg p-6 shadow-lg">
                  <TargetIcon className="mx-auto mb-4" style={{ color: colors.accent }} size={32} />
                  <div className="text-3xl font-bold" style={{ color: colors.primary }}>
                    {mockStats.completedMatches}
                  </div>
                  <div className="text-sm text-gray-600">Partidos</div>
                </div>
              </div>
              <div className="text-center">
                <div className="bg-white rounded-lg p-6 shadow-lg">
                  <Users className="mx-auto mb-4" style={{ color: colors.accent }} size={32} />
                  <div className="text-3xl font-bold" style={{ color: colors.primary }}>
                    {mockStats.totalTeams}
                  </div>
                  <div className="text-sm text-gray-600">Equipos</div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Torneos */}
      {settings.showTournaments && (
        <section className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold" style={{ color: colors.text }}>
                Torneos Destacados
              </h2>
              <p className="text-gray-600 mt-4">Participa en nuestras competencias más emocionantes</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {mockTournaments.map((tournament) => (
                <div key={tournament.id} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300">
                  <div className="h-48 bg-gradient-to-br" style={{ 
                    background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.secondary} 100%)` 
                  }}>
                    <div className="h-full flex items-center justify-center">
                      <Trophy className="text-white" size={48} />
                    </div>
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-bold mb-2" style={{ color: colors.text }}>
                      {tournament.name}
                    </h3>
                    <div className="flex items-center justify-between mb-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        tournament.status === 'En Progreso' 
                          ? 'bg-green-100 text-green-800'
                          : tournament.status === 'Inscripciones Abiertas'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {tournament.status}
                      </span>
                      <span className="text-sm text-gray-600">
                        {tournament.participants} equipos
                      </span>
                    </div>
                    <button 
                      className="w-full py-2 px-4 rounded-lg font-medium transition-colors duration-200"
                      style={{ 
                        backgroundColor: colors.accent,
                        color: 'white'
                      }}
                    >
                      Ver Detalles
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Partidos */}
      {settings.showMatches && (
        <section className="py-16 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold" style={{ color: colors.text }}>
                Próximos Partidos
              </h2>
              <p className="text-gray-600 mt-4">No te pierdas la acción</p>
            </div>
            <div className="space-y-6">
              {mockMatches.map((match) => (
                <div key={match.id} className="bg-white rounded-lg shadow-md p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="text-center">
                        <div className="font-bold text-lg" style={{ color: colors.text }}>
                          {match.team1}
                        </div>
                        <div className="text-sm text-gray-600">Local</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold" style={{ color: colors.accent }}>
                          VS
                        </div>
                        {match.score && (
                          <div className="text-sm text-gray-600">{match.score}</div>
                        )}
                      </div>
                      <div className="text-center">
                        <div className="font-bold text-lg" style={{ color: colors.text }}>
                          {match.team2}
                        </div>
                        <div className="text-sm text-gray-600">Visitante</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-gray-600">{match.tournament}</div>
                      <div className="text-sm text-gray-600">{match.date}</div>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        match.status === 'Completado' 
                          ? 'bg-green-100 text-green-800'
                          : match.status === 'Programado'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {match.status}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="text-xl font-bold mb-4">{settings.venueName}</h3>
              <p className="text-gray-400 mb-4">
                El mejor centro deportivo para competir, entrenar y disfrutar del deporte.
              </p>
              {settings.showSocialMedia && (
                <div className="flex space-x-4">
                  <a href="#" className="text-gray-400 hover:text-white transition-colors">
                    <Facebook size={20} />
                  </a>
                  <a href="#" className="text-gray-400 hover:text-white transition-colors">
                    <Instagram size={20} />
                  </a>
                  <a href="#" className="text-gray-400 hover:text-white transition-colors">
                    <Twitter size={20} />
                  </a>
                </div>
              )}
            </div>
            
            {settings.showContactInfo && (
              <div>
                <h4 className="text-lg font-semibold mb-4">Contacto</h4>
                <div className="space-y-2 text-gray-400">
                  <div className="flex items-center">
                    <MapPin className="mr-2" size={16} />
                    <span>Dirección de la sede</span>
                  </div>
                  <div className="flex items-center">
                    <Phone className="mr-2" size={16} />
                    <span>+57 300 123 4567</span>
                  </div>
                  <div className="flex items-center">
                    <Mail className="mr-2" size={16} />
                    <span>info@sede.com</span>
                  </div>
                </div>
              </div>
            )}
            
            <div>
              <h4 className="text-lg font-semibold mb-4">Horarios</h4>
              <div className="space-y-2 text-gray-400">
                <div>Lunes - Viernes: 6:00 AM - 10:00 PM</div>
                <div>Sábados: 7:00 AM - 9:00 PM</div>
                <div>Domingos: 8:00 AM - 8:00 PM</div>
              </div>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2025 {settings.venueName}. Todos los derechos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  );
} 