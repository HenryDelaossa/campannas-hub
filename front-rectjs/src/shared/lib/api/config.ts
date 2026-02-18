export const API_CONFIG = {
  // en prod (Docker) nginx hace proxy de /api/* al backend, así no hay CORS
  // en dev apunta directo al puerto del backend
  BASE_URL:
    import.meta.env.VITE_API_BASE_URL ||
    (import.meta.env.PROD
      ? `${window.location.origin}/api`
      : "http://localhost:3001/api"),
  TIMEOUT: 30000,
  HEADERS: {
    "Content-Type": "application/json",
  },
};

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: "/auth/login",
    REGISTER: "/auth/register",
    LOGOUT: "/auth/logout",
    REFRESH: "/auth/refresh",
    ME: "/auth/me",
    CHANGE_PASSWORD: "/auth/change-password",
  },
  USERS: {
    LIST: "/users",
    GET: (id: string) => `/users/${id}`,
    UPDATE: (id: string) => `/users/${id}`,
    DELETE: (id: string) => `/users/${id}`,
  },
  CAMPAIGNS: {
    LIST: "/campaigns",
    GET: (id: string) => `/campaigns/${id}`,
    CREATE: "/campaigns",
    UPDATE: (id: string) => `/campaigns/${id}`,
    DELETE: (id: string) => `/campaigns/${id}`,
    PARTICIPANTS: (id: string) => `/campaigns/${id}/participants`,
    EXPORT_PARTICIPANTS: (id: string) => `/campaigns/${id}/participants/export`,
    EXPORT_CONSOLIDATED: "/campaigns/export/consolidated",
  },
  APPLICATIONS: {
    LIST: "/applications",
    GET: (id: string) => `/applications/${id}`,
    CREATE: "/applications",
    UPDATE: (id: string) => `/applications/${id}`,
    DELETE: (id: string) => `/applications/${id}`,
    MY_APPLICATIONS: "/applications/me",
    BY_CAMPAIGN: (campaignId: string) => `/applications/campaign/${campaignId}`,
  },
  FORM_TEMPLATES: {
    LIST: "/form-templates",
    GET: (id: string) => `/form-templates/${id}`,
    CREATE: "/form-templates",
    UPDATE: (id: string) => `/form-templates/${id}`,
    DELETE: (id: string) => `/form-templates/${id}`,
  },
};
