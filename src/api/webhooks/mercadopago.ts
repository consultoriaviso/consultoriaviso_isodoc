// Este seria um endpoint da API (pode ser implementado como Edge Function no Supabase)
export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // Verificar se é notificação de pagamento
    if (body.type === 'payment') {
      const paymentId = body.data.id;
      
      // Buscar detalhes do pagamento no MP
      const paymentData = await mercadoPagoService.getPayment(paymentId);
      
      // Atualizar transação no banco
      const { data: transaction, error } = await supabase
        .from('payment_transactions')
        .update({
          mp_payment_id: paymentId,
          status: paymentData.status,
          payment_method: paymentData.payment_method_id,
          payment_type: paymentData.payment_type_id,
          mp_response: paymentData,
          webhook_data: body,
          processed_at: new Date().toISOString()
        })
        .eq('external_reference', paymentData.external_reference)
        .select()
        .single();

      if (error) throw error;

      // Se pagamento aprovado, ativar assinatura
      if (paymentData.status === 'approved') {
        await subscriptionService.activateSubscription(
          paymentData.external_reference,
          paymentId
        );
      }
    }

    return new Response('OK', { status: 200 });
  } catch (error) {
    console.error('Erro no webhook:', error);
    return new Response('Error', { status: 500 });
  }
}