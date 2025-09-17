'use client';

import { useState } from 'react';
import { Card } from './Card';
import { Button } from './Button';
import { ConfirmDialog } from './ConfirmDialog';
import { Tournament } from '../../services/tournaments';

interface TournamentCardProps {
  tournament: Tournament;
  onEdit?: (tournament: Tournament) => void;
  onDelete?: (tournamentId: number) => void;
  onView?: (tournament: Tournament) => void;
  onStart?: (tournamentId: number) => void;
  onRegisterTeam?: (tournamentId: number) => void;
  showActions?: boolean;
}

export function TournamentCard({
  tournament,
  onEdit,
  onDelete,
  onView,
  onStart,
  onRegisterTeam,
  showActions = true,
}: TournamentCardProps) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);


  const handleDelete = async () => {
    if (!onDelete) return;
    
    try {
      await onDelete(tournament.id);
    } finally {
      setShowDeleteDialog(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft':
        return 'bg-gray-100 text-gray-800';
      case 'registration':
        return 'bg-blue-100 text-blue-800';
      case 'in_progress':
        return 'bg-yellow-100 text-yellow-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'draft':
        return 'Borrador';
      case 'registration':
        return 'Inscripciones abiertas';
      case 'in_progress':
        return 'En progreso';
      case 'completed':
        return 'Completado';
      case 'cancelled':
        return 'Cancelado';
      default:
        return status;
    }
  };

  const getTournamentTypeIcon = (type: string) => {
    switch (type) {
      case 'single_elimination':
        return '🥇';
      case 'double_elimination':
        return '🥈';
      default:
        return '🏆';
    }
  };

  const getTournamentTypeName = (type: string) => {
    switch (type) {
      case 'single_elimination':
        return 'Eliminación Directa';
      case 'double_elimination':
        return 'Doble Eliminación';
      default:
        return type;
    }
  };

  return (
    <>
      <Card className="overflow-hidden hover:shadow-lg transition-shadow duration-200">
        {/* Header */}
        <div className="p-6 pb-4">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-2">
                <span className="text-2xl" role="img" aria-label="tournament">
                  {getTournamentTypeIcon(tournament.tournamentType)}
                </span>
                <h3 className="text-lg font-semibold text-gray-900 truncate">
                  {tournament.name}
                </h3>
              </div>
              
              <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
                <span>{getTournamentTypeName(tournament.tournamentType)}</span>
                <span>•</span>
                <span>{tournament.sportType.name}</span>
              </div>

              {tournament.description && (
                <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                  {tournament.description}
                </p>
              )}
            </div>

            <div className="ml-4">
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                  tournament.status
                )}`}
              >
                {getStatusText(tournament.status)}
              </span>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="px-6 pb-4">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-sm text-gray-500">Equipos</p>
              <p className="text-lg font-semibold text-gray-900">
                {tournament.currentTeams}/{tournament.maxTeams}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Deporte</p>
              <p className="text-sm font-medium text-gray-900 truncate">
                {tournament.sportType.name}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Sede</p>
              <p className="text-sm font-medium text-gray-900 truncate">
                {tournament.venue.name}
              </p>
            </div>
          </div>
        </div>

        {/* Progress bar for registration */}
        {tournament.status === 'registration' && (
          <div className="px-6 pb-4">
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{
                  width: `${(tournament.currentTeams / tournament.maxTeams) * 100}%`,
                }}
              ></div>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {tournament.isFull ? 'Torneo completo' : 'Inscripciones abiertas'}
            </p>
          </div>
        )}

        {/* Champion */}
        {tournament.champion && (
          <div className="px-6 pb-4">
            <div className="flex items-center space-x-2 p-3 bg-yellow-50 rounded-lg">
              <span className="text-2xl">🏆</span>
              <div>
                <p className="text-sm font-medium text-gray-900">Campeón</p>
                <p className="text-sm text-gray-600">{tournament.champion.name}</p>
              </div>
            </div>
          </div>
        )}

        {/* Actions */}
        {showActions && (
          <div className="px-6 pb-6">
            <div className="flex flex-wrap gap-2">
              {onView && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onView(tournament)}
                >
                  Ver detalles
                </Button>
              )}

              {tournament.canRegisterTeams && onRegisterTeam && (
                <Button
                  variant="default"
                  size="sm"
                  onClick={() => onRegisterTeam(tournament.id)}
                >
                  Inscribir equipo
                </Button>
              )}

              {tournament.canStart && onStart && (
                <Button
                  variant="default"
                  size="sm"
                  onClick={() => onStart(tournament.id)}
                >
                  Iniciar torneo
                </Button>
              )}

              {tournament.status === 'draft' && onEdit && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onEdit(tournament)}
                >
                  Editar
                </Button>
              )}

              {tournament.status === 'draft' && onDelete && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowDeleteDialog(true)}
                  className="text-red-600 hover:text-red-700 hover:border-red-300"
                >
                  Eliminar
                </Button>
              )}
            </div>
          </div>
        )}

        {/* Dates */}
        <div className="px-6 pb-6 text-xs text-gray-500">
          <div className="flex justify-between">
            <span>Creado: {new Date(tournament.createdAt).toLocaleDateString()}</span>
            {tournament.startDate && (
              <span>Inicia: {new Date(tournament.startDate).toLocaleDateString()}</span>
            )}
          </div>
        </div>
      </Card>

      {/* Delete confirmation dialog */}
      <ConfirmDialog
        isOpen={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        onConfirm={handleDelete}
        title="Eliminar torneo"
                 message={`¿Estás seguro de que deseas eliminar el torneo "${tournament.name}"? Esta acción no se puede deshacer.`}
        confirmText="Eliminar"
        cancelText="Cancelar"
        
        
      />
    </>
  );
} 