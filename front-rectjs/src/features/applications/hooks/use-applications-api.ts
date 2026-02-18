import {
  ApplicationListParams,
  applicationsService,
  CreateApplicationRequest,
  UpdateApplicationRequest,
} from "@/features/applications/services/applications.service";
import { CAMPAIGNS_QUERY_KEYS } from "@/features/campaigns/hooks/use-campaigns-api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export const APPLICATIONS_QUERY_KEYS = {
  ALL: ["applications"] as const,
  LIST: (params?: ApplicationListParams) =>
    ["applications", "list", params] as const,
  DETAIL: (id: string) => ["applications", "detail", id] as const,
  MY_APPLICATIONS: ["applications", "me"] as const,
  BY_CAMPAIGN: (campaignId: string) =>
    ["applications", "campaign", campaignId] as const,
};

export function useApplications(params?: ApplicationListParams) {
  return useQuery({
    queryKey: APPLICATIONS_QUERY_KEYS.LIST(params),
    queryFn: () => applicationsService.list(params),
    staleTime: 10 * 1000, // 10 segundos
    refetchOnMount: true,
  });
}

export function useApplication(id: string, enabled = true) {
  return useQuery({
    queryKey: APPLICATIONS_QUERY_KEYS.DETAIL(id),
    queryFn: () => applicationsService.get(id),
    enabled: enabled && !!id,
    staleTime: 10 * 1000, // 10 segundos
  });
}

export function useMyApplications(enabled = true) {
  return useQuery({
    queryKey: APPLICATIONS_QUERY_KEYS.MY_APPLICATIONS,
    queryFn: () => applicationsService.getMyApplications(),
    enabled,
    staleTime: 5 * 1000, // 5 segundos - más frecuente para la vista del usuario
    refetchOnMount: true,
  });
}

export function useApplicationsByCampaign(campaignId: string, enabled = true) {
  return useQuery({
    queryKey: APPLICATIONS_QUERY_KEYS.BY_CAMPAIGN(campaignId),
    queryFn: () => applicationsService.getByCampaign(campaignId),
    enabled: enabled && !!campaignId,
    staleTime: 10 * 1000,
  });
}

export function useCreateApplication() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateApplicationRequest) =>
      applicationsService.create(data),
    onSuccess: async (newApp, variables) => {
      // Invalidar y esperar a que se refresque la data
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: APPLICATIONS_QUERY_KEYS.ALL,
        }),
        queryClient.invalidateQueries({
          queryKey: APPLICATIONS_QUERY_KEYS.MY_APPLICATIONS,
        }),
        queryClient.invalidateQueries({
          queryKey: APPLICATIONS_QUERY_KEYS.BY_CAMPAIGN(variables.campaignId),
        }),
        queryClient.invalidateQueries({ queryKey: CAMPAIGNS_QUERY_KEYS.ALL }),
        queryClient.invalidateQueries({
          queryKey: CAMPAIGNS_QUERY_KEYS.DETAIL(variables.campaignId),
        }),
      ]);
      toast.success("Postulación enviada exitosamente");
    },
    onError: (error: any) => {
      toast.error(error?.data?.message || "Error al enviar la postulación");
    },
  });
}

export function useUpdateApplication() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: UpdateApplicationRequest;
    }) => applicationsService.update(id, data),
    onMutate: async ({ id, data }) => {
      // Cancelar refetches pendientes
      await queryClient.cancelQueries({
        queryKey: APPLICATIONS_QUERY_KEYS.MY_APPLICATIONS,
      });

      // Snapshot del valor anterior
      const previousApps = queryClient.getQueryData(
        APPLICATIONS_QUERY_KEYS.MY_APPLICATIONS,
      );

      // Actualizar optimistamente
      queryClient.setQueryData(
        APPLICATIONS_QUERY_KEYS.MY_APPLICATIONS,
        (old: any) => {
          if (!old?.applications) return old;
          return {
            ...old,
            applications: old.applications.map((app: any) =>
              app.id === id ? { ...app, formData: data.formData } : app,
            ),
          };
        },
      );

      return { previousApps };
    },
    onSuccess: async (updatedApp) => {
      // Invalidar y esperar refetch
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: APPLICATIONS_QUERY_KEYS.ALL,
        }),
        queryClient.invalidateQueries({
          queryKey: APPLICATIONS_QUERY_KEYS.MY_APPLICATIONS,
        }),
        queryClient.invalidateQueries({
          queryKey: APPLICATIONS_QUERY_KEYS.DETAIL(updatedApp.id),
        }),
      ]);
      if (updatedApp.campaignId) {
        await queryClient.invalidateQueries({
          queryKey: APPLICATIONS_QUERY_KEYS.BY_CAMPAIGN(updatedApp.campaignId),
        });
      }
      toast.success("Aplicación actualizada exitosamente");
    },
    onError: (error: any, _, context) => {
      // Rollback en caso de error
      if (context?.previousApps) {
        queryClient.setQueryData(
          APPLICATIONS_QUERY_KEYS.MY_APPLICATIONS,
          context.previousApps,
        );
      }
      toast.error(error?.data?.message || "Error al actualizar la aplicación");
    },
  });
}

export function useDeleteApplication() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => applicationsService.delete(id),
    onSuccess: async () => {
      // Invalidar y esperar refetch para sincronizar con el servidor
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: APPLICATIONS_QUERY_KEYS.ALL,
        }),
        queryClient.invalidateQueries({
          queryKey: APPLICATIONS_QUERY_KEYS.MY_APPLICATIONS,
        }),
        queryClient.invalidateQueries({ queryKey: CAMPAIGNS_QUERY_KEYS.ALL }),
      ]);
      toast.success("Aplicación eliminada exitosamente");
    },
    onError: (error: any) => {
      toast.error(error?.data?.message || "Error al eliminar la aplicación");
    },
  });
}
