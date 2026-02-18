import { apiClient } from "@/shared/lib/api/client";
import { API_ENDPOINTS } from "@/shared/lib/api/config";
import { User } from "@/shared/types";

export interface UserListParams {
  role?: "admin" | "user";
  page?: number;
  limit?: number;
  search?: string;
}

export interface UserListResponse {
  users: User[];
  total: number;
  page: number;
  limit: number;
}

export interface UpdateUserRequest {
  firstName?: string;
  lastName?: string;
  phone?: string;
  phoneCountryCode?: string;
  address?: string;
  addressCountry?: string;
  documentType?: string;
  documentNumber?: string;
  birthCountry?: string;
  role?: "admin" | "user";
}

export const usersService = {
  async list(params?: UserListParams): Promise<UserListResponse> {
    return apiClient.get<UserListResponse>(
      API_ENDPOINTS.USERS.LIST,
      params as any,
    );
  },

  async get(id: string): Promise<User> {
    return apiClient.get<User>(API_ENDPOINTS.USERS.GET(id));
  },

  async patch(id: string, data: UpdateUserRequest): Promise<User> {
    return apiClient.patch<User>(API_ENDPOINTS.USERS.UPDATE(id), data);
  },

  async delete(id: string): Promise<void> {
    return apiClient.delete<void>(API_ENDPOINTS.USERS.DELETE(id));
  },
};
