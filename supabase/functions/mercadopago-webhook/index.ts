import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

serve(async (req) => {
  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 })
  }

  try {
    const body = await req.json()
    
    // Verificar se é notificação de pagamento
    if (body.type === 'payment') {
      const paymentId = body.data.id
      
      // Buscar detalhes do pagamento no MP
      const mpResponse = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, {
        headers: {
          'Authorization': `Bearer TEST-2045149722903580-071312-84508cbb7ad0b5b0b5f7bf8b0d5e0c6f-191729302`
        }
      })
      
      const paymentData = await mpResponse.json()
      
      // Atualizar no Supabase
      const supabase = createClient(
        Deno.env.get('SUPABASE_URL') ?? '',
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
      )
      
      // Atualizar transação
      await supabase
        .from('payment_transactions')
        .update({
          mp_payment_id: paymentId,
          status: paymentData.status,
          payment_method: paymentData.payment_method_id,
          mp_response: paymentData,
          processed_at: new Date().toISOString()
        })
        .eq('external_reference', paymentData.external_reference)
      
      // Se aprovado, ativar cliente
      if (paymentData.status === 'approved') {
        await supabase
          .from('clients')
          .update({
            subscription_status: 'active',
            payment_status: 'paid'
          })
          .eq('id', paymentData.external_reference)
          
        await supabase
          .from('users_auth')
          .update({ account_status: 'active' })
          .eq('client_id', paymentData.external_reference)
      }
    }

    return new Response('OK', { status: 200 })
  } catch (error) {
    console.error('Erro no webhook:', error)
    return new Response('Error', { status: 500 })
  }
})