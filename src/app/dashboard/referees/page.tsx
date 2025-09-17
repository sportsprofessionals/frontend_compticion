"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { tournamentsApi, Tournament, TournamentMatch } from "@/services/tournaments";
import { authService } from "@/services/auth";
import { toast } from "react-hot-toast";

interface User {
  id: number;
  fullName: string;
  email: string;
  firstName: string;
  lastName: string;
}

export default function RefereesPage() {
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [selectedTournament, setSelectedTournament] = useState<Tournament | null>(null);
  const [matches, setMatches] = useState<TournamentMatch[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedMatch, setSelectedMatch] = useState<TournamentMatch | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAssigning, setIsAssigning] = useState(false);

  // Cargar torneos al iniciar
  useEffect(() => {
    loadTournaments();
  }, []);

  // Filtrar usuarios según el término de búsqueda
  useEffect(() => {
    if (!Array.isArray(users)) {
      setFilteredUsers([]);
      return;
    }
    if (searchTerm.trim() === "") {
      setFilteredUsers(users);
    } else {
      const filtered = users.filter(user =>
        user.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredUsers(filtered);
    }
  }, [searchTerm, users]);

  const loadTournaments = async () => {
    try {
      setIsLoading(true);
      const response = await tournamentsApi.getTournaments();
      setTournaments(response.tournaments ?? []);
    } catch (error) {
      console.error("Error cargando torneos:", error);
      toast.error("Error al cargar torneos");
    } finally {
      setIsLoading(false);
    }
  };

  const loadTournamentData = async (tournament: Tournament) => {
    try {
      setIsLoading(true);
      setSelectedTournament(tournament);
      
      // Cargar partidos del torneo
      const matchesResponse = await tournamentsApi.getTournamentMatches(tournament.id);
      const allMatches: TournamentMatch[] = [];
      
      if (matchesResponse.rounds) {
        matchesResponse.rounds.forEach((round: { matches: TournamentMatch[] }) => {
          if (round.matches) {
            allMatches.push(...round.matches);
          }
        });
      }
      
      setMatches(allMatches);

      // Obtener la sede correcta para cargar los usuarios
      let venueId: number | null = null;
      
      // Primero intentar obtener la sede del torneo seleccionado
      if (tournament.venue && tournament.venue.id) {
        venueId = tournament.venue.id;
      } else {
        // Si el torneo no tiene sede, obtener la sede del usuario autenticado
        const currentUser = authService.getCurrentUser();
        if (currentUser && currentUser.venue && currentUser.venue.id) {
          venueId = currentUser.venue.id;
        }
      }

      if (venueId) {
        try {
          const usersResponse = await tournamentsApi.getUsersByVenueForReferees(venueId);
          setUsers(usersResponse);
        } catch (error) {
          console.error("Error cargando usuarios:", error);
          toast.error("Error al cargar usuarios de la sede");
        }
      } else {
        console.warn("No se pudo determinar la sede para cargar usuarios");
        setUsers([]);
      }
    } catch (error) {
      console.error("Error cargando datos del torneo:", error);
      toast.error("Error al cargar datos del torneo");
    } finally {
      setIsLoading(false);
    }
  };

  const assignRefereeToMatch = async (matchId: number, refereeId: number) => {
    try {
      setIsAssigning(true);
      await tournamentsApi.assignRefereeToMatch(matchId, refereeId);
      
      // Actualizar la lista de partidos
      if (selectedTournament) {
        await loadTournamentData(selectedTournament);
      }
      
      setSelectedMatch(null);
      toast.success("Árbitro asignado exitosamente");
    } catch (error) {
      console.error("Error asignando árbitro:", error);
      toast.error("Error al asignar árbitro");
    } finally {
      setIsAssigning(false);
    }
  };

  const removeRefereeFromMatch = async (matchId: number) => {
    try {
      setIsAssigning(true);
      await tournamentsApi.removeRefereeFromMatch(matchId);
      
      // Actualizar la lista de partidos
      if (selectedTournament) {
        await loadTournamentData(selectedTournament);
      }
      
      toast.success("Árbitro removido exitosamente");
    } catch (error) {
      console.error("Error removiendo árbitro:", error);
      toast.error("Error al remover árbitro");
    } finally {
      setIsAssigning(false);
    }
  };

  if (isLoading && tournaments.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando torneos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          ⚽ Asignar Árbitros
        </h1>
        <p className="text-gray-600">
          Selecciona un torneo para asignar árbitros a los partidos
        </p>
      </div>

      {!selectedTournament ? (
        // Lista de torneos
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {tournaments.map((tournament) => (
            <Card key={tournament.id} className="p-6 hover:shadow-lg transition-shadow cursor-pointer">
              <div onClick={() => loadTournamentData(tournament)}>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {tournament.name}
                </h3>
                <div className="space-y-2 text-sm text-gray-600">
                  <p>🏟️ <strong>Sede:</strong> {tournament.venue?.name}</p>
                  <p>🏆 <strong>Tipo:</strong> {tournament.tournamentType}</p>
                  <p>📊 <strong>Estado:</strong> 
                    <span className={`ml-1 px-2 py-1 rounded text-xs ${
                      tournament.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                      tournament.status === 'completed' ? 'bg-green-100 text-green-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {tournament.status === 'in_progress' ? 'En Progreso' :
                       tournament.status === 'completed' ? 'Completado' : 'Borrador'}
                    </span>
                  </p>
                  <p>👥 <strong>Equipos:</strong> {tournament.currentTeams}/{tournament.maxTeams}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        // Vista del torneo seleccionado
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                {selectedTournament.name}
              </h2>
              <p className="text-gray-600">{selectedTournament.venue?.name}</p>
            </div>
            <Button
              onClick={() => {
                setSelectedTournament(null);
                setMatches([]);
                setUsers([]);
                setSelectedMatch(null);
                setSearchTerm("");
              }}
              variant="outline"
            >
              ← Volver a Torneos
            </Button>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            {/* Lista de partidos */}
            <Card className="p-6">
              <h3 className="text-xl font-semibold mb-4">📅 Partidos del Torneo</h3>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {matches.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">
                    No hay partidos disponibles
                  </p>
                ) : (
                  matches.map((match) => (
                    <div
                      key={match.id}
                      className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                        selectedMatch?.id === match.id
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => setSelectedMatch(match)}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-medium">
                            {match.team1?.name || "TBD"} vs {match.team2?.name || "TBD"}
                          </p>
                          <p className="text-sm text-gray-600">
                            {match.roundType} - Partido #{match.matchNumber}
                          </p>
                          {match.referee && (
                            <p className="text-sm text-green-600 mt-1">
                              👨‍⚖️ Árbitro: {match.referee.fullName}
                            </p>
                          )}
                        </div>
                        <div className="text-right">
                          <span className={`px-2 py-1 rounded text-xs ${
                            match.status === 'completed' ? 'bg-green-100 text-green-800' :
                            match.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                            'bg-yellow-100 text-yellow-800'
                          }`}>
                            {match.status === 'completed' ? 'Completado' :
                             match.status === 'in_progress' ? 'En Progreso' : 'Pendiente'}
                          </span>
                          {match.referee && (
                            <Button
                              onClick={(e) => {
                                e.stopPropagation();
                                removeRefereeFromMatch(match.id);
                              }}
                              variant="outline"
                              size="sm"
                              className="mt-2 text-red-600 hover:bg-red-50"
                              disabled={isAssigning}
                            >
                              Remover Árbitro
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>

            {/* Lista de usuarios/árbitros */}
            <Card className="p-6">
              <h3 className="text-xl font-semibold mb-4">👨‍⚖️ Árbitros Disponibles</h3>
              
              {selectedMatch ? (
                <>
                  <div className="mb-4 p-3 bg-blue-50 rounded-lg">
                    <p className="text-sm text-blue-800">
                      <strong>Partido seleccionado:</strong><br />
                      {selectedMatch.team1?.name || "TBD"} vs {selectedMatch.team2?.name || "TBD"}
                    </p>
                  </div>

                  <Input
                    placeholder="Buscar árbitro por nombre o email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="mb-4"
                  />

                  <div className="space-y-2 max-h-80 overflow-y-auto">
                    {filteredUsers.length === 0 ? (
                      <p className="text-gray-500 text-center py-8">
                        {searchTerm ? "No se encontraron árbitros" : "No hay árbitros disponibles en esta sede"}
                      </p>
                    ) : (
                      filteredUsers.map((userItem) => (
                        <div
                          key={userItem.id}
                          className="p-3 border border-gray-200 rounded-lg hover:border-gray-300 transition-colors"
                        >
                          <div className="flex justify-between items-center">
                            <div>
                              <p className="font-medium">{userItem.fullName}</p>
                              <p className="text-sm text-gray-600">{userItem.email}</p>
                            </div>
                            <Button
                              onClick={() => assignRefereeToMatch(selectedMatch.id, userItem.id)}
                              disabled={isAssigning || selectedMatch.referee?.id === userItem.id}
                              size="sm"
                              className={
                                selectedMatch.referee?.id === userItem.id
                                  ? "bg-green-600 text-white"
                                  : ""
                              }
                            >
                              {isAssigning ? "Asignando..." :
                               selectedMatch.referee?.id === userItem.id ? "✓ Asignado" : "Asignar"}
                            </Button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </>
              ) : (
                <div className="text-center py-12">
                  <p className="text-gray-500">
                    Selecciona un partido para asignar un árbitro
                  </p>
                </div>
              )}
            </Card>
          </div>
        </div>
      )}
    </div>
  );
} 