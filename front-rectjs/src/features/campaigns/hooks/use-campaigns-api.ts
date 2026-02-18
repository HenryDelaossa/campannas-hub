import {
  CampaignListParams,
  campaignsService,
  CreateCampaignRequest,
} from "@/features/campaigns/services/campaigns.service";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export const CAMPAIGNS_QUERY_KEYS = {
  ALL: ["campaigns"] as const,
  LIST: (params?: CampaignListParams) => ["campaigns", "list", params] as const,
  DETAIL: (id: string) => ["campaigns", "detail", id] as const,
  PARTICIPANTS: (id: string) => ["campaigns", "participants", id] as const,
};

export function useCampaigns(params?: CampaignListParams) {
  return useQuery({
    queryKey: CAMPAIGNS_QUERY_KEYS.LIST(params),
    queryFn: () => campaignsService.list(params),
    staleTime: 10 * 1000, // 10 segundos
    refetchOnMount: true,
    refetchOnWindowFocus: false,
  });
}

export function useCampaign(id: string, enabled = true) {
  return useQuery({
    queryKey: CAMPAIGNS_QUERY_KEYS.DETAIL(id),
    queryFn: () => campaignsService.get(id),
    enabled: enabled && !!id,
    staleTime: 10 * 1000, // 10 segundos
    refetchOnMount: true,
  });
}

export function useCreateCampaign() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateCampaignRequest) => campaignsService.create(data),
    onSuccess: async () => {
      // Invalidar y esperar todas las queries de campañas
      await queryClient.invalidateQueries({
        queryKey: CAMPAIGNS_QUERY_KEYS.ALL,
        refetchType: "all",
      });
      toast.success("Campaña creada exitosamente");
    },
    onError: (error: any) => {
      toast.error(error?.data?.message || "Error al crear la campaña");
    },
  });
}

export function useUpdateCampaign() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: Partial<CreateCampaignRequest>;
    }) => campaignsService.patch(id, data),
    onMutate: async ({ id, data }) => {
      // Cancelar refetches pendientes
      await queryClient.cancelQueries({
        queryKey: CAMPAIGNS_QUERY_KEYS.DETAIL(id),
      });
      await queryClient.cancelQueries({ queryKey: CAMPAIGNS_QUERY_KEYS.ALL });

      // Snapshot de valores anteriores
      const previousCampaign = queryClient.getQueryData(
        CAMPAIGNS_QUERY_KEYS.DETAIL(id),
      );
      const previousCampaigns = queryClient.getQueryData(
        CAMPAIGNS_QUERY_KEYS.ALL,
      );

      // Actualizar optimistamente el detalle
      queryClient.setQueryData(CAMPAIGNS_QUERY_KEYS.DETAIL(id), (old: any) => {
        if (!old) return old;
        return { ...old, ...data };
      });

      // Actualizar optimistamente la lista
      queryClient.setQueryData(CAMPAIGNS_QUERY_KEYS.ALL, (old: any) => {
        if (!old?.campaigns) return old;
        return {
          ...old,
          campaigns: old.campaigns.map((campaign: any) =>
            campaign.id === id ? { ...campaign, ...data } : campaign,
          ),
        };
      });

      return { previousCampaign, previousCampaigns };
    },
    onSuccess: async (_, variables) => {
      // Invalidar y esperar refetch para sincronizar con servidor
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: CAMPAIGNS_QUERY_KEYS.ALL,
          refetchType: "all",
        }),
        queryClient.invalidateQueries({
          queryKey: CAMPAIGNS_QUERY_KEYS.DETAIL(variables.id),
          refetchType: "all",
        }),
      ]);
      toast.success("Campaña actualizada exitosamente");
    },
    onError: (error: any, variables, context) => {
      // Rollback en caso de error
      if (context?.previousCampaign) {
        queryClient.setQueryData(
          CAMPAIGNS_QUERY_KEYS.DETAIL(variables.id),
          context.previousCampaign,
        );
      }
      if (context?.previousCampaigns) {
        queryClient.setQueryData(
          CAMPAIGNS_QUERY_KEYS.ALL,
          context.previousCampaigns,
        );
      }
      toast.error(error?.data?.message || "Error al actualizar la campaña");
    },
  });
}

export function useDeleteCampaign() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => campaignsService.delete(id),
    onMutate: async (id) => {
      // Cancelar refetches pendientes
      await queryClient.cancelQueries({ queryKey: CAMPAIGNS_QUERY_KEYS.ALL });

      // Snapshot de valores anteriores
      const previousCampaigns = queryClient.getQueryData(
        CAMPAIGNS_QUERY_KEYS.ALL,
      );

      // Eliminar optimistamente
      queryClient.setQueryData(CAMPAIGNS_QUERY_KEYS.ALL, (old: any) => {
        if (!old?.campaigns) return old;
        return {
          ...old,
          campaigns: old.campaigns.filter(
            (campaign: any) => campaign.id !== id,
          ),
        };
      });

      return { previousCampaigns };
    },
    onSuccess: async () => {
      // Invalidar y esperar todas las queries de campañas
      await queryClient.invalidateQueries({
        queryKey: CAMPAIGNS_QUERY_KEYS.ALL,
        refetchType: "all",
      });
      toast.success("Campaña eliminada exitosamente");
    },
    onError: (error: any, _, context) => {
      // Rollback en caso de error
      if (context?.previousCampaigns) {
        queryClient.setQueryData(
          CAMPAIGNS_QUERY_KEYS.ALL,
          context.previousCampaigns,
        );
      }
      toast.error(error?.data?.message || "Error al eliminar la campaña");
    },
  });
}

export function useCloneCampaign() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (campaignId: string) => {
      // Obtener la campaña original
      const originalCampaign = await campaignsService.get(campaignId);

      // Crear una copia con el mismo contenido pero nombre modificado
      const clonedCampaign: CreateCampaignRequest = {
        title: `${originalCampaign.title} - Copia`,
        description: originalCampaign.description,
        startDate: originalCampaign.startDate,
        endDate: originalCampaign.endDate,
        participantLimit: originalCampaign.participantLimit,
        formTemplateId: originalCampaign.formTemplateId,
        formFields: originalCampaign.formFields,
        enabled: false,
      };

      return campaignsService.create(clonedCampaign);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: CAMPAIGNS_QUERY_KEYS.ALL,
        refetchType: "all",
      });
      toast.success("Campaña clonada exitosamente");
    },
    onError: (error: any) => {
      toast.error(error?.data?.message || "Error al clonar la campaña");
    },
  });
}

export function useCampaignParticipants(id: string, enabled = true) {
  return useQuery({
    queryKey: CAMPAIGNS_QUERY_KEYS.PARTICIPANTS(id),
    queryFn: () => campaignsService.getParticipants(id),
    enabled: enabled && !!id,
    staleTime: 10 * 1000,
  });
}

export function useExportParticipants() {
  return useMutation({
    mutationFn: (id: string) => campaignsService.exportParticipants(id),
    onSuccess: () => {
      toast.success("Participantes exportados exitosamente");
    },
    onError: (error: any) => {
      toast.error(error?.message || "Error al exportar participantes");
    },
  });
}

export function useExportConsolidated() {
  return useMutation({
    mutationFn: ({
      startDate,
      endDate,
    }: {
      startDate?: number;
      endDate?: number;
    }) => campaignsService.exportConsolidated(startDate, endDate),
    onSuccess: () => {
      toast.success("Consolidado exportado exitosamente");
    },
    onError: (error: any) => {
      toast.error(error?.message || "Error al exportar consolidado");
    },
  });
}
