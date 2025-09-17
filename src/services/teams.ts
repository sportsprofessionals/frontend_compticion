import { api } from "@/lib/api";

// Interfaces
export interface TeamPlayer {
  id: number;
  fullName: string;
  jerseyNumber: number;
  age: number;
  identificationNumber: string;
  isCaptain: boolean;
  isStarter: boolean;
  isActive: boolean;
}

export interface Team {
  id: number;
  name: string;
  description?: string;
  sportType: {
    id: number;
    name: string;
    playersPerTeam: number;
    maxPlayersBench?: number;
    matchDurationMinutes: number;
  };
  venue: {
    id: number;
    name: string;
  };
  captain?: TeamPlayer;
  playersCount: number;
  startersCount: number;
  substitutesCount: number;
  players: TeamPlayer[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTeamData {
  name: string;
  description?: string;
  sportTypeId: number;
  players: CreatePlayerData[];
}

export interface CreatePlayerData {
  fullName: string;
  jerseyNumber: number;
  age: number;
  identificationNumber: string;
  isCaptain: boolean;
  isStarter: boolean;
}

export interface UpdateTeamData {
  name?: string;
  description?: string;
}

export interface AddPlayerData {
  fullName: string;
  jerseyNumber: number;
  age: number;
  identificationNumber: string;
  isCaptain: boolean;
  isStarter: boolean;
}

interface ApiError {
  response?: {
    data?: {
      error?: string;
    };
  };
}

const TeamsService = {
  // Obtener equipos con filtros
  async getTeams(params?: {
    search?: string;
    page?: number;
    per_page?: number;
  }): Promise<{
    success: boolean;
    data?: {
      teams: Team[];
      total: number;
      page: number;
      per_page: number;
      pages: number;
    };
    error?: string;
  }> {
    try {
      const searchParams = new URLSearchParams();

      if (params?.search) {
        searchParams.append("search", params.search);
      }
      if (params?.page) {
        searchParams.append("page", params.page.toString());
      }
      if (params?.per_page) {
        searchParams.append("per_page", params.per_page.toString());
      }

      const url = `/api/teams${
        searchParams.toString() ? `?${searchParams.toString()}` : ""
      }`;
      const response = await api.get(url);
      return response.data;
    } catch (error: unknown) {
      console.error("Error al obtener equipos:", error);
      const apiError = error as ApiError;
      return {
        success: false,
        error: apiError.response?.data?.error || "Error al obtener los equipos",
      };
    }
  },

  // Obtener equipo por ID
  async getTeamById(id: number): Promise<{
    success: boolean;
    data?: Team;
    error?: string;
  }> {
    try {
      const response = await api.get(`/api/teams/${id}`);
      return response.data;
    } catch (error: unknown) {
      console.error("Error al obtener equipo:", error);
      const apiError = error as ApiError;
      return {
        success: false,
        error: apiError.response?.data?.error || "Error al obtener el equipo",
      };
    }
  },

  // Crear equipo
  async createTeam(data: CreateTeamData): Promise<{
    success: boolean;
    data?: Team;
    error?: string;
    message?: string;
    details?: Record<string, string[]>;
  }> {
    try {
      const response = await api.post("/api/teams", data);
      return response.data;
    } catch (error: unknown) {
      console.error("Error al crear equipo:", error);
      const apiError = error as ApiError;
      return {
        success: false,
        error: apiError.response?.data?.error || "Error al crear el equipo",
      };
    }
  },

  // Actualizar equipo
  async updateTeam(
    id: number,
    data: UpdateTeamData
  ): Promise<{
    success: boolean;
    data?: Team;
    error?: string;
    message?: string;
  }> {
    try {
      const response = await api.put(`/api/teams/${id}`, data);
      return response.data;
    } catch (error: unknown) {
      console.error("Error al actualizar equipo:", error);
      const apiError = error as ApiError;
      return {
        success: false,
        error:
          apiError.response?.data?.error || "Error al actualizar el equipo",
      };
    }
  },

  // Eliminar equipo
  async deleteTeam(id: number): Promise<{
    success: boolean;
    error?: string;
    message?: string;
  }> {
    try {
      const response = await api.delete(`/api/teams/${id}`);
      return response.data;
    } catch (error: unknown) {
      console.error("Error al eliminar equipo:", error);
      const apiError = error as ApiError;
      return {
        success: false,
        error: apiError.response?.data?.error || "Error al eliminar el equipo",
      };
    }
  },

  // Agregar jugador a equipo
  async addPlayer(
    teamId: number,
    data: AddPlayerData
  ): Promise<{
    success: boolean;
    data?: TeamPlayer;
    error?: string;
    message?: string;
  }> {
    try {
      const response = await api.post(`/api/teams/${teamId}/players`, data);
      return response.data;
    } catch (error: unknown) {
      console.error("Error al agregar jugador:", error);
      const apiError = error as ApiError;
      return {
        success: false,
        error: apiError.response?.data?.error || "Error al agregar el jugador",
      };
    }
  },

  // Establecer capitán
  async setCaptain(
    teamId: number,
    playerId: number
  ): Promise<{
    success: boolean;
    error?: string;
    message?: string;
  }> {
    try {
      const response = await api.put(`/api/teams/${teamId}/captain`, {
        playerId,
      });
      return response.data;
    } catch (error: unknown) {
      console.error("Error al establecer capitán:", error);
      const apiError = error as ApiError;
      return {
        success: false,
        error: apiError.response?.data?.error || "Error al establecer capitán",
      };
    }
  },
};

export default TeamsService;
