import { supabase } from '@/integrations/supabase/client';

export interface MercadoPagoConfig {
  publicKey: string;
  accessToken: string;
  environment: 'sandbox' | 'production';
}

export interface PaymentPreference {
  items: Array<{
    title: string;
    quantity: number;
    unit_price: number;
    currency_id: string;
  }>;
  payer: {
    name: string;
    surname: string;
    email: string;
    phone?: {
      area_code: string;
      number: string;
    };
    identification?: {
      type: string;
      number: string;
    };
  };
  back_urls: {
    success: string;
    failure: string;
    pending: string;
  };
  auto_return: 'approved' | 'all';
  external_reference: string;
  notification_url: string;
  expires?: boolean;
  expiration_date_from?: string;
  expiration_date_to?: string;
}

class MercadoPagoService {
  private config: MercadoPagoConfig | null = null;

  async loadConfig(): Promise<MercadoPagoConfig> {
    if (this.config) return this.config;

    const { data, error } = await supabase
      .from('mercadopago_config')
      .select('*')
      .eq('is_active', true)
      .single();

    if (error || !data) {
      throw new Error('Configuração do Mercado Pago não encontrada');
    }

    this.config = {
      publicKey: data.public_key,
      accessToken: data.access_token,
      environment: data.environment as 'sandbox' | 'production'
    };

    return this.config;
  }

  async createPreference(preference: PaymentPreference): Promise<any> {
    const config = await this.loadConfig();
    
    const response = await fetch('https://api.mercadopago.com/checkout/preferences', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${config.accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(preference)
    });

    if (!response.ok) {
      throw new Error('Erro ao criar preferência de pagamento');
    }

    return response.json();
  }

  async getPayment(paymentId: string): Promise<any> {
    const config = await this.loadConfig();
    
    const response = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, {
      headers: {
        'Authorization': `Bearer ${config.accessToken}`
      }
    });

    if (!response.ok) {
      throw new Error('Erro ao buscar pagamento');
    }

    return response.json();
  }
}

export const mercadoPagoService = new MercadoPagoService();