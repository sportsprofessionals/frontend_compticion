import { api } from "@/lib/api";

export interface DocumentType {
  id: number;
  name: string;
  code: string;
  description?: string;
  requiresExpiration: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateDocumentTypeData {
  name: string;
  code: string;
  description?: string;
  requiresExpiration: boolean;
}

export interface UpdateDocumentTypeData {
  name?: string;
  code?: string;
  description?: string;
  requiresExpiration?: boolean;
}

interface ApiError {
  response?: {
    data?: {
      error?: string;
    };
  };
}

const DocumentTypeService = {
  async getAll(): Promise<{
    success: boolean;
    data: DocumentType[];
    error?: string;
  }> {
    try {
      const response = await api.get("/api/document-types");
      return response.data;
    } catch (error: unknown) {
      console.error("Error al obtener tipos de documentos:", error);
      const apiError = error as ApiError;
      return {
        success: false,
        data: [],
        error:
          apiError.response?.data?.error ||
          "Error al obtener los tipos de documentos",
      };
    }
  },

  async getById(
    id: number
  ): Promise<{ success: boolean; data?: DocumentType; error?: string }> {
    try {
      const response = await api.get(`/api/document-types/${id}`);
      return response.data;
    } catch (error: unknown) {
      console.error("Error al obtener tipo de documento:", error);
      const apiError = error as ApiError;
      return {
        success: false,
        error:
          apiError.response?.data?.error ||
          "Error al obtener el tipo de documento",
      };
    }
  },

  async create(data: CreateDocumentTypeData): Promise<{
    success: boolean;
    data?: DocumentType;
    error?: string;
    message?: string;
  }> {
    try {
      const response = await api.post("/api/document-types", data);
      return response.data;
    } catch (error: unknown) {
      console.error("Error al crear tipo de documento:", error);
      const apiError = error as ApiError;
      return {
        success: false,
        error:
          apiError.response?.data?.error ||
          "Error al crear el tipo de documento",
      };
    }
  },

  async update(
    id: number,
    data: UpdateDocumentTypeData
  ): Promise<{
    success: boolean;
    data?: DocumentType;
    error?: string;
    message?: string;
  }> {
    try {
      const response = await api.put(`/api/document-types/${id}`, data);
      return response.data;
    } catch (error: unknown) {
      console.error("Error al actualizar tipo de documento:", error);
      const apiError = error as ApiError;
      return {
        success: false,
        error:
          apiError.response?.data?.error ||
          "Error al actualizar el tipo de documento",
      };
    }
  },

  async delete(
    id: number
  ): Promise<{ success: boolean; error?: string; message?: string }> {
    try {
      const response = await api.delete(`/api/document-types/${id}`);
      return response.data;
    } catch (error: unknown) {
      console.error("Error al eliminar tipo de documento:", error);
      const apiError = error as ApiError;
      return {
        success: false,
        error:
          apiError.response?.data?.error ||
          "Error al eliminar el tipo de documento",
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
      const response = await api.post("/api/document-types/initialize");
      return response.data;
    } catch (error: unknown) {
      console.error("Error al inicializar tipos de documentos:", error);
      const apiError = error as ApiError;
      return {
        success: false,
        error:
          apiError.response?.data?.error ||
          "Error al inicializar tipos de documentos",
      };
    }
  },
};

export default DocumentTypeService;
