import { api } from "../lib/api";

export interface DashboardStats {
  totalUsers: number;
  activeUsers: number;
  totalTournaments: number;
  activeTournaments: number;
  totalMatches: number;
  todayMatches: number;
  pendingMatches: number;
  completedMatches: number;
  totalTeams: number;
  activeTeams: number;
  totalVenues: number;
}

export interface RecentEvent {
  id: number;
  name: string;
  date: string;
  status: string;
  type: "tournament" | "match";
}

export interface DashboardData {
  stats: DashboardStats;
  recentEvents: RecentEvent[];
  performanceMetrics: {
    participation: number;
    satisfaction: number;
    completionRate: number;
  };
}

export const dashboardApi = {
  getDashboardData: async (): Promise<DashboardData> => {
    const response = await api.get("/api/dashboard");

    // El backend devuelve: { success: true, data: { success: true, data: actualData } }
    // Debido al handle_response que envuelve los datos dos veces
    if (response.data && response.data.data && response.data.data.data) {
      return response.data.data.data;
    } else {
      throw new Error("Estructura de respuesta inesperada");
    }
  },
};
