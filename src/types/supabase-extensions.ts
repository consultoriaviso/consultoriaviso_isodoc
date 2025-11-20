
import { SupabaseClient } from "@supabase/supabase-js";
import { PartnerCommission, Partner } from "./auth";
import { Ticket } from "./support";

// Create a type for RPC response
export type SupabaseRpcResponse<T = any> = Promise<{
  data: T;
  error: Error | null;
  count: number | null;
  status: number;
  statusText: string;
}>;

// Define the interface correctly without extending SupabaseClient
export interface SupabaseClientWithFunctions {
  rpc<T = any>(
    fn: string,
    params?: object,
    options?: {
      head?: boolean;
      count?: null | "exact" | "planned" | "estimated";
    }
  ): SupabaseRpcResponse<T>;
}

// Create a combined type for both standard client and our custom functions
export type SupabaseClientExtended = SupabaseClient<any, "public", any> & SupabaseClientWithFunctions;
