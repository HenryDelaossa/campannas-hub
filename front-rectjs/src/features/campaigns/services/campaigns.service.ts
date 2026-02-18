import { apiClient } from "@/shared/lib/api/client";
import { API_ENDPOINTS } from "@/shared/lib/api/config";
import { Campaign } from "@/shared/types";

export interface CreateCampaignRequest {
  title: string;
  description: string;
  startDate: number;
  endDate: number;
  participantLimit: number;
  formTemplateId?: string;
  formFields?: any[];
  enabled: boolean;
}

export interface UpdateCampaignRequest extends Partial<CreateCampaignRequest> {
  id: string;
}

export interface CampaignListParams {
  status?: "upcoming" | "active" | "full" | "expired";
  enabled?: "true" | "false";
  search?: string;
  page?: number;
  limit?: number;
}

export interface CampaignListResponse {
  campaigns: Campaign[];
  total: number;
  page: number;
  limit: number;
}

export interface ParticipantResponse {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  appliedAt: number;
  formData: Record<string, any>;
}

export const campaignsService = {
  async list(params?: CampaignListParams): Promise<CampaignListResponse> {
    return apiClient.get<CampaignListResponse>(
      API_ENDPOINTS.CAMPAIGNS.LIST,
      params as any,
    );
  },

  async get(id: string): Promise<Campaign> {
    return apiClient.get<Campaign>(API_ENDPOINTS.CAMPAIGNS.GET(id));
  },

  async create(data: CreateCampaignRequest): Promise<Campaign> {
    return apiClient.post<Campaign>(API_ENDPOINTS.CAMPAIGNS.CREATE, data);
  },

  async patch(
    id: string,
    data: Partial<CreateCampaignRequest>,
  ): Promise<Campaign> {
    return apiClient.patch<Campaign>(API_ENDPOINTS.CAMPAIGNS.UPDATE(id), data);
  },

  async delete(id: string): Promise<void> {
    return apiClient.delete<void>(API_ENDPOINTS.CAMPAIGNS.DELETE(id));
  },

  async getParticipants(id: string): Promise<ParticipantResponse[]> {
    return apiClient.get<ParticipantResponse[]>(
      API_ENDPOINTS.CAMPAIGNS.PARTICIPANTS(id),
    );
  },

  async exportParticipants(id: string): Promise<void> {
    const url = `${import.meta.env.VITE_API_BASE_URL || "http://localhost:3001/api"}${API_ENDPOINTS.CAMPAIGNS.EXPORT_PARTICIPANTS(id)}`;

    const response = await fetch(url, {
      method: "GET",
      credentials: "include",
    });

    if (!response.ok) {
      throw new Error("Error al exportar participantes");
    }

    const blob = await response.blob();
    const contentDisposition = response.headers.get("Content-Disposition");

    // Intentar extraer el nombre del archivo de varias formas
    let filename = `participantes_${Date.now()}.csv`;
    if (contentDisposition) {
      // Intentar con filename="..."
      const filenameMatch = contentDisposition.match(
        /filename[^;=\n]*=["']?([^"';]+)["']?/i,
      );
      if (filenameMatch && filenameMatch[1]) {
        filename = filenameMatch[1].trim();
      }
    }

    // Crear un enlace temporal y hacer clic en él para descargar el archivo
    const downloadUrl = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = downloadUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(downloadUrl);
  },

  async exportConsolidated(
    startDate?: number,
    endDate?: number,
  ): Promise<void> {
    const baseUrl = `${import.meta.env.VITE_API_BASE_URL || "http://localhost:3001/api"}${API_ENDPOINTS.CAMPAIGNS.EXPORT_CONSOLIDATED}`;
    const params = new URLSearchParams();

    if (startDate) {
      params.append("startDate", String(startDate));
    }
    if (endDate) {
      params.append("endDate", String(endDate));
    }

    const url = params.toString() ? `${baseUrl}?${params.toString()}` : baseUrl;

    const response = await fetch(url, {
      method: "GET",
      credentials: "include",
    });

    if (!response.ok) {
      throw new Error("Error al exportar consolidado");
    }

    const blob = await response.blob();
    const contentDisposition = response.headers.get("Content-Disposition");

    // Intentar extraer el nombre del archivo de varias formas
    let filename = `consolidado_${Date.now()}.csv`;
    if (contentDisposition) {
      // Intentar con filename="..."
      const filenameMatch = contentDisposition.match(
        /filename[^;=\n]*=["']?([^"';]+)["']?/i,
      );
      if (filenameMatch && filenameMatch[1]) {
        filename = filenameMatch[1].trim();
      }
    }

    // Crear un enlace temporal y hacer clic en él para descargar el archivo
    const downloadUrl = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = downloadUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(downloadUrl);
  },
};
