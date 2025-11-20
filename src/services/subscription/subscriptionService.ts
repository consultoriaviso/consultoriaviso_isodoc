import { supabase } from '@/integrations/supabase/client';
import { mercadoPagoService } from '../mercadopago/mercadopagoService';

export interface SubscriptionData {
  clientId: string;
  planId: string;
  paymentData: any;
}

class SubscriptionService {
  async createSubscription(data: SubscriptionData) {
    try {
      // 1. Criar registro de assinatura
      const { data: subscription, error: subError } = await supabase
        .from('subscriptions')
        .insert({
          client_id: data.clientId,
          plan_id: data.planId,
          status: 'pending_payment',
          current_period_start: new Date(),
          current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 dias
          next_billing_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
        })
        .select()
        .single();

      if (subError) throw subError;

      // 2. Criar transação de pagamento
      const { data: transaction, error: transError } = await supabase
        .from('payment_transactions')
        .insert({
          client_id: data.clientId,
          amount: data.paymentData.amount,
          status: 'pending',
          description: `Assinatura - ${data.paymentData.planName}`,
          external_reference: subscription.id
        })
        .select()
        .single();

      if (transError) throw transError;

      return { subscription, transaction };
    } catch (error) {
      console.error('Erro ao criar assinatura:', error);
      throw error;
    }
  }

  async activateSubscription(clientId: string, paymentId: string) {
    try {
      // 1. Atualizar status da assinatura
      await supabase
        .from('subscriptions')
        .update({ status: 'active' })
        .eq('client_id', clientId);

      // 2. Atualizar status do cliente
      await supabase
        .from('clients')
        .update({
          subscription_status: 'active',
          payment_status: 'paid',
          last_payment_date: new Date().toISOString()
        })
        .eq('id', clientId);

      // 3. Ativar usuários do cliente
      await supabase
        .from('users_auth')
        .update({ account_status: 'active' })
        .eq('client_id', clientId);

      // 4. Enviar credenciais por email
      await this.sendCredentials(clientId);

      return true;
    } catch (error) {
      console.error('Erro ao ativar assinatura:', error);
      throw error;
    }
  }

  export const sendCredentials = async (clientId: string) => {
    try {
      // Gerar senha temporária
      const tempPassword = Math.random().toString(36).slice(-8);
      
      // Atualizar usuário com senha temporária
      const { error: updateError } = await supabase
        .from('users_auth')
        .update({ 
          temp_password: tempPassword,
          active: true,
          account_status: 'active'
        })
        .eq('client_id', clientId)
        .eq('role', 'master');
  
      if (updateError) throw updateError;
  
      // Aqui você pode implementar o envio de email
      // Por enquanto, apenas log
      console.log(`Credenciais para cliente ${clientId}: senha temporária ${tempPassword}`);
      
      return { success: true, tempPassword };
    } catch (error) {
      console.error('Erro ao enviar credenciais:', error);
      return { success: false, error };
    }
  };
}

export const subscriptionService = new SubscriptionService();