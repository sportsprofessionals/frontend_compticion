import { api } from "../lib/api";
import { Tournament, TournamentMatch } from "./tournaments";

export interface StatisticsOverview {
  totalTeams: number;
  activeTeams: number;
  totalPlayers: number;
  activePlayers: number;
  starters: number;
  substitutes: number;
  totalTournaments: number;
  totalMatches: number;
  totalUsers: number;
  adminUsers: number;
  regularUsers: number;
  totalSportTypes: number;
  totalVenues: number;
}

export interface UpcomingMatches {
  today: number;
  thisWeek: number;
  thisMonth: number;
}

export interface TopTeam {
  name: string;
  playerCount: number;
}

export interface PopularSport {
  name: string;
  teamCount: number;
}

export interface GeneralStatistics {
  overview: StatisticsOverview;
  tournamentsByStatus: Record<string, number>;
  matchesByStatus: Record<string, number>;
  upcomingMatches: UpcomingMatches;
  topTeams: TopTeam[];
  popularSports: PopularSport[];
  recentTournaments: Tournament[];
  recentMatches: TournamentMatch[];
}

export interface VenueStatistics {
  venue: {
    id: number;
    name: string;
    city: string;
  };
  teams: number;
  players: number;
  tournaments: number;
  matches: number;
  users: number;
  sports: PopularSport[];
}

export interface TournamentStatistics {
  tournament: Tournament;
  totalMatches: number;
  completedMatches: number;
  registeredTeams: number;
  progressPercentage: number;
  matchesByStatus: Record<string, number>;
  matchesByRound: Record<string, number>;
}

export interface TestStatisticsResponse {
  success: boolean;
  message: string;
  user_id: number;
  test_data: {
    overview: {
      totalTeams: number;
      totalPlayers: number;
      totalTournaments: number;
      totalMatches: number;
    };
  };
}

export const statisticsApi = {
  // Método de prueba para verificar autenticación
  testStatistics: async (): Promise<TestStatisticsResponse> => {
    const response = await api.get("/api/statistics/test");
    return response.data;
  },

  // Obtener estadísticas generales
  getGeneralStatistics: async (): Promise<GeneralStatistics> => {
    const response = await api.get("/api/statistics/general");
    return response.data.data.data;
  },

  // Obtener estadísticas de una sede específica
  getVenueStatistics: async (venueId: number): Promise<VenueStatistics> => {
    const response = await api.get(`/api/statistics/venue/${venueId}`);
    return response.data.data.data;
  },

  // Obtener estadísticas de un torneo específico
  getTournamentStatistics: async (
    tournamentId: number
  ): Promise<TournamentStatistics> => {
    const response = await api.get(
      `/api/statistics/tournament/${tournamentId}`
    );
    return response.data.data.data;
  },
};
