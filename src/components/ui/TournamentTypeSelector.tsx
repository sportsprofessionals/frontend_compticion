'use client';

import { useState, useEffect } from 'react';
import { Card } from './Card';
import { tournamentsApi, TournamentType } from '../../services/tournaments';

interface TournamentTypeSelectorProps {
  selectedType?: string;
  onSelect: (type: TournamentType) => void;
  disabled?: boolean;
}

export function TournamentTypeSelector({ 
  selectedType, 
  onSelect, 
  disabled = false 
}: TournamentTypeSelectorProps) {
  const [tournamentTypes, setTournamentTypes] = useState<TournamentType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadTournamentTypes = async () => {
      try {
        const types = await tournamentsApi.getTournamentTypes();
        setTournamentTypes(types);
      } catch (err) {
        setError('Error al cargar los tipos de torneo');
        console.error('Error:', err);
      } finally {
        setLoading(false);
      }
    };

    loadTournamentTypes();
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[1, 2].map((i) => (
          <Card key={i} className="p-6 animate-pulse">
            <div className="h-6 bg-gray-200 rounded mb-2"></div>
            <div className="h-4 bg-gray-200 rounded mb-4"></div>
            <div className="h-20 bg-gray-200 rounded"></div>
          </Card>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <Card className="p-6 border-red-200 bg-red-50">
        <p className="text-red-600">{error}</p>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-900">
        Selecciona el tipo de torneo
      </h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {tournamentTypes.map((type) => (
          <Card
            key={type.type}
            className={`p-6 cursor-pointer transition-all duration-200 ${
              selectedType === type.type
                ? 'border-blue-500 ring-2 ring-blue-500 ring-opacity-50 bg-blue-50'
                : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
            } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
            onClick={() => !disabled && onSelect(type)}
          >
            <div className="space-y-3">
              {/* Header */}
              <div className="flex items-center space-x-3">
                <span className="text-2xl" role="img" aria-label={type.name}>
                  {type.name.split(' ')[0]}
                </span>
                <h4 className="font-semibold text-gray-900">
                  {type.name.substring(type.name.indexOf(' ') + 1)}
                </h4>
              </div>

              {/* Description */}
              <p className="text-sm text-gray-600 leading-relaxed">
                {type.description}
              </p>

              {/* Details */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs text-gray-500">
                  <span>Equipos mínimos:</span>
                  <span className="font-medium">{type.minTeams}</span>
                </div>
                <div className="flex justify-between text-xs text-gray-500">
                  <span>Equipos máximos:</span>
                  <span className="font-medium">{type.maxTeams}</span>
                </div>
                {type.requiresPowerOfTwo && (
                  <div className="flex items-center text-xs text-amber-600">
                    <span className="mr-1">⚠️</span>
                    <span>Requiere potencia de 2</span>
                  </div>
                )}
              </div>

              {/* Selection indicator */}
              {selectedType === type.type && (
                <div className="flex items-center justify-center pt-2">
                  <div className="flex items-center space-x-2 text-blue-600">
                    <svg
                      className="w-5 h-5"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <span className="text-sm font-medium">Seleccionado</span>
                  </div>
                </div>
              )}
            </div>
          </Card>
        ))}
      </div>

      {/* Help text */}
      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <h4 className="font-medium text-gray-900 mb-2">
          ¿Cuál es la diferencia?
        </h4>
        <div className="space-y-2 text-sm text-gray-600">
          <p>
            <strong>🥇 Eliminación Directa:</strong> Perfecto para torneos rápidos. 
            Cada equipo que pierde queda eliminado inmediatamente.
          </p>
          <p>
            <strong>🥈 Doble Eliminación:</strong> Más justo pero más largo. 
            Cada equipo debe perder dos veces para ser eliminado, dando una segunda oportunidad.
          </p>
        </div>
      </div>
    </div>
  );
} 