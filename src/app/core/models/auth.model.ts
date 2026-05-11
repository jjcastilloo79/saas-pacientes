export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  avatarUrl?: string;
  role: UserRole;
  tenantId: string;
  permissions: Permission[];
  emailConfirmedAt?: string;
  lastSignInAt?: string;
  createdAt: string;
}

export type UserRole = 'super_admin' | 'admin' | 'doctor' | 'receptionist' | 'viewer';

export type Permission =
  | 'patients:read'
  | 'patients:write'
  | 'patients:delete'
  | 'appointments:read'
  | 'appointments:write'
  | 'appointments:delete'
  | 'payments:read'
  | 'payments:write'
  | 'reports:read'
  | 'users:read'
  | 'users:write'
  | 'users:delete'
  | 'roles:read'
  | 'roles:write'
  | 'settings:read'
  | 'settings:write';

export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  super_admin: [
    'patients:read','patients:write','patients:delete',
    'appointments:read','appointments:write','appointments:delete',
    'payments:read','payments:write',
    'reports:read',
    'users:read','users:write','users:delete',
    'roles:read','roles:write',
    'settings:read','settings:write',
  ],
  admin: [
    'patients:read','patients:write','patients:delete',
    'appointments:read','appointments:write','appointments:delete',
    'payments:read','payments:write',
    'reports:read',
    'users:read','users:write',
    'roles:read',
    'settings:read','settings:write',
  ],
  doctor: [
    'patients:read','patients:write',
    'appointments:read','appointments:write',
    'payments:read',
    'reports:read',
  ],
  receptionist: [
    'patients:read','patients:write',
    'appointments:read','appointments:write',
    'payments:read',
  ],
  viewer: [
    'patients:read',
    'appointments:read',
    'reports:read',
  ],
};

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface AuthSession {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
  user: AuthUser;
}

export interface AuthResponse {
  session: AuthSession | null;
  error: string | null;
}

export interface SupabaseSession {
  access_token: string;
  refresh_token: string;
  expires_at: number;
  expires_in: number;
  token_type: string;
  user: SupabaseUser;
}

export interface SupabaseUser {
  id: string;
  email: string;
  user_metadata: {
    full_name?: string;
    avatar_url?: string;
    role?: UserRole;
    tenant_id?: string;
  };
  app_metadata: {
    role?: UserRole;
    tenant_id?: string;
    permissions?: Permission[];
  };
  created_at: string;
  last_sign_in_at?: string;
  email_confirmed_at?: string;
}
