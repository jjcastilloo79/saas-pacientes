export interface ApiResponse<T> {
  data: T | null;
  error: ApiError | null;
  count?: number;
}

export interface ApiError {
  message: string;
  code?: string;
  details?: string;
  hint?: string;
  status?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface PaginationParams {
  page: number;
  pageSize: number;
  sortBy?: string;
  sortDir?: 'asc' | 'desc';
}

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  logoUrl?: string;
  plan: TenantPlan;
  settings: TenantSettings;
  isActive: boolean;
  createdAt: string;
}

export type TenantPlan = 'free' | 'starter' | 'pro' | 'enterprise';

export interface TenantSettings {
  timezone: string;
  locale: string;
  currency: string;
  dateFormat: string;
  appointmentDuration: number;
  workingHours: WorkingHours;
  features: FeatureFlags;
}

export interface WorkingHours {
  start: string;
  end: string;
  days: number[];
}

export interface FeatureFlags {
  payments: boolean;
  telemedicine: boolean;
  reports: boolean;
  multiDoctor: boolean;
  customForms: boolean;
}

export interface DashboardStats {
  totalPatients: number;
  totalAppointments: number;
  todayAppointments: number;
  pendingPayments: number;
  monthlyRevenue: number;
  patientGrowth: number;
  appointmentGrowth: number;
  revenueGrowth: number;
}

export interface NotificationMessage {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
  duration?: number;
}
