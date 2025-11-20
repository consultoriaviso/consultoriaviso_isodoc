
// Additional type definitions for Supabase tables not included in the original types
export interface CompanyData {
  id: string;
  cnpj: string;
  razao_social: string;
  nome_fantasia: string;
  inscricao_estadual?: string;
  logradouro: string;
  numero: string;
  complemento?: string;
  bairro: string;
  cidade: string;
  cep: string;
  estado: string;
  responsavel: string;
  email: string;
  dominio: string;
  telefone: string;
  celular: string;
  logo_url?: string;
  created_at: string;
}

export interface Department {
  id: string;
  name: string;
  created_at: string;
}

export interface DocumentReference {
  id: string;
  group_name: string;
  reference: string;
  last_number: number;
  created_at: string;
}
