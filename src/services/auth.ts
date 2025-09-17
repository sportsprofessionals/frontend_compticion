// Servicio de autenticación

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface LoginResponse {
  success: boolean;
  data?: {
    access_token: string;
    refresh_token: string;
    user: {
      id: number;
      email: string;
      fullName: string;
      isAdmin: boolean;
      role?: {
        id: string;
        name: string;
        permissions: string[];
      };
      permissions: string[];
    };
  };
  message?: string;
  error?: string;
}

class AuthService {
  async login(credentials: {
    email: string;
    password: string;
  }): Promise<LoginResponse>;
  async login(email: string, password: string): Promise<LoginResponse>;
  async login(
    emailOrCredentials: string | { email: string; password: string },
    password?: string
  ): Promise<LoginResponse> {
    // Manejar ambos tipos de llamadas
    let email: string;
    let pass: string;

    if (typeof emailOrCredentials === "object") {
      email = emailOrCredentials.email;
      pass = emailOrCredentials.password;
    } else {
      email = emailOrCredentials;
      pass = password!;
    }
    try {
      const response = await fetch(`${API_BASE_URL}/api/users/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password: pass }),
      });

      const data = await response.json();

      if (response.ok && (data.success || data.access_token)) {
        // Guardar tokens en localStorage
        localStorage.setItem("access_token", data.access_token);
        localStorage.setItem("refresh_token", data.refresh_token);

        // Guardar información del usuario
        localStorage.setItem("user", JSON.stringify(data.user));

        return {
          success: true,
          data: {
            access_token: data.access_token,
            refresh_token: data.refresh_token,
            user: data.user,
          },
          message: data.message,
        };
      } else {
        return {
          success: false,
          error: data.error || data.message || "Error en la autenticación",
        };
      }
    } catch (error) {
      console.error("Error en login:", error);
      return {
        success: false,
        error: "Error de conexión con el servidor",
      };
    }
  }

  async getProfile() {
    try {
      const token = localStorage.getItem("access_token");
      if (!token) {
        throw new Error("No hay token de acceso");
      }

      const response = await fetch(`${API_BASE_URL}/api/users/profile`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (response.ok && data.success) {
        // Actualizar información del usuario en localStorage
        localStorage.setItem("user", JSON.stringify(data.data));
        return {
          success: true,
          data: data.data,
        };
      } else {
        throw new Error(data.message || "Error al obtener perfil");
      }
    } catch (error) {
      console.error("Error al obtener perfil:", error);
      this.logout();
      throw error;
    }
  }

  logout() {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user");
  }

  isAuthenticated(): boolean {
    const token = localStorage.getItem("access_token");
    return !!token;
  }

  getCurrentUser() {
    try {
      const userStr = localStorage.getItem("user");
      return userStr ? JSON.parse(userStr) : null;
    } catch (error) {
      console.error("Error al parsear usuario:", error);
      return null;
    }
  }

  hasPermission(permission: string): boolean {
    const user = this.getCurrentUser();
    if (!user) return false;

    // Admin tiene todos los permisos
    if (user.isAdmin) return true;

    // Verificar en la lista de permisos del usuario
    return user.permissions?.includes(permission) || false;
  }

  getUserPermissions(): string[] {
    const user = this.getCurrentUser();
    if (!user) return [];

    return user.permissions || [];
  }

  getUserRole() {
    const user = this.getCurrentUser();
    return user?.role || null;
  }
}

export const authService = new AuthService();
