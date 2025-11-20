
export interface BankInfo {
  bank_name?: string;
  agency?: string;
  account?: string;
  account_type?: "checking" | "savings";
  pix_key?: string;
  [key: string]: string | undefined | "checking" | "savings"; // Add index signature
}

export interface Partner {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company_name?: string;
  document?: string;
  commission_rate: number;
  active: boolean;
  bank_info?: BankInfo;
  created_at?: string;
}

export interface PartnerCommission {
  id: string;
  partner_id: string;
  client_id: string;
  amount: number;
  percentage: number;
  payment_date?: string | null;
  subscription_id: string;
  status: "pending" | "paid" | "canceled";
  reference_period: string;
  payment_notes?: string;
  created_at: string;
  clients?: any; // Add the clients property
}

// User roles
export type UserRole = "master" | "admin" | "responsavel" | "registrador" | "revisor" | "seguidor" | "visualizador" | "partner" | "partner_staff" | "manager" | "user";

// Module permissions
export interface ModulePermission {
  access: "none" | "view" | "edit";
  roles: {
    elaborador: boolean;
    revisor: boolean;
    aprovador: boolean;
    responsavel?: boolean;
    seguidor?: boolean;
  };
  module?: string;
}

export interface ModulePermissions {
  [moduleKey: string]: ModulePermission;
}

// User interface
export interface User {
  id: string;
  username: string;
  name: string;
  email: string;
  role: UserRole;
  active: boolean;
  created_at?: string;
  email_verified_at?: string;
  first_login_at?: string;
  account_status?: string;
  verified?: boolean;
}

// Authentication types
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface UserSession {
  user_id: string;
  username: string;
  email: string;
  role: UserRole;
  permissions: ModulePermissions;
  partner_id?: string;
  client_id?: string;
  token: string;
  expires_at: string;
}

export interface LoginAttemptsResponse {
  success: boolean;
  message?: string;
  locked?: boolean;
  attempts?: number;
  max_attempts?: number;
  session_id?: string;
  user_id?: string;
  username?: string;
  email?: string;
  role?: string;
  permissions?: ModulePermissions;
  partner_id?: string;
  expires_at?: string;
}

// Deletion log
export interface DeletionLog {
  id: string;
  table_name: string;
  record_id: string;
  record_data: any;
  reason: string;
  deleted_by: string;
  users_auth?: {
    username: string;
    email: string;
  };
  created_at: string;
}

// Esta é uma definição temporária para tratar Json nos tipos do Supabase
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];
