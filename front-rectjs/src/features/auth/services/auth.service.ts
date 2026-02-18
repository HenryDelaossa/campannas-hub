import { apiClient } from "@/shared/lib/api/client";
import { API_ENDPOINTS } from "@/shared/lib/api/config";
import { PasswordStatus, Session, User } from "@/shared/types";

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: User;
  session: Session;
  accessToken: string;
  refreshToken: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone: string;
  phoneCountryCode: string;
  address: string;
  addressCountry: string;
  documentType: string;
  documentNumber: string;
  birthCountry: string;
  termsAccepted: boolean;
}

export interface RegisterResponse {
  user: User;
  session: Session;
  accessToken: string;
  refreshToken: string;
}

export interface MeResponse {
  user: User;
  session: Session | null;
  passwordStatus: PasswordStatus;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface ChangePasswordResponse {
  message: string;
  passwordStatus: PasswordStatus;
}

export const authService = {
  async login(data: LoginRequest): Promise<LoginResponse> {
    return apiClient.post<LoginResponse>(API_ENDPOINTS.AUTH.LOGIN, data);
  },

  async register(data: RegisterRequest): Promise<RegisterResponse> {
    return apiClient.post<RegisterResponse>(API_ENDPOINTS.AUTH.REGISTER, data);
  },

  async logout(): Promise<void> {
    return apiClient.post<void>(API_ENDPOINTS.AUTH.LOGOUT);
  },

  async me(): Promise<MeResponse> {
    return apiClient.get<MeResponse>(API_ENDPOINTS.AUTH.ME);
  },

  async refreshToken(): Promise<{ expiresAt: number }> {
    return apiClient.post<{ expiresAt: number }>(API_ENDPOINTS.AUTH.REFRESH);
  },

  async changePassword(
    data: ChangePasswordRequest,
  ): Promise<ChangePasswordResponse> {
    return apiClient.post<ChangePasswordResponse>(
      API_ENDPOINTS.AUTH.CHANGE_PASSWORD,
      data,
    );
  },
};
