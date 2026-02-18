import { API_CONFIG } from "../shared/lib/api/config";

export class ApiError extends Error {
  constructor(
    public status: number,
    public statusText: string,
    public data?: any,
  ) {
    super(`API Error: ${status} ${statusText}`);
    this.name = "ApiError";
  }
}

interface RequestOptions extends RequestInit {
  params?: Record<string, string | number | boolean>;
}

export class ApiClient {
  private baseUrl: string;
  private timeout: number;
  private isRefreshing = false;
  private refreshSubscribers: Array<(token: string) => void> = [];
  private onAuthError?: () => void;

  constructor() {
    this.baseUrl = API_CONFIG.BASE_URL;
    this.timeout = API_CONFIG.TIMEOUT;
  }

  setAuthErrorHandler(handler: () => void) {
    this.onAuthError = handler;
  }

  private subscribeTokenRefresh(callback: (token: string) => void) {
    this.refreshSubscribers.push(callback);
  }

  private onRefreshed(token: string) {
    this.refreshSubscribers.forEach((callback) => callback(token));
    this.refreshSubscribers = [];
  }

  private async refreshToken(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/auth/refresh`, {
        method: "POST",
        credentials: "include",
      });

      if (response.ok) {
        return true;
      }
      return false;
    } catch (error) {
      return false;
    }
  }

  private buildUrl(
    endpoint: string,
    params?: Record<string, string | number | boolean>,
  ): string {
    // Concatenar correctamente baseUrl y endpoint
    const fullUrl = `${this.baseUrl}${endpoint}`;
    const url = new URL(fullUrl);

    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        url.searchParams.append(key, String(value));
      });
    }

    return url.toString();
  }

  private async fetchWithTimeout(
    url: string,
    options: RequestInit,
  ): Promise<Response> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      return response;
    } catch (error) {
      clearTimeout(timeoutId);
      if (error instanceof Error && error.name === "AbortError") {
        throw new Error("Request timeout");
      }
      throw error;
    }
  }

  private async handleResponse<T>(response: Response): Promise<T> {
    if (!response.ok) {
      let errorData;
      try {
        errorData = await response.json();
      } catch {
        errorData = { message: response.statusText };
      }

      // Si es 401, disparar evento de error de autenticación
      if (response.status === 401) {
        // Notificar al contexto de auth para que maneje el logout/login
        if (this.onAuthError) {
          this.onAuthError();
        }
      }

      throw new ApiError(response.status, response.statusText, errorData);
    }

    if (response.status === 204) {
      return {} as T;
    }

    return response.json();
  }

  async request<T>(
    endpoint: string,
    options: RequestOptions = {},
    retryCount = 0,
  ): Promise<T> {
    const { params, headers, ...fetchOptions } = options;

    const url = this.buildUrl(endpoint, params);

    const requestHeaders: HeadersInit = {
      ...API_CONFIG.HEADERS,
      ...headers,
    };

    try {
      const response = await this.fetchWithTimeout(url, {
        ...fetchOptions,
        headers: requestHeaders,
        credentials: "include", // Enviar cookies automáticamente
      });

      return await this.handleResponse<T>(response);
    } catch (error) {
      // Si es un error 401 y aún no hemos intentado refrescar
      if (
        error instanceof ApiError &&
        error.status === 401 &&
        retryCount === 0
      ) {
        // Intentar refrescar el token
        if (this.isRefreshing) {
          // Si ya hay un refresh en proceso, esperar a que termine
          return new Promise<T>((resolve, reject) => {
            this.subscribeTokenRefresh(async () => {
              try {
                const retryResponse = await this.request<T>(
                  endpoint,
                  options,
                  retryCount + 1,
                );
                resolve(retryResponse);
              } catch (err) {
                reject(err);
              }
            });
          });
        }

        // Marcar que estamos refreshing
        this.isRefreshing = true;

        // Intentar refresh
        const refreshSuccess = await this.refreshToken();

        this.isRefreshing = false;

        if (refreshSuccess) {
          // Notificar a las peticiones en espera
          this.onRefreshed("refreshed");

          // Reintentar la petición original
          return this.request<T>(endpoint, options, retryCount + 1);
        } else {
          // Si el refresh falló, disparar el handler de error de auth
          if (this.onAuthError) {
            this.onAuthError();
          }
          throw error;
        }
      }

      // Para otros errores o si ya reintentamos, lanzar el error
      throw error;
    }
  }

  async get<T>(
    endpoint: string,
    params?: Record<string, string | number | boolean>,
  ): Promise<T> {
    return this.request<T>(endpoint, { method: "GET", params });
  }

  async post<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async put<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async patch<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  }

  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: "DELETE" });
  }
}

export const apiClient = new ApiClient();
