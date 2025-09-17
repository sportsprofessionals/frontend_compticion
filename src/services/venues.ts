import { api } from "../lib/api";

export interface VenuePublicSettings {
  id: number;
  venueId: number;
  venueName: string;
  venueSlug: string;
  isPublic: boolean;
  showTournaments: boolean;
  showMatches: boolean;
  showTeams: boolean;
  showStats: boolean;
  customMessage: string;
  featuredTournaments: number[];
  featuredMatches: number[];
  // Nuevas propiedades de personalización
  colors?: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    text: string;
  };
  heroTitle?: string;
  heroSubtitle?: string;
  showHero?: boolean;
  showContactInfo?: boolean;
  showSocialMedia?: boolean;
  customCSS?: string;
  metaDescription?: string;
  metaKeywords?: string;
}

export interface Venue {
  id: number;
  name: string;
  description: string;
  address: string;
  city: string;
  email: string;
  phone: string;
  capacity: number;
  isActive: boolean;
  slug?: string;
}

export const venuesService = {
  // Generar slug a partir del nombre de la sede
  generateSlug: (venueName: string): string => {
    return venueName
      .toLowerCase()
      .replace(/\s+/g, "-") // Reemplazar espacios con guiones
      .replace(/[áéíóúüñ]/g, (match) => {
        const accents: { [key: string]: string } = {
          á: "a",
          é: "e",
          í: "i",
          ó: "o",
          ú: "u",
          ü: "u",
          ñ: "n",
        };
        return accents[match] || match;
      })
      .replace(/[^a-z0-9-]/g, "") // Solo letras, números y guiones
      .replace(/-+/g, "-") // Múltiples guiones a uno solo
      .replace(/^-|-$/g, ""); // Remover guiones al inicio y final
  },

  // Obtener configuración de página pública
  getPublicSettings: async (venueId: number): Promise<VenuePublicSettings> => {
    const response = await api.get(`/api/venues/${venueId}/public-settings`);
    return response.data.data;
  },

  // Actualizar configuración de página pública
  updatePublicSettings: async (
    venueId: number,
    settings: Partial<VenuePublicSettings>
  ): Promise<VenuePublicSettings> => {
    const response = await api.put(
      `/api/venues/${venueId}/public-settings`,
      settings
    );
    return response.data.data;
  },

  // Crear configuración de página pública
  createPublicSettings: async (
    venueId: number,
    settings: Partial<VenuePublicSettings>
  ): Promise<VenuePublicSettings> => {
    const response = await api.post(
      `/api/venues/${venueId}/public-settings`,
      settings
    );
    return response.data.data;
  },

  // Obtener datos públicos de una sede
  getPublicVenueData: async (
    venueSlug: string
  ): Promise<VenuePublicSettings> => {
    const response = await api.get(`/api/venues/public/${venueSlug}`);
    return response.data.data;
  },

  // Obtener sede por ID
  getVenue: async (venueId: number): Promise<Venue> => {
    const response = await api.get(`/api/venues/${venueId}`);
    return response.data.data;
  },

  // Obtener todas las sedes
  getAll: async (): Promise<{
    success: boolean;
    data: Venue[];
    error?: string;
  }> => {
    try {
      const response = await api.get("/api/venues");
      return response.data;
    } catch (error: unknown) {
      console.error("Error al obtener sedes:", error);
      const apiError = error as { response?: { data?: { error?: string } } };
      return {
        success: false,
        data: [],
        error: apiError.response?.data?.error || "Error al obtener las sedes",
      };
    }
  },

  // Crear nueva sede
  create: async (
    data: Partial<Venue>
  ): Promise<{
    success: boolean;
    data?: Venue;
    error?: string;
    message?: string;
  }> => {
    try {
      const response = await api.post("/api/venues", data);
      return response.data;
    } catch (error: unknown) {
      console.error("Error al crear sede:", error);
      const apiError = error as { response?: { data?: { error?: string } } };
      return {
        success: false,
        error: apiError.response?.data?.error || "Error al crear la sede",
      };
    }
  },

  // Actualizar sede
  update: async (
    id: number,
    data: Partial<Venue>
  ): Promise<{
    success: boolean;
    data?: Venue;
    error?: string;
    message?: string;
  }> => {
    try {
      const response = await api.put(`/api/venues/${id}`, data);
      return response.data;
    } catch (error: unknown) {
      console.error("Error al actualizar sede:", error);
      const apiError = error as { response?: { data?: { error?: string } } };
      return {
        success: false,
        error: apiError.response?.data?.error || "Error al actualizar la sede",
      };
    }
  },

  // Eliminar sede
  delete: async (
    id: number
  ): Promise<{ success: boolean; error?: string; message?: string }> => {
    try {
      const response = await api.delete(`/api/venues/${id}`);
      return response.data;
    } catch (error: unknown) {
      console.error("Error al eliminar sede:", error);
      const apiError = error as { response?: { data?: { error?: string } } };
      return {
        success: false,
        error: apiError.response?.data?.error || "Error al eliminar la sede",
      };
    }
  },

  // Obtener sedes disponibles para crear usuarios
  getAvailableForUserCreation: async (): Promise<{
    success: boolean;
    data: Venue[];
    error?: string;
  }> => {
    try {
      const response = await api.get("/api/venues/available-for-user-creation");
      return response.data;
    } catch (error: unknown) {
      console.error("Error al obtener sedes disponibles:", error);
      const apiError = error as { response?: { data?: { error?: string } } };
      return {
        success: false,
        data: [],
        error:
          apiError.response?.data?.error ||
          "Error al obtener las sedes disponibles",
      };
    }
  },
};
