import {
  authService,
  ChangePasswordRequest,
  LoginRequest,
  RegisterRequest,
} from "@/features/auth/services/auth.service";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export const AUTH_QUERY_KEYS = {
  ME: ["auth", "me"] as const,
};

export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: LoginRequest) => authService.login(data),
    onSuccess: (response) => {
      queryClient.setQueryData(AUTH_QUERY_KEYS.ME, response);
      toast.success("Inicio de sesión exitoso");
    },
    onError: (error: any) => {
      toast.error(error?.data?.message || "Error al iniciar sesión");
    },
  });
}

export function useRegister() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: RegisterRequest) => authService.register(data),
    onSuccess: (response) => {
      queryClient.setQueryData(AUTH_QUERY_KEYS.ME, response);
      toast.success("Registro exitoso");
    },
    onError: (error: any) => {
      toast.error(error?.data?.message || "Error al registrarse");
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => authService.logout(),
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: AUTH_QUERY_KEYS.ME });
      queryClient.clear();
      toast.success("Sesión cerrada correctamente");
    },
    onError: (error: any) => {
      queryClient.clear();
      toast.error(error?.data?.message || "Error al cerrar sesión");
    },
  });
}

export function useMe(enabled = true) {
  return useQuery({
    queryKey: AUTH_QUERY_KEYS.ME,
    queryFn: () => authService.me(),
    enabled: enabled,
    refetchOnMount: true, // sin esto la sesión no se recupera al recargar
    retry: false, // si falla es 401, no retry
    staleTime: 5 * 60 * 1000,
    refetchInterval: 60 * 60 * 1000, // re-check por si expiró la contraseña
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: (data: ChangePasswordRequest) =>
      authService.changePassword(data),
    onError: (error: any) => {
      toast.error(
        error?.data?.message ||
          error?.message ||
          "Error al cambiar la contraseña",
      );
    },
  });
}
