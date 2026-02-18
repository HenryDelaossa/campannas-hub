import {
  UpdateUserRequest,
  UserListParams,
  usersService,
} from "@/features/admin/services/users.service";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export const USERS_QUERY_KEYS = {
  ALL: ["users"] as const,
  LIST: (params?: UserListParams) => ["users", "list", params] as const,
  DETAIL: (id: string) => ["users", "detail", id] as const,
};

export function useUsers(params?: UserListParams) {
  return useQuery({
    queryKey: USERS_QUERY_KEYS.LIST(params),
    queryFn: () => usersService.list(params),
    staleTime: 60 * 1000,
  });
}

export function useUser(id: string, enabled = true) {
  return useQuery({
    queryKey: USERS_QUERY_KEYS.DETAIL(id),
    queryFn: () => usersService.get(id),
    enabled: enabled && !!id,
  });
}

export function useUpdateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateUserRequest }) =>
      usersService.patch(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: USERS_QUERY_KEYS.ALL });
      queryClient.invalidateQueries({
        queryKey: USERS_QUERY_KEYS.DETAIL(variables.id),
      });
      toast.success("Usuario actualizado exitosamente");
    },
    onError: (error: any) => {
      toast.error(error?.data?.message || "Error al actualizar el usuario");
    },
  });
}

export function useDeleteUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => usersService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: USERS_QUERY_KEYS.ALL });
      toast.success("Usuario eliminado exitosamente");
    },
    onError: (error: any) => {
      toast.error(error?.data?.message || "Error al eliminar el usuario");
    },
  });
}
