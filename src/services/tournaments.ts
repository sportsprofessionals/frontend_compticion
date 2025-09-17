import { api } from "../lib/api";

// Tipos de datos para torneos
export interface TournamentType {
  type: string;
  name: string;
  description: string;
  icon: string;
  minTeams: number;
  maxTeams: number;
  requiresPowerOfTwo: boolean;
}

export interface Tournament {
  id: number;
  name: string;
  description?: string;
  tournamentType: string;
  sportType: {
    id: number;
    name: string;
    playersPerTeam: number;
    maxPlayersBench?: number;
  };
  venue: {
    id: number;
    name: string;
  };
  maxTeams: number;
  currentTeams: number;
  status: "draft" | "registration" | "in_progress" | "completed" | "cancelled";
  startDate?: string;
  endDate?: string;
  registrationDeadline?: string;
  prizeDescription?: string;
  rules?: string;
  isActive: boolean;
  createdBy: {
    id: number;
    name: string;
  };
  champion?: {
    id: number;
    name: string;
  };
  registeredTeams: {
    id: number;
    name: string;
  }[];
  canRegisterTeams: boolean;
  isFull: boolean;
  canStart: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTournamentData {
  name: string;
  description?: string;
  tournamentType:
    | "single_elimination"
    | "double_elimination"
    | "round_robin"
    | "group_stage_knockout"
    | "swiss_system";
  sportTypeId: number;
  maxTeams: number;
  startDate?: string;
  endDate?: string;
  registrationDeadline?: string;
  prizeDescription?: string;
  rules?: string;
}

export interface TournamentMatch {
  id: number;
  tournamentId: number;
  roundId: number;
  matchNumber: number;
  team1?: {
    id: number;
    name: string;
  };
  team2?: {
    id: number;
    name: string;
  };
  winner?: {
    id: number;
    name: string;
  };
  loser?: {
    id: number;
    name: string;
  };
  team1Score?: number;
  team2Score?: number;
  status: "pending" | "scheduled" | "in_progress" | "completed" | "cancelled";
  roundType: string;
  scheduledDate?: string;
  playedDate?: string;
  location?: string;
  referee?: {
    id: number;
    fullName: string;
    email: string;
  };
  refereeNotes?: string;
  isBye: boolean;
  canStart: boolean;
  isFinalMatch: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MatchResult {
  team1Score: number;
  team2Score: number;
  refereeNotes?: string;
}

export interface MatchSchedule {
  scheduledDate?: string;
  location?: string;
}

export interface RefereeUser {
  id: number;
  fullName: string;
  email: string;
  firstName: string;
  lastName: string;
}

export interface TournamentStanding {
  position: number;
  team: {
    id: number;
    name: string;
  };
  played: number;
  won: number;
  lost: number;
  drew: number;
  goals_for: number;
  goals_against: number;
  goal_difference: number;
  points: number;
}

export interface TournamentRound {
  id: number;
  tournamentId: number;
  roundNumber: number;
  roundName: string;
  roundType: string;
  status: "pending" | "in_progress" | "completed";
  startDate?: string;
  endDate?: string;
  matches: TournamentMatch[];
  isCompleted: boolean;
  canStart: boolean;
  createdAt: string;
  updatedAt: string;
}

// Servicio de API para torneos
export const tournamentsApi = {
  // Obtener tipos de torneo disponibles
  getTournamentTypes: async (): Promise<TournamentType[]> => {
    const response = await api.get("/api/tournaments/types");
    return response.data.data;
  },

  // Obtener lista de torneos
  getTournaments: async (params?: {
    search?: string;
    status?: string;
    page?: number;
    per_page?: number;
  }) => {
    const queryParams = new URLSearchParams();
    if (params?.search) queryParams.append("search", params.search);
    if (params?.status) queryParams.append("status", params.status);
    if (params?.page) queryParams.append("page", params.page.toString());
    if (params?.per_page)
      queryParams.append("per_page", params.per_page.toString());

    const response = await api.get(
      `/api/tournaments?${queryParams.toString()}`
    );
    return response.data.data;
  },

  // Obtener torneo por ID
  getTournament: async (tournamentId: number): Promise<Tournament> => {
    const response = await api.get(`/api/tournaments/${tournamentId}`);
    return response.data.data;
  },

  // Crear nuevo torneo
  createTournament: async (
    tournamentData: CreateTournamentData
  ): Promise<Tournament> => {
    const response = await api.post("/api/tournaments", tournamentData);
    return response.data.data;
  },

  // Actualizar torneo
  updateTournament: async (
    tournamentId: number,
    tournamentData: Partial<CreateTournamentData>
  ): Promise<Tournament> => {
    const response = await api.put(
      `/api/tournaments/${tournamentId}`,
      tournamentData
    );
    return response.data.data;
  },

  // Eliminar torneo
  deleteTournament: async (tournamentId: number): Promise<void> => {
    await api.delete(`/api/tournaments/${tournamentId}`);
  },

  // Registrar equipo en torneo
  registerTeam: async (
    tournamentId: number,
    teamData: { teamId: number; seedNumber?: number }
  ) => {
    const response = await api.post(
      `/api/tournaments/${tournamentId}/teams`,
      teamData
    );
    return response.data.data;
  },

  // Iniciar torneo
  startTournament: async (tournamentId: number): Promise<Tournament> => {
    const response = await api.post(`/api/tournaments/${tournamentId}/start`);
    return response.data.data;
  },

  // Sortear partidos del torneo
  shuffleTournamentMatches: async (
    tournamentId: number
  ): Promise<Tournament> => {
    const response = await api.post(`/api/tournaments/${tournamentId}/shuffle`);
    return response.data.data;
  },

  // Obtener partidos del torneo
  getTournamentMatches: async (
    tournamentId: number
  ): Promise<{
    tournament: Tournament;
    rounds: { round: TournamentRound; matches: TournamentMatch[] }[];
  }> => {
    const response = await api.get(`/api/tournaments/${tournamentId}/matches`);
    return response.data.data;
  },

  // Obtener bracket del torneo
  getTournamentBracket: async (tournamentId: number) => {
    const response = await api.get(`/api/tournaments/${tournamentId}/bracket`);
    return response.data.data;
  },

  // Obtener tabla de posiciones
  getTournamentStandings: async (
    tournamentId: number
  ): Promise<{ tournament: Tournament; standings: TournamentStanding[] }> => {
    const response = await api.get(
      `/api/tournaments/${tournamentId}/standings`
    );
    return response.data.data;
  },

  // Obtener partido específico
  getMatch: async (
    matchId: number
  ): Promise<{ match: TournamentMatch; tournament: Tournament }> => {
    const response = await api.get(`/api/tournaments/matches/${matchId}`);
    return response.data.data;
  },

  // Enviar resultado de partido
  submitMatchResult: async (matchId: number, resultData: MatchResult) => {
    const response = await api.post(
      `/api/tournaments/matches/${matchId}/result`,
      resultData
    );
    return response.data.data;
  },

  // Actualizar horario de partido
  updateMatchSchedule: async (matchId: number, scheduleData: MatchSchedule) => {
    const response = await api.put(
      `/api/tournaments/matches/${matchId}/schedule`,
      scheduleData
    );
    return response.data.data;
  },

  // Asignar árbitro a partido
  assignRefereeToMatch: async (matchId: number, refereeId: number) => {
    const response = await api.put(
      `/api/tournaments/matches/${matchId}/referee`,
      { referee_id: refereeId }
    );
    return response.data.data;
  },

  // Remover árbitro de partido
  removeRefereeFromMatch: async (matchId: number) => {
    const response = await api.delete(
      `/api/tournaments/matches/${matchId}/referee`
    );
    return response.data.data;
  },

  // Obtener torneos donde el usuario es árbitro
  getTournamentsForReferee: async (
    refereeId: number
  ): Promise<Tournament[]> => {
    const response = await api.get(
      `/api/tournaments/referee/${refereeId}/tournaments`
    );
    return response.data.data?.data ?? [];
  },

  // Obtener partidos de un torneo donde el usuario es árbitro
  getMatchesForReferee: async (
    tournamentId: number,
    refereeId: number
  ): Promise<{
    tournament: Tournament;
    matches: TournamentMatch[];
  }> => {
    const response = await api.get(
      `/api/tournaments/${tournamentId}/referee/${refereeId}/matches`
    );
    return response.data.data?.data ?? { tournament: null, matches: [] };
  },

  // Obtener usuarios de una sede que pueden ser árbitros
  getUsersByVenueForReferees: async (
    venueId: number,
    search?: string
  ): Promise<RefereeUser[]> => {
    const params = search ? { search } : {};
    const response = await api.get(
      `/api/tournaments/venues/${venueId}/users/referees`,
      { params }
    );
    return response.data.data?.data ?? [];
  },
};
