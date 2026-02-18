import { apiClient } from "@/shared/lib/api/client";
import { API_ENDPOINTS } from "@/shared/lib/api/config";
import { FormField, FormTemplate } from "@/shared/types";

export interface CreateFormTemplateRequest {
  name: string;
  description: string;
  fields: FormField[];
}

export interface UpdateFormTemplateRequest extends Partial<CreateFormTemplateRequest> {
  id: string;
}

export interface FormTemplateListParams {
  page?: number;
  limit?: number;
  search?: string;
}

export interface FormTemplateListResponse {
  templates: FormTemplate[];
  total: number;
  page: number;
  limit: number;
}

export const formTemplatesService = {
  async list(
    params?: FormTemplateListParams,
  ): Promise<FormTemplateListResponse> {
    return apiClient.get<FormTemplateListResponse>(
      API_ENDPOINTS.FORM_TEMPLATES.LIST,
      params as any,
    );
  },

  async get(id: string): Promise<FormTemplate> {
    return apiClient.get<FormTemplate>(API_ENDPOINTS.FORM_TEMPLATES.GET(id));
  },

  async create(data: CreateFormTemplateRequest): Promise<FormTemplate> {
    return apiClient.post<FormTemplate>(
      API_ENDPOINTS.FORM_TEMPLATES.CREATE,
      data,
    );
  },

  async patch(
    id: string,
    data: Partial<CreateFormTemplateRequest>,
  ): Promise<FormTemplate> {
    return apiClient.patch<FormTemplate>(
      API_ENDPOINTS.FORM_TEMPLATES.UPDATE(id),
      data,
    );
  },

  async delete(id: string): Promise<{ message: string }> {
    return apiClient.delete<{ message: string }>(
      API_ENDPOINTS.FORM_TEMPLATES.DELETE(id),
    );
  },
};
