import { supabase } from '@/integrations/supabase/client'

interface CreateCheckoutSessionPayload {
  plan: 'Basic' | 'Professional' | 'Enterprise'
  client_id?: string
  success_url: string
  cancel_url: string
  customer_email?: string
  company_name?: string
  cnpj?: string
  responsible_name?: string
  responsible_job_title?: string
  responsible_phone?: string
  password_hash?: string
}

class StripeService {
  async createCheckoutSession(payload: CreateCheckoutSessionPayload): Promise<{ url: string; sessionId: string; clientId?: string; publishableKey?: string }> {
    const { data, error } = await (supabase as any).functions.invoke('stripe-create-checkout', {
      body: payload,
    })
    if (error) throw new Error(error.message || (data?.error as string) || 'Erro ao criar sessão de checkout')
    if (!data?.id || !data?.url) throw new Error('Checkout indisponível')
    return { url: data.url as string, sessionId: data.id as string, clientId: data.client_id as string | undefined, publishableKey: data.publishable_key as string | undefined }
  }
}

export const stripeService = new StripeService()
