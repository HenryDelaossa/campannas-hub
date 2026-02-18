import {
  CreateFormTemplateRequest,
  FormTemplateListParams,
  formTemplatesService,
} from "@/features/form-templates/services/form-templates.service";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export const FORM_TEMPLATES_QUERY_KEYS = {
  ALL: ["form-templates"] as const,
  LIST: (params?: FormTemplateListParams) =>
    ["form-templates", "list", params] as const,
  DETAIL: (id: string) => ["form-templates", "detail", id] as const,
};

export function useFormTemplates(params?: FormTemplateListParams) {
  return useQuery({
    queryKey: FORM_TEMPLATES_QUERY_KEYS.LIST(params),
    queryFn: () => formTemplatesService.list(params),
    staleTime: 30 * 1000, // 30 segundos
    refetchOnMount: true,
  });
}

export function useFormTemplate(id: string, enabled = true) {
  return useQuery({
    queryKey: FORM_TEMPLATES_QUERY_KEYS.DETAIL(id),
    queryFn: () => formTemplatesService.get(id),
    enabled: enabled && !!id,
    staleTime: 30 * 1000, // 30 segundos
  });
}

export function useCreateFormTemplate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateFormTemplateRequest) =>
      formTemplatesService.create(data),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: FORM_TEMPLATES_QUERY_KEYS.ALL,
      });
      toast.success("Plantilla de formulario creada exitosamente");
    },
    onError: (error: any) => {
      toast.error(error?.data?.message || "Error al crear la plantilla");
    },
  });
}

export function useUpdateFormTemplate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: Partial<CreateFormTemplateRequest>;
    }) => formTemplatesService.patch(id, data),
    onSuccess: async (_, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: FORM_TEMPLATES_QUERY_KEYS.ALL,
        }),
        queryClient.invalidateQueries({
          queryKey: FORM_TEMPLATES_QUERY_KEYS.DETAIL(variables.id),
        }),
      ]);
      toast.success("Plantilla actualizada exitosamente");
    },
    onError: (error: any) => {
      toast.error(error?.data?.message || "Error al actualizar la plantilla");
    },
  });
}

export function useDeleteFormTemplate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => formTemplatesService.delete(id),
    onMutate: async (id) => {
      // Cancelar refetches pendientes
      await queryClient.cancelQueries({
        queryKey: FORM_TEMPLATES_QUERY_KEYS.ALL,
      });

      // Snapshot de valores anteriores
      const previousTemplates = queryClient.getQueryData(
        FORM_TEMPLATES_QUERY_KEYS.ALL,
      );

      // Eliminar optimistamente
      queryClient.setQueryData(FORM_TEMPLATES_QUERY_KEYS.ALL, (old: any) => {
        if (!old?.formTemplates) return old;
        return {
          ...old,
          formTemplates: old.formTemplates.filter(
            (template: any) => template.id !== id,
          ),
        };
      });

      return { previousTemplates };
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: FORM_TEMPLATES_QUERY_KEYS.ALL,
      });
      toast.success("Plantilla eliminada exitosamente");
    },
    onError: (error: any, _, context) => {
      // Rollback en caso de error
      if (context?.previousTemplates) {
        queryClient.setQueryData(
          FORM_TEMPLATES_QUERY_KEYS.ALL,
          context.previousTemplates,
        );
      }
      toast.error(error?.data?.message || "Error al eliminar la plantilla");
    },
  });
}
