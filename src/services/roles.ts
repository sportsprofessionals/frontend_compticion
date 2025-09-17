import { Role } from "@/types/permissions";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

interface CreateRoleRequest {
  name: string;
  description: string;
  permissions: string[];
}

interface UpdateRoleRequest extends CreateRoleRequest {
  id: string;
}

class RolesService {
  private async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    try {
      const token = localStorage.getItem("access_token");

      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
          ...options.headers,
        },
        ...options,
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: data.message || "Error en la petición",
        };
      }

      return {
        success: true,
        data: data.data || data,
        message: data.message,
      };
    } catch (error) {
      console.error("Error en la petición:", error);
      return {
        success: false,
        error: "Error de conexión con el servidor",
      };
    }
  }

  // Obtener todos los roles
  async getRoles(): Promise<ApiResponse<Role[]>> {
    return this.makeRequest<Role[]>("/api/roles");
  }

  // Obtener un rol específico
  async getRoleById(id: string): Promise<ApiResponse<Role>> {
    return this.makeRequest<Role>(`/api/roles/${id}`);
  }

  // Crear un nuevo rol
  async createRole(roleData: CreateRoleRequest): Promise<ApiResponse<Role>> {
    return this.makeRequest<Role>("/api/roles", {
      method: "POST",
      body: JSON.stringify(roleData),
    });
  }

  // Actualizar un rol existente
  async updateRole(roleData: UpdateRoleRequest): Promise<ApiResponse<Role>> {
    const { id, ...updateData } = roleData;
    return this.makeRequest<Role>(`/api/roles/${id}`, {
      method: "PUT",
      body: JSON.stringify(updateData),
    });
  }

  // Eliminar un rol
  async deleteRole(id: string): Promise<ApiResponse<void>> {
    return this.makeRequest<void>(`/api/roles/${id}`, {
      method: "DELETE",
    });
  }

  // Obtener permisos disponibles
  async getAvailablePermissions(): Promise<ApiResponse<string[]>> {
    return this.makeRequest<string[]>("/api/roles/permissions");
  }

  // Asignar rol a usuario
  async assignRoleToUser(
    userId: string,
    roleId: string
  ): Promise<ApiResponse<void>> {
    return this.makeRequest<void>("/api/users/assign-role", {
      method: "POST",
      body: JSON.stringify({ userId, roleId }),
    });
  }

  // Obtener roles disponibles para asignación según permisos del usuario actual
  async getRolesForAssignment(): Promise<ApiResponse<Role[]>> {
    return this.makeRequest<Role[]>("/api/roles/available-for-assignment");
  }
}

export const rolesService = new RolesService();
