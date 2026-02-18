import { apiClient } from "@/shared/lib/api/client";
import { API_ENDPOINTS } from "@/shared/lib/api/config";
import { Application } from "@/shared/types";

export interface CreateApplicationRequest {
  campaignId: string;
  formData: Record<string, any>;
}

export interface UpdateApplicationRequest {
  formData: Record<string, any>;
}

export interface ApplicationListParams {
  campaignId?: string;
  userId?: string;
  page?: number;
  limit?: number;
}

export interface ApplicationListResponse {
  applications: Application[];
  total: number;
  page: number;
  limit: number;
}

export const applicationsService = {
  async list(params?: ApplicationListParams): Promise<ApplicationListResponse> {
    return apiClient.get<ApplicationListResponse>(
      API_ENDPOINTS.APPLICATIONS.LIST,
      params as any,
    );
  },

  async get(id: string): Promise<Application> {
    return apiClient.get<Application>(API_ENDPOINTS.APPLICATIONS.GET(id));
  },

  async create(data: CreateApplicationRequest): Promise<Application> {
    return apiClient.post<Application>(API_ENDPOINTS.APPLICATIONS.CREATE, data);
  },

  async getMyApplications(): Promise<ApplicationListResponse> {
    return apiClient.get<ApplicationListResponse>(
      API_ENDPOINTS.APPLICATIONS.MY_APPLICATIONS,
    );
  },

  async getByCampaign(campaignId: string): Promise<ApplicationListResponse> {
    return apiClient.get<ApplicationListResponse>(
      API_ENDPOINTS.APPLICATIONS.BY_CAMPAIGN(campaignId),
    );
  },

  async update(
    id: string,
    data: UpdateApplicationRequest,
  ): Promise<Application> {
    return apiClient.patch<Application>(
      API_ENDPOINTS.APPLICATIONS.UPDATE(id),
      data,
    );
  },

  async delete(id: string): Promise<void> {
    return apiClient.delete<void>(API_ENDPOINTS.APPLICATIONS.DELETE(id));
  },
};
