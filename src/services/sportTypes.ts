import { api } from "@/lib/api";

export interface SportType {
  id: number;
  name: string;
  description?: string;
  playersPerTeam: number;
  maxPlayersBench?: number;
  matchDurationMinutes: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateSportTypeData {
  name: string;
  description?: string;
  playersPerTeam: number;
  maxPlayersBench?: number;
  matchDurationMinutes: number;
}

export interface UpdateSportTypeData {
  name?: string;
  description?: string;
  playersPerTeam?: number;
  maxPlayersBench?: number;
  matchDurationMinutes?: number;
}

interface ApiError {
  response?: {
    data?: {
      error?: string;
    };
  };
}

const SportTypeService = {
  async getAll(): Promise<{
    success: boolean;
    data: SportType[];
    error?: string;
  }> {
    try {
      const response = await api.get("/api/sport-types");
      return response.data;
    } catch (error: unknown) {
      console.error("Error al obtener tipos de deporte:", error);
      const apiError = error as ApiError;
      return {
        success: false,
        data: [],
        error:
          apiError.response?.data?.error ||
          "Error al obtener los tipos de deporte",
      };
    }
  },

  async getById(
    id: number
  ): Promise<{ success: boolean; data?: SportType; error?: string }> {
    try {
      const response = await api.get(`/api/sport-types/${id}`);
      return response.data;
    } catch (error: unknown) {
      console.error("Error al obtener tipo de deporte:", error);
      const apiError = error as ApiError;
      return {
        success: false,
        error:
          apiError.response?.data?.error ||
          "Error al obtener el tipo de deporte",
      };
    }
  },

  async create(data: CreateSportTypeData): Promise<{
    success: boolean;
    data?: SportType;
    error?: string;
    message?: string;
  }> {
    try {
      const response = await api.post("/api/sport-types", data);
      return response.data;
    } catch (error: unknown) {
      console.error("Error al crear tipo de deporte:", error);
      const apiError = error as ApiError;
      return {
        success: false,
        error:
          apiError.response?.data?.error || "Error al crear el tipo de deporte",
      };
    }
  },

  async update(
    id: number,
    data: UpdateSportTypeData
  ): Promise<{
    success: boolean;
    data?: SportType;
    error?: string;
    message?: string;
  }> {
    try {
      const response = await api.put(`/api/sport-types/${id}`, data);
      return response.data;
    } catch (error: unknown) {
      console.error("Error al actualizar tipo de deporte:", error);
      const apiError = error as ApiError;
      return {
        success: false,
        error:
          apiError.response?.data?.error ||
          "Error al actualizar el tipo de deporte",
      };
    }
  },

  async delete(
    id: number
  ): Promise<{ success: boolean; error?: string; message?: string }> {
    try {
      const response = await api.delete(`/api/sport-types/${id}`);
      return response.data;
    } catch (error: unknown) {
      console.error("Error al eliminar tipo de deporte:", error);
      const apiError = error as ApiError;
      return {
        success: false,
        error:
          apiError.response?.data?.error ||
          "Error al eliminar el tipo de deporte",
      };
    }
  },

  async initializeDefaults(): Promise<{
    success: boolean;
    data?: string[];
    error?: string;
    message?: string;
  }> {
    try {
      const response = await api.post("/api/sport-types/initialize");
      return response.data;
    } catch (error: unknown) {
      console.error("Error al inicializar tipos de deporte:", error);
      const apiError = error as ApiError;
      return {
        success: false,
        error:
          apiError.response?.data?.error ||
          "Error al inicializar tipos de deporte",
      };
    }
  },
};

export default SportTypeService;
