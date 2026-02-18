export type UserRole = "admin" | "user";

export type CampaignStatus = "upcoming" | "active" | "full" | "expired";

export type DocumentType =
  | "passport"
  | "national_id"
  | "drivers_license"
  | "residence_permit"
  | "dni"
  | "cedula"
  | "rut"
  | "curp";

export type FormFieldType =
  | "text"
  | "email"
  | "number"
  | "textarea"
  | "select"
  | "checkbox"
  | "date"
  | "phone";

export interface Country {
  code: string;
  name: string;
  phoneCode: string;
  documentTypes: DocumentType[];
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  phoneCountryCode: string;
  address: string;
  addressCountry: string;
  documentType: DocumentType;
  documentNumber: string;
  birthCountry: string;
  role: UserRole;
  termsAcceptedAt: number;
  passwordCreatedAt: number;
  sessionId: string | null;
  createdAt: number;
}

export interface Session {
  userId: string;
  sessionId: string;
  accessToken: string;
  createdAt: number;
  expiresAt: number;
}

export interface PasswordStatus {
  expired: boolean;
  needsChange: boolean;
  daysUntilExpiration: number;
}

export interface FormFieldOption {
  label: string;
  value: string;
}

export interface FormField {
  id: string;
  label: string;
  type: FormFieldType;
  required: boolean;
  options?: FormFieldOption[];
  placeholder?: string;
}

export interface FormTemplate {
  id: string;
  name: string;
  description: string;
  fields: FormField[];
  createdBy: string;
  createdAt: number;
  updatedAt: number;
}

export interface Campaign {
  id: string;
  title: string;
  description: string;
  category: string | null;
  startDate: number;
  endDate: number;
  participantLimit: number;
  currentParticipants: number;
  formFields: FormField[];
  formTemplateId?: string;
  enabled: boolean;
  createdBy: string;
  createdAt: number;
  updatedAt: number;
}

export interface Application {
  id: string;
  campaignId: string;
  userId: string;
  formData: Record<string, any>;
  appliedAt: number;
  campaign?: Campaign;
  user?: User;
}

export interface AuthState {
  user: User | null;
  session: Session | null;
  passwordStatus: PasswordStatus | null;
  isAuthenticated: boolean;
}
