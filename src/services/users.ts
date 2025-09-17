import { api, handleApiError } from "@/lib/api";

export interface Venue {
  id: number;
  name: string;
  city: string;
  address: string;
  is_current?: boolean;
}

export interface User {
  id: number;
  email: string;
  fullName: string;
  firstName: string;
  lastName: string;
  documentType?: {
    id: number;
    name: string;
    code: string;
    description?: string;
    requiresExpiration: boolean;
  };
  documentNumber?: string;
  isActive: boolean;
  isAdmin: boolean;
  venue?: Venue;
  role?: {
    id: number;
    name: string;
    description: string;
  };
  permissions: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserRequest {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  document_type_id: number;
  document_number: string;
  is_active: boolean;
  role_id: number;
  venue_ids: number[];
  primary_venue_id: number;
}

export interface UpdateUserRequest {
  email?: string;
  password?: string;
  first_name?: string;
  last_name?: string;
  document_type_id?: number;
  document_number?: string;
  is_active?: boolean;
  role_id?: number;
  venue_ids?: number[];
  primary_venue_id?: number;
}

export interface AvailableVenuesResponse {
  venues: Venue[];
  current_venue_id: number | null;
}

export interface ChangeVenueResponse {
  message: string;
  user: User;
}

class UsersService {
  private readonly baseUrl = "/api/users";

  async getProfile(): Promise<User> {
    try {
      const response = await api.get<{ user: User }>(`${this.baseUrl}/profile`);
      return response.data.user;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async getAllUsers(params?: {
    search?: string;
    page?: number;
    per_page?: number;
  }): Promise<{
    users: User[];
    total: number;
    page: number;
    per_page: number;
    pages: number;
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

      const url = `${this.baseUrl}/admin/users${
        searchParams.toString() ? `?${searchParams.toString()}` : ""
      }`;

      const response = await api.get<{
        users: User[];
        total: number;
        page: number;
        per_page: number;
        pages: number;
      }>(url);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async createUser(
    userData: CreateUserRequest
  ): Promise<{ message: string; user: User }> {
    try {
      const response = await api.post<{ message: string; user: User }>(
        `${this.baseUrl}/admin/create-user`,
        userData
      );
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async updateUser(
    userId: number,
    userData: UpdateUserRequest
  ): Promise<{ message: string; user: User }> {
    try {
      const response = await api.put<{ message: string; user: User }>(
        `${this.baseUrl}/admin/update-user/${userId}`,
        userData
      );
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async getAvailableVenues(): Promise<AvailableVenuesResponse> {
    try {
      const response = await api.get<AvailableVenuesResponse>(
        `${this.baseUrl}/available-venues`
      );
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  async changeVenue(venueId: number): Promise<ChangeVenueResponse> {
    try {
      const response = await api.post<ChangeVenueResponse>(
        `${this.baseUrl}/change-venue`,
        {
          venue_id: venueId,
        }
      );
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }
}

export const usersService = new UsersService();
