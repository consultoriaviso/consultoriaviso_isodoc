
export interface ClientContact {
  id?: string;
  nome: string;
  telefone: string;
  email: string;
  cargo: string;
  is_master: boolean;
}

export interface SubscriptionPlan {
  id: string;
  nome: string;
  usuarios_inclusos: number;
  preco_mensal: number;
  descricao: string;
  ativo: boolean;
}

export interface ClientFormData {
  name: string;
  nome_fantasia: string;
  cnpj: string;
  company_name?: string;
  endereco_logradouro: string;
  endereco_numero: string;
  endereco_complemento?: string;
  endereco_bairro: string;
  endereco_cidade: string;
  endereco_estado: string;
  endereco_cep: string;
  plano: string;
  data_vencimento: string;
  url_personalizada: string; // Novo campo
  contacts: ClientContact[];
  usuarios_liberados?: number;
}

export interface ClientRegistrationResult {
  success: boolean;
  client_id?: string;
  url_personalizada?: string;
  message?: string;
}
