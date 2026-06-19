/**
 * DMS Admin – Distribution Management System 2026
 * Core Type Definitions
 */

export interface User {
  id: number;
  name: string;
  email: string;
  avatar_url?: string;
  role?: string;
  created_at?: string;
  is_active?: boolean;
  active_context?: any;
  active_assignments?: any[];
}

export interface Abilities {
  roles: string[];
  permissions: string[];
}

export interface AuthContext {
  organization_id: number | null;
  branch_id: number | null;
  warehouse_id: number | null;
}

export interface LoginResponse {
  token: string;
  user: User;
  abilities: Abilities;
  context?: AuthContext;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
}

export type ModuleCategory = 'core' | 'business' | 'inventory' | 'governance' | 'system' | 'finance';

export interface SubModuleInfo {
  id: string;
  name: string;
  path: string;
  icon?: string;
  permissions?: string[];
}

export interface ModuleInfo {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  order: number;
  category: ModuleCategory;
  requiredPermissions: string[];
  subModules?: SubModuleInfo[];
}
