import { supabase } from "@/integrations/supabase/client";

export interface CompanyClient {
  id?: string;
  name: string;
  email?: string;
  document?: string;
  phone?: string;
  contact_name?: string;
  contact_email?: string;
  contact_phone?: string;
  address_street?: string;
  address_number?: string;
  address_complement?: string;
  address_district?: string;
  address_city?: string;
  address_state?: string;
  address_zip?: string;
  contacts?: Array<{ name: string; email?: string; phone?: string; role?: string }>;
}

export const listCompanyClients = async (): Promise<CompanyClient[]> => {
  const { data, error } = await (supabase as any).functions.invoke('company-clients-list');
  if (error) throw new Error(error.message || 'Erro ao listar clientes');
  return Array.isArray(data?.clients) ? data.clients : [];
}

export const upsertCompanyClient = async (client: CompanyClient): Promise<CompanyClient> => {
  const { data, error } = await (supabase as any).functions.invoke('company-clients-upsert', { body: client });
  if (error) throw new Error(error.message || 'Erro ao salvar cliente');
  if (data?.error) throw new Error(data.error);
  return data?.client as CompanyClient;
}
