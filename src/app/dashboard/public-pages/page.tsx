'use client';

import React, { useEffect, useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { 
  Globe, Settings, Eye, EyeOff, Trophy, Calendar, 
  Users, Target, Edit, Save, X, Copy, ExternalLink,
  Palette, Layout, Star, MessageSquare
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { venuesService, VenuePublicSettings, Venue } from '@/services/venues';
import { authService } from '@/services/auth';

interface ThemeColors {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  text: string;
}

export default function PublicPagesManagement() {
  const [settings, setSettings] = useState<VenuePublicSettings | null>(null);
  const [currentVenue, setCurrentVenue] = useState<Venue | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedTheme, setSelectedTheme] = useState('default');
  const [customColors, setCustomColors] = useState<ThemeColors>({
    primary: '#034078',
    secondary: '#1282A2',
    accent: '#ff6b35',
    background: '#ffffff',
    text: '#0A1128'
  });

  const themes = [
    { id: 'default', name: 'Clásico Azul', colors: { primary: '#034078', secondary: '#1282A2', accent: '#ff6b35', background: '#ffffff', text: '#0A1128' } },
    { id: 'modern', name: 'Moderno Verde', colors: { primary: '#059669', secondary: '#10b981', accent: '#f59e0b', background: '#f9fafb', text: '#111827' } },
    { id: 'elegant', name: 'Elegante Púrpura', colors: { primary: '#7c3aed', secondary: '#a855f7', accent: '#ec4899', background: '#faf5ff', text: '#1e1b4b' } },
    { id: 'sport', name: 'Deportivo Rojo', colors: { primary: '#dc2626', secondary: '#ef4444', accent: '#fbbf24', background: '#fef2f2', text: '#7f1d1d' } },
    { id: 'custom', name: 'Personalizado', colors: customColors }
  ];

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const currentUser = authService.getCurrentUser();
      if (!currentUser?.venue?.id) {
        toast.error('No tienes una sede asignada');
        return;
      }

      // Cargar información de la sede actual
      const venue = await venuesService.getVenue(currentUser.venue.id);
      setCurrentVenue(venue);

      // Generar slug para la sede
      const venueSlug = venuesService.generateSlug(venue.name);

      // Intentar cargar configuración existente
      try {
        const existingSettings = await venuesService.getPublicSettings(venue.id);
        setSettings(existingSettings);
      } catch {
        // Si no existe configuración, crear una por defecto
        const defaultSettings: VenuePublicSettings = {
          id: 0,
          venueId: venue.id,
          venueName: venue.name,
          venueSlug: venueSlug,
          isPublic: false,
          showTournaments: true,
          showMatches: true,
          showTeams: true,
          showStats: true,
          customMessage: `Bienvenidos a ${venue.name} - El mejor centro deportivo de ${venue.city}`,
          featuredTournaments: [],
          featuredMatches: [],
          // Nuevas opciones
          colors: themes[0].colors,
          heroTitle: `Bienvenidos a ${venue.name}`,
          heroSubtitle: `El mejor centro deportivo de ${venue.city}`,
          showHero: true,
          showContactInfo: true,
          showSocialMedia: true,
          customCSS: '',
          metaDescription: `Descubre ${venue.name}, el mejor centro deportivo de ${venue.city}. Torneos, equipos y actividades deportivas.`,
          metaKeywords: `${venue.name}, deportes, ${venue.city}, torneos, equipos`
        };
        setSettings(defaultSettings);
      }

      setIsLoading(false);
    } catch (error) {
      console.error('Error cargando datos:', error);
      toast.error('Error al cargar los datos');
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!settings || !currentVenue) return;
    
    try {
      if (settings.id === 0) {
        const newSettings = await venuesService.createPublicSettings(currentVenue.id, settings);
        setSettings(newSettings);
        toast.success('Configuración creada exitosamente');
      } else {
        const updatedSettings = await venuesService.updatePublicSettings(currentVenue.id, settings);
        setSettings(updatedSettings);
        toast.success('Configuración guardada exitosamente');
      }
      setIsEditing(false);
    } catch (error) {
      console.error('Error guardando configuración:', error);
      toast.error('Error al guardar la configuración');
    }
  };

  const togglePublicStatus = () => {
    if (!settings) return;
    setSettings({ ...settings, isPublic: !settings.isPublic });
  };

  const toggleSection = (section: keyof VenuePublicSettings) => {
    if (!settings) return;
    setSettings({ ...settings, [section]: !settings[section] });
  };

  const getPublicUrl = () => {
    if (!settings) return '';
    return `http://localhost:3000/${settings.venueSlug}`;
  };

  const copyUrlToClipboard = async () => {
    const url = getPublicUrl();
    try {
      await navigator.clipboard.writeText(url);
      toast.success('URL copiada al portapapeles');
    } catch (error) {
      console.error('Error copiando URL:', error);
      toast.error('Error al copiar la URL');
    }
  };

  const handleThemeChange = (themeId: string) => {
    setSelectedTheme(themeId);
    const theme = themes.find(t => t.id === themeId);
    if (theme && settings) {
      setSettings({
        ...settings,
        colors: theme.colors
      });
      if (themeId === 'custom') {
        setCustomColors(theme.colors);
      }
    }
  };

  const handleColorChange = (colorKey: keyof ThemeColors, value: string) => {
    setCustomColors(prev => ({ ...prev, [colorKey]: value }));
    if (settings) {
      setSettings({
        ...settings,
        colors: { 
          primary: settings.colors?.primary || customColors.primary,
          secondary: settings.colors?.secondary || customColors.secondary,
          accent: settings.colors?.accent || customColors.accent,
          background: settings.colors?.background || customColors.background,
          text: settings.colors?.text || customColors.text,
          [colorKey]: value 
        }
      });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando configuración...</p>
        </div>
      </div>
    );
  }

  if (!settings || !currentVenue) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">No se encontró configuración</h1>
          <p className="text-gray-600">No hay configuración disponible para esta sede.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Administrar Página Pública</h1>
          <p className="text-gray-600 mt-2">Configura qué información se muestra en tu página pública</p>
        </div>
        <div className="flex space-x-3">
          <Button
            variant="outline"
            onClick={() => window.open(getPublicUrl(), '_blank')}
            className="flex items-center"
          >
            <ExternalLink className="mr-2" size={16} />
            Ver Página
          </Button>
          {isEditing ? (
            <>
              <Button onClick={handleSave} className="flex items-center">
                <Save className="mr-2" size={16} />
                Guardar
              </Button>
              <Button variant="outline" onClick={() => setIsEditing(false)} className="flex items-center">
                <X className="mr-2" size={16} />
                Cancelar
              </Button>
            </>
          ) : (
            <Button onClick={() => setIsEditing(true)} className="flex items-center">
              <Edit className="mr-2" size={16} />
              Editar
            </Button>
          )}
        </div>
      </div>

      {/* Estado de la página */}
      <Card className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <Globe className="mr-3 text-blue-500" size={24} />
            <div>
              <h2 className="text-xl font-semibold">Estado de la Página</h2>
              <p className="text-gray-600">Sede: {currentVenue.name}</p>
              <div className="flex items-center space-x-2 mt-1">
                <span className="text-sm text-gray-500">URL:</span>
                <code className="bg-gray-100 px-2 py-1 rounded text-sm">{getPublicUrl()}</code>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={copyUrlToClipboard}
                  className="flex items-center"
                >
                  <Copy className="mr-1" size={14} />
                  Copiar
                </Button>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <p className="text-sm text-gray-500">Estado</p>
              <p className={`font-semibold ${settings.isPublic ? 'text-green-600' : 'text-red-600'}`}>
                {settings.isPublic ? 'Pública' : 'Privada'}
              </p>
            </div>
            <Button
              variant={settings.isPublic ? "outline" : "default"}
              onClick={togglePublicStatus}
              disabled={!isEditing}
              className="flex items-center"
            >
              {settings.isPublic ? <EyeOff className="mr-2" size={16} /> : <Eye className="mr-2" size={16} />}
              {settings.isPublic ? 'Hacer Privada' : 'Hacer Pública'}
            </Button>
          </div>
        </div>
      </Card>

      {isEditing && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Configuración General */}
          <Card className="p-6">
            <div className="flex items-center mb-4">
              <Settings className="mr-2 text-blue-500" size={20} />
              <h3 className="text-lg font-semibold">Configuración General</h3>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Título Principal
                </label>
                <Input
                  value={settings.heroTitle || ''}
                  onChange={(e) => setSettings({ ...settings, heroTitle: e.target.value })}
                  placeholder="Título de la página"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Subtítulo
                </label>
                <Input
                  value={settings.heroSubtitle || ''}
                  onChange={(e) => setSettings({ ...settings, heroSubtitle: e.target.value })}
                  placeholder="Subtítulo descriptivo"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mensaje Personalizado
                </label>
                <textarea
                  value={settings.customMessage || ''}
                  onChange={(e) => setSettings({ ...settings, customMessage: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={3}
                  placeholder="Mensaje de bienvenida personalizado"
                />
              </div>
            </div>
          </Card>

          {/* Tema y Colores */}
          <Card className="p-6">
            <div className="flex items-center mb-4">
              <Palette className="mr-2 text-purple-500" size={20} />
              <h3 className="text-lg font-semibold">Tema y Colores</h3>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tema Predefinido
                </label>
                <select
                  value={selectedTheme}
                  onChange={(e) => handleThemeChange(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {themes.map(theme => (
                    <option key={theme.id} value={theme.id}>{theme.name}</option>
                  ))}
                </select>
              </div>
              
              {selectedTheme === 'custom' && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Color Principal
                    </label>
                    <div className="flex items-center space-x-2">
                      <input
                        type="color"
                        value={customColors.primary}
                        onChange={(e) => handleColorChange('primary', e.target.value)}
                        className="w-10 h-10 rounded border"
                      />
                      <Input
                        value={customColors.primary}
                        onChange={(e) => handleColorChange('primary', e.target.value)}
                        placeholder="#034078"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Color Secundario
                    </label>
                    <div className="flex items-center space-x-2">
                      <input
                        type="color"
                        value={customColors.secondary}
                        onChange={(e) => handleColorChange('secondary', e.target.value)}
                        className="w-10 h-10 rounded border"
                      />
                      <Input
                        value={customColors.secondary}
                        onChange={(e) => handleColorChange('secondary', e.target.value)}
                        placeholder="#1282A2"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Color de Acento
                    </label>
                    <div className="flex items-center space-x-2">
                      <input
                        type="color"
                        value={customColors.accent}
                        onChange={(e) => handleColorChange('accent', e.target.value)}
                        className="w-10 h-10 rounded border"
                      />
                      <Input
                        value={customColors.accent}
                        onChange={(e) => handleColorChange('accent', e.target.value)}
                        placeholder="#ff6b35"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Color de Fondo
                    </label>
                    <div className="flex items-center space-x-2">
                      <input
                        type="color"
                        value={customColors.background}
                        onChange={(e) => handleColorChange('background', e.target.value)}
                        className="w-10 h-10 rounded border"
                      />
                      <Input
                        value={customColors.background}
                        onChange={(e) => handleColorChange('background', e.target.value)}
                        placeholder="#ffffff"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </Card>

          {/* Secciones de Contenido */}
          <Card className="p-6">
            <div className="flex items-center mb-4">
              <Layout className="mr-2 text-green-500" size={20} />
              <h3 className="text-lg font-semibold">Secciones de Contenido</h3>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Trophy className="mr-2 text-yellow-500" size={16} />
                  <span className="text-sm font-medium">Mostrar Torneos</span>
                </div>
                <button
                  onClick={() => toggleSection('showTournaments')}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    settings.showTournaments ? 'bg-blue-600' : 'bg-gray-200'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      settings.showTournaments ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Target className="mr-2 text-red-500" size={16} />
                  <span className="text-sm font-medium">Mostrar Partidos</span>
                </div>
                <button
                  onClick={() => toggleSection('showMatches')}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    settings.showMatches ? 'bg-blue-600' : 'bg-gray-200'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      settings.showMatches ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Users className="mr-2 text-blue-500" size={16} />
                  <span className="text-sm font-medium">Mostrar Equipos</span>
                </div>
                <button
                  onClick={() => toggleSection('showTeams')}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    settings.showTeams ? 'bg-blue-600' : 'bg-gray-200'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      settings.showTeams ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Calendar className="mr-2 text-green-500" size={16} />
                  <span className="text-sm font-medium">Mostrar Estadísticas</span>
                </div>
                <button
                  onClick={() => toggleSection('showStats')}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    settings.showStats ? 'bg-blue-600' : 'bg-gray-200'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      settings.showStats ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <MessageSquare className="mr-2 text-purple-500" size={16} />
                  <span className="text-sm font-medium">Mostrar Información de Contacto</span>
                </div>
                <button
                  onClick={() => toggleSection('showContactInfo')}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    settings.showContactInfo ? 'bg-blue-600' : 'bg-gray-200'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      settings.showContactInfo ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          </Card>

          {/* SEO y Metadatos */}
          <Card className="p-6">
            <div className="flex items-center mb-4">
              <Star className="mr-2 text-yellow-500" size={20} />
              <h3 className="text-lg font-semibold">SEO y Metadatos</h3>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Descripción Meta
                </label>
                <textarea
                  value={settings.metaDescription || ''}
                  onChange={(e) => setSettings({ ...settings, metaDescription: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={3}
                  placeholder="Descripción para motores de búsqueda"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Palabras Clave
                </label>
                <Input
                  value={settings.metaKeywords || ''}
                  onChange={(e) => setSettings({ ...settings, metaKeywords: e.target.value })}
                  placeholder="palabra1, palabra2, palabra3"
                />
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Vista previa */}
      {!isEditing && (
        <Card className="p-6">
          <div className="flex items-center mb-4">
            <Eye className="mr-2 text-blue-500" size={20} />
            <h3 className="text-lg font-semibold">Vista Previa de la Configuración</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <Trophy className="mx-auto mb-2 text-yellow-500" size={24} />
              <p className="text-sm font-medium">Torneos</p>
              <p className={`text-xs ${settings.showTournaments ? 'text-green-600' : 'text-red-600'}`}>
                {settings.showTournaments ? 'Visible' : 'Oculto'}
              </p>
            </div>
            
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <Target className="mx-auto mb-2 text-red-500" size={24} />
              <p className="text-sm font-medium">Partidos</p>
              <p className={`text-xs ${settings.showMatches ? 'text-green-600' : 'text-red-600'}`}>
                {settings.showMatches ? 'Visible' : 'Oculto'}
              </p>
            </div>
            
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <Users className="mx-auto mb-2 text-blue-500" size={24} />
              <p className="text-sm font-medium">Equipos</p>
              <p className={`text-xs ${settings.showTeams ? 'text-green-600' : 'text-red-600'}`}>
                {settings.showTeams ? 'Visible' : 'Oculto'}
              </p>
            </div>
            
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <Calendar className="mx-auto mb-2 text-green-500" size={24} />
              <p className="text-sm font-medium">Estadísticas</p>
              <p className={`text-xs ${settings.showStats ? 'text-green-600' : 'text-red-600'}`}>
                {settings.showStats ? 'Visible' : 'Oculto'}
              </p>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
} 