'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  Users, MapPin, Trophy, Shield, UserCheck, Target, 
  AlertTriangle, Calendar, BarChart3, Settings, 
  ChevronLeft, ChevronRight, LogOut, User,
  Home, Building, ChevronDown
} from 'lucide-react';
import { usePermissions } from '@/hooks/usePermissions';
import { NavItem } from '@/types/permissions';
import { usersService, type User as UserType, type Venue } from '@/services/users';
import { authService } from '@/services/auth';

const iconMap = {
  Users, MapPin, Trophy, Shield, UserCheck, Target,
  AlertTriangle, Calendar, BarChart3, Settings, Home
};

interface SidebarProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isCollapsed, onToggleCollapse }) => {
  const pathname = usePathname();
  const router = useRouter();
  const { navItems, userRole, isAdmin } = usePermissions();
  
  const [currentUser, setCurrentUser] = useState<UserType | null>(null);
  const [availableVenues, setAvailableVenues] = useState<Venue[]>([]);
  const [showVenueSelector, setShowVenueSelector] = useState(false);
  const [isLoadingUser, setIsLoadingUser] = useState(true);

  useEffect(() => {
    loadUserProfile();
  }, []);

  const loadUserProfile = async () => {
    try {
      const user = await usersService.getProfile();
      setCurrentUser(user);
      
      if (user) {
        const venuesData = await usersService.getAvailableVenues();
        setAvailableVenues(venuesData.venues);
      }
    } catch (error) {
      console.error('Error cargando perfil de usuario:', error);
    } finally {
      setIsLoadingUser(false);
    }
  };

  const handleLogout = () => {
    authService.logout();
    router.push('/login');
  };

  const handleVenueChange = async (venueId: number) => {
    try {
      const response = await usersService.changeVenue(venueId);
      setCurrentUser(response.user);
      setShowVenueSelector(false);
      
      // Recargar las sedes disponibles para actualizar el estado actual
      const venuesData = await usersService.getAvailableVenues();
      setAvailableVenues(venuesData.venues);
      
      // Recargar la página para actualizar toda la información relacionada a la sede
      window.location.reload();
    } catch (error) {
      console.error('Error cambiando sede:', error);
    }
  };

  // Agrupar items por categoría
  const groupedItems = navItems.reduce((acc, item) => {
    const category = item.category;
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(item);
    return acc;
  }, {} as Record<string, NavItem[]>);

  const getIcon = (iconName: string) => {
    const IconComponent = iconMap[iconName as keyof typeof iconMap];
    return IconComponent ? <IconComponent size={20} /> : <Home size={20} />;
  };

  const isActiveLink = (path: string) => {
    return pathname === path;
  };

  return (
    <div className={`
      fixed left-0 top-0 h-full bg-white border-r border-gray-200 z-50
      transition-all duration-300 ease-in-out
      ${isCollapsed ? 'w-16' : 'w-72'}
      shadow-lg
    `} style={{ backgroundColor: '#FEFCFB', borderColor: '#e5e7eb' }}>
      {/* Header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-gray-200">
        {!isCollapsed && (
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#034078' }}>
              <Trophy className="text-white" size={16} />
            </div>
            <span className="font-bold text-xl" style={{ color: '#0A1128' }}>
              SportManager
            </span>
          </div>
        )}
        
        <button
          onClick={onToggleCollapse}
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
        >
          {isCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
        </button>
      </div>

      {/* User Info */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: '#1282A2' }}>
            <User className="text-white" size={20} />
          </div>
          {!isCollapsed && (
            <div className="flex-1 min-w-0">
              <p className="font-medium truncate" style={{ color: '#0A1128' }}>
                {currentUser?.fullName || (typeof userRole === 'string' ? userRole : 'Usuario')}
              </p>
              <p className="text-sm truncate" style={{ color: '#001F54' }}>
                {isAdmin ? 'Administrador' : 'Usuario estándar'}
              </p>
            </div>
          )}
        </div>
        
        {/* Venue Info */}
        {!isCollapsed && !isLoadingUser && currentUser?.venue && (
          <div className="mt-3 p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Building size={16} style={{ color: '#034078' }} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate" style={{ color: '#0A1128' }}>
                    {currentUser.venue.name}
                  </p>
                  <p className="text-xs truncate text-gray-500">
                    {currentUser.venue.city}
                  </p>
                </div>
              </div>
              {availableVenues.length > 1 && (
                <button
                  onClick={() => setShowVenueSelector(!showVenueSelector)}
                  className="p-1 hover:bg-gray-200 rounded transition-colors"
                >
                  <ChevronDown size={16} className="text-gray-600" />
                </button>
              )}
            </div>
            
            {/* Venue Selector */}
            {showVenueSelector && availableVenues.length > 1 && (
              <div className="mt-2 space-y-1">
                {availableVenues.map((venue) => (
                  <button
                    key={venue.id}
                    onClick={() => handleVenueChange(venue.id)}
                    className={`
                      w-full text-left px-2 py-1 rounded text-sm transition-colors
                      ${venue.is_current 
                        ? 'bg-blue-100 text-blue-800' 
                        : 'hover:bg-gray-200'
                      }
                    `}
                  >
                    <div className="font-medium">{venue.name}</div>
                    <div className="text-xs text-gray-500">{venue.city}</div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4">
        {/* Dashboard Home */}
        <div className="px-4 mb-6">
          <Link
            href="/dashboard"
            className={`
              flex items-center space-x-3 px-3 py-2 rounded-lg transition-all duration-200
              ${isActiveLink('/dashboard') 
                ? 'text-white shadow-lg' 
                : 'hover:bg-gray-100'
              }
            `}
            style={isActiveLink('/dashboard') 
              ? { backgroundColor: '#034078' }
              : { color: '#0A1128' }
            }
          >
            <Home size={20} />
            {!isCollapsed && <span className="font-medium">Dashboard</span>}
          </Link>
        </div>

        {/* Grouped Navigation Items */}
        {Object.entries(groupedItems).map(([category, items]) => (
          <div key={category} className="mb-6">
            {!isCollapsed && (
              <div className="px-4 mb-2">
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  {category}
                </h3>
              </div>
            )}
            <div className="px-4">
              {items.map((item) => (
                <Link
                  key={item.id}
                  href={item.path}
                  className={`
                    flex items-center space-x-3 px-3 py-2 rounded-lg transition-all duration-200 mb-1
                    ${isActiveLink(item.path)
                      ? 'text-white shadow-lg'
                      : 'hover:bg-gray-100'
                    }
                  `}
                  style={isActiveLink(item.path)
                    ? { backgroundColor: '#034078' }
                    : { color: '#0A1128' }
                  }
                >
                  {getIcon(item.icon)}
                  {!isCollapsed && (
                    <span className="font-medium">{item.name}</span>
                  )}
                </Link>
              ))}
            </div>
          </div>
        ))}


      </nav>

      {/* Footer */}
      <div className="border-t border-gray-200 p-4">
        <button 
          onClick={handleLogout}
          className="w-full flex items-center space-x-3 px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
        >
          <LogOut size={20} />
          {!isCollapsed && <span className="font-medium">Cerrar Sesión</span>}
        </button>
      </div>
    </div>
  );
}; 