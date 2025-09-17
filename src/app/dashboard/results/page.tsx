"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { tournamentsApi, TournamentMatch } from "@/services/tournaments";
import { authService } from "@/services/auth";
import { toast } from "react-hot-toast";

interface CurrentUser {
  id: number;
  fullName: string;
  email: string;
  isAdmin: boolean;
  venue?: {
    id: number;
    name: string;
  };
}

export default function ResultsPage() {
  const [matches, setMatches] = useState<TournamentMatch[]>([]);
  const [selectedMatch, setSelectedMatch] = useState<TournamentMatch | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);

  // Estado del formulario de resultados
  const [team1Score, setTeam1Score] = useState("");
  const [team2Score, setTeam2Score] = useState("");
  const [refereeNotes, setRefereeNotes] = useState("");

  // Cargar usuario autenticado y partidos asignados al iniciar
  useEffect(() => {
    const user = authService.getCurrentUser();
    console.log("Usuario autenticado:", user);
    setCurrentUser(user);
    
    if (user) {
      loadRefereeMatches(user.id);
    } else {
      setIsLoading(false);
    }
  }, []);

  const loadRefereeMatches = async (refereeId: number) => {
    try {
      setIsLoading(true);
      console.log("Cargando partidos para árbitro ID:", refereeId);
      
      // Obtener todos los torneos donde el árbitro tiene partidos asignados
      const tournaments = await tournamentsApi.getTournamentsForReferee(refereeId);
      console.log("Torneos del árbitro:", tournaments);
      
      // Verificar que tournaments sea un array
      if (!Array.isArray(tournaments)) {
        console.error("Error: tournaments no es un array:", tournaments);
        toast.error("Error al cargar torneos del árbitro");
        setMatches([]);
        return;
      }
      
      const allMatches: TournamentMatch[] = [];
      
      // Para cada torneo, obtener los partidos específicos del árbitro
      for (const tournament of tournaments) {
        try {
          const tournamentMatches = await tournamentsApi.getMatchesForReferee(tournament.id, refereeId);
          console.log(`Partidos del árbitro en torneo ${tournament.id}:`, tournamentMatches);
          
          if (tournamentMatches && tournamentMatches.matches && Array.isArray(tournamentMatches.matches)) {
            // Filtrar solo partidos pendientes (no completados)
            const pendingMatches = tournamentMatches.matches.filter(match => 
              match.status !== 'completed' && 
              !match.isBye &&
              match.team1 && 
              match.team2
            );
            
            console.log(`Partidos pendientes en torneo ${tournament.id}:`, pendingMatches.length);
            allMatches.push(...pendingMatches);
          } else {
            console.warn(`No se encontraron partidos válidos para el torneo ${tournament.id}:`, tournamentMatches);
          }
        } catch (error) {
          console.error(`Error cargando partidos del torneo ${tournament.id}:`, error);
      }
      }
      
      console.log("Todos los partidos pendientes del árbitro:", allMatches);
      setMatches(allMatches);
    } catch (error) {
      console.error("Error cargando partidos del árbitro:", error);
      toast.error("Error al cargar tus partidos asignados");
      setMatches([]);
    } finally {
      setIsLoading(false);
    }
  };

  const selectMatch = (match: TournamentMatch) => {
    setSelectedMatch(match);
    setTeam1Score(match.team1Score?.toString() || "");
    setTeam2Score(match.team2Score?.toString() || "");
    setRefereeNotes(match.refereeNotes || "");
  };

  const submitResult = async () => {
    if (!selectedMatch) return;

    if (!team1Score || !team2Score) {
      toast.error("Por favor ingresa los goles de ambos equipos");
      return;
    }

    const score1 = parseInt(team1Score);
    const score2 = parseInt(team2Score);

    if (isNaN(score1) || isNaN(score2) || score1 < 0 || score2 < 0) {
      toast.error("Los goles deben ser números válidos (0 o mayor)");
      return;
    }

    try {
      setIsSaving(true);
      
      const resultData = {
        team1Score: score1,
        team2Score: score2,
        refereeNotes: refereeNotes.trim() || undefined
      };

      await tournamentsApi.submitMatchResult(selectedMatch.id, resultData);
      
      // Recargar partidos del árbitro
      if (currentUser) {
        await loadRefereeMatches(currentUser.id);
      }
      
      // Limpiar formulario
      setSelectedMatch(null);
      setTeam1Score("");
      setTeam2Score("");
      setRefereeNotes("");
      
      toast.success("Resultado guardado exitosamente");
    } catch (error) {
      console.error("Error guardando resultado:", error);
      toast.error("Error al guardar el resultado");
    } finally {
      setIsSaving(false);
    }
  };

  const canSubmitResult = (match: TournamentMatch): boolean => {
    if (match.status === 'completed') return false;
    if (!match.team1 || !match.team2) return false;
    if (match.isBye) return false;
    return true;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando tus partidos asignados...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          ⚽ Cargar Resultados
        </h1>
        <p className="text-gray-600">
          {currentUser ? 
            `Partidos pendientes asignados como árbitro: ${currentUser.fullName}` :
            "Inicia sesión para ver tus partidos pendientes"
          }
        </p>
      </div>

      {!currentUser ? (
        <div className="text-center py-12">
          <p className="text-gray-500">Debes iniciar sesión para ver tus partidos asignados</p>
        </div>
      ) : (
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Lista de partidos */}
            <div className="lg:col-span-2">
              <Card className="p-6">
              <h3 className="text-xl font-semibold mb-4">
                📅 Mis Partidos Pendientes
                {matches.length > 0 && (
                  <span className="ml-2 text-sm text-gray-500">
                    ({matches.length} partido{matches.length !== 1 ? 's' : ''})
                  </span>
                )}
              </h3>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {matches.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-gray-500 mb-2">
                      No tienes partidos pendientes como árbitro
                    </p>
                    <p className="text-sm text-gray-400">
                      Todos tus partidos asignados ya han sido completados o contacta al administrador para que te asigne nuevos partidos
                    </p>
                  </div>
                  ) : (
                    matches.map((match) => (
                      <div
                        key={match.id}
                        className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                          selectedMatch?.id === match.id
                            ? 'border-blue-500 bg-blue-50'
                            : canSubmitResult(match)
                            ? 'border-gray-200 hover:border-gray-300'
                            : 'border-gray-100 bg-gray-50'
                        } ${!canSubmitResult(match) ? 'opacity-60' : ''}`}
                        onClick={() => canSubmitResult(match) && selectMatch(match)}
                      >
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <p className="font-medium">
                              {match.team1?.name || "TBD"} vs {match.team2?.name || "TBD"}
                            </p>
                            <p className="text-sm text-gray-600">
                              {match.roundType} - Partido #{match.matchNumber}
                            </p>
                              <p className="text-sm text-green-600 mt-1">
                            👨‍⚖️ Árbitro: {match.referee?.fullName}
                              </p>
                            {match.status === 'completed' && (
                              <p className="text-sm font-semibold text-blue-600 mt-1">
                                Resultado: {match.team1Score} - {match.team2Score}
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
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </Card>
            </div>

            {/* Formulario de resultado */}
            <div>
              <Card className="p-6">
                <h3 className="text-xl font-semibold mb-4">📝 Cargar Resultado</h3>
                
                {selectedMatch ? (
                  <>
                    <div className="mb-6 p-4 bg-blue-50 rounded-lg">
                      <p className="text-sm text-blue-800 mb-2">
                        <strong>Partido seleccionado:</strong>
                      </p>
                      <p className="font-medium text-blue-900">
                        {selectedMatch.team1?.name || "TBD"} vs {selectedMatch.team2?.name || "TBD"}
                      </p>
                      <p className="text-sm text-blue-700">
                        {selectedMatch.roundType} - Partido #{selectedMatch.matchNumber}
                      </p>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-bold mb-2 text-gray-800">
                          🥅 Goles {selectedMatch.team1?.name}
                        </label>
                        <Input
                          type="number"
                          min="0"
                          value={team1Score}
                          onChange={(e) => setTeam1Score(e.target.value)}
                          placeholder="0"
                          className="text-lg font-semibold"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-bold mb-2 text-gray-800">
                          🥅 Goles {selectedMatch.team2?.name}
                        </label>
                        <Input
                          type="number"
                          min="0"
                          value={team2Score}
                          onChange={(e) => setTeam2Score(e.target.value)}
                          placeholder="0"
                          className="text-lg font-semibold"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-bold mb-2 text-gray-800">
                          📝 Notas del Árbitro
                        </label>
                        <textarea
                          value={refereeNotes}
                          onChange={(e) => setRefereeNotes(e.target.value)}
                          className="w-full p-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 text-base font-medium text-gray-900"
                          rows={3}
                          placeholder="Observaciones, incidencias, tarjetas..."
                        />
                      </div>

                      <div className="flex gap-3">
                        <Button
                          onClick={submitResult}
                          disabled={isSaving || !team1Score || !team2Score}
                          className="flex-1"
                        >
                          {isSaving ? "Guardando..." : "💾 Guardar Resultado"}
                        </Button>
                        <Button
                          onClick={() => {
                            setSelectedMatch(null);
                            setTeam1Score("");
                            setTeam2Score("");
                            setRefereeNotes("");
                          }}
                          variant="outline"
                        >
                          Cancelar
                        </Button>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-12">
                    <p className="text-gray-500">
                      Selecciona un partido para cargar su resultado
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