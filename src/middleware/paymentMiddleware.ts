import { supabase } from '@/integrations/supabase/client';

export async function checkPaymentStatus(userId: string): Promise<boolean> {
  try {
    // Buscar usuário e cliente associado
    const { data: user, error: userError } = await supabase
      .from('users_auth')
      .select(`
        *,
        clients!inner(
          id,
          subscription_status,
          payment_status,
          next_billing_date
        )
      `)
      .eq('id', userId)
      .single();

    if (userError || !user) return false;

    const client = user.clients;
    
    // Verificar status da assinatura
    if (client.subscription_status !== 'active') {
      return false;
    }

    // Verificar se pagamento está em dia
    if (client.payment_status === 'overdue') {
      return false;
    }

    // Verificar se não passou da data de vencimento
    if (client.next_billing_date && new Date(client.next_billing_date) < new Date()) {
      // Marcar como vencido
      await supabase
        .from('clients')
        .update({ payment_status: 'overdue' })
        .eq('id', client.id);
      
      return false;
    }

    return true;
  } catch (error) {
    console.error('Erro ao verificar status de pagamento:', error);
    return false;
  }
}