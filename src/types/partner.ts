
export interface BankInfo {
  bank: string;
  agency: string;
  account: string;
  pix?: string;
  [key: string]: string | undefined; // Add index signature
}

export interface Partner {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company_name?: string;
  created_at: string;
  document?: string;
  active: boolean;
  commission_rate: number;
  bank_info: BankInfo;
}
