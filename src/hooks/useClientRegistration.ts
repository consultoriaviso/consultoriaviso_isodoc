
import { useState } from "react";
import { ClientFormData, ClientRegistrationResult } from "@/types/client";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import bcrypt from "bcryptjs";

interface SupabaseClientRegistrationResponse {
  success: boolean;
  client_id?: string;
  url_personalizada?: string;
  message?: string;
}

export function useClientRegistration() {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const registerClient = async (formData: ClientFormData): Promise<ClientRegistrationResult> => {
    setIsSubmitting(true);
    
    try {
      console.log("Registrando cliente:", formData);
      
      // Preparar contatos para o Supabase (convertendo para formato JSON compatível)
      const contactsForSupabase = formData.contacts.map(contact => ({
        nome: contact.nome,
        telefone: contact.telefone,
        email: contact.email,
        cargo: contact.cargo,
        is_master: contact.is_master
      }));
      
      const masterContact = formData.contacts.find(c => c.is_master) || formData.contacts[0]
      const { data, error } = await (supabase as any).functions.invoke('admin-client-bootstrap', {
        body: {
          name: formData.name,
          trade_name: formData.nome_fantasia,
          plan: formData.plano,
          email: masterContact?.email,
          cnpj: formData.cnpj,
          custom_url: formData.url_personalizada,
          master_name: masterContact?.nome,
          data_vencimento: formData.data_vencimento
        }
      })

      if (error) {
        console.warn("Falha no bootstrap, tentando fallback admin-create-client...", error);
        // Fallback: criar cliente e usuário master com função mais simples
        const tempPassword = generateTempPassword();
        const passwordHash = bcrypt.hashSync(tempPassword, 10);
        const fallback = await (supabase as any).functions.invoke('admin-create-client', {
          body: {
            email: masterContact?.email,
            company_name: formData.nome_fantasia || formData.name,
            cnpj: formData.cnpj,
            password_hash: passwordHash,
          }
        })
        if (fallback.error) {
          console.error("Erro no fallback admin-create-client:", fallback.error);
          toast.error("Erro ao registrar cliente: " + fallback.error.message);
          return { success: false, message: fallback.error.message };
        }
        const clientId = fallback?.data?.client_id;
        if (!clientId) {
          toast.error("Erro ao registrar cliente: resposta inválida");
          return { success: false, message: "Resposta inválida" };
        }
        // Atualizar campos adicionais via admin-client-update (service role)
        const up = await (supabase as any).functions.invoke('admin-client-update', {
          body: {
            client_id: clientId,
            update_payload: {
              plano: formData.plano,
              data_vencimento: formData.data_vencimento,
              url_personalizada: formData.url_personalizada,
              usuarios_liberados: formData.usuarios_liberados ?? null,
              subscription_status: 'pending_payment',
              payment_status: 'pending',
            },
            contacts: contactsForSupabase,
          }
        })
        if (up.error) {
          console.error("Erro ao atualizar dados do cliente:", up.error);
          toast.error("Erro ao atualizar dados do cliente: " + up.error.message);
          return { success: false, message: up.error.message };
        }

        // Tentar enviar credenciais ao master (se função existir no backend)
        try {
          await (supabase as any).functions.invoke('admin-resend-credentials', {
            body: { client_id: clientId }
          })
        } catch (e) {
          console.warn('Falha ao enviar credenciais (admin-resend-credentials):', e)
        }
        return { success: true, client_id: clientId, url_personalizada: formData.url_personalizada };
      }

      console.log("Cliente registrado com sucesso:", data);
      
      // Properly handle the response data with type checking
      const result = data as unknown as SupabaseClientRegistrationResponse;
      
      // Validate that the response has the expected structure
      if (!result || typeof result !== 'object' || !('success' in result)) {
        console.error("Resposta inválida do servidor:", data);
        return { success: false, message: "Resposta inválida do servidor" };
      }
      
      // Feedback
      if (masterContact && result.success) {
        toast.success(`Cliente registrado! Master: ${masterContact.email}`)
      }

      return {
        success: result.success,
        client_id: result.client_id,
        url_personalizada: result.url_personalizada,
        message: "Cliente registrado com sucesso!"
      };

    } catch (error: any) {
      console.error("Erro no registro:", error);
      toast.error("Erro inesperado: " + error.message);
      return { success: false, message: error.message };
    } finally {
      setIsSubmitting(false);
    }
  };

  const sendMasterUserEmail = async (masterContact: any, urlPersonalizada: string, nomeFantasia: string) => {
    // Gerar credenciais temporárias (em um sistema real, seria mais seguro)
    const tempPassword = generateTempPassword();
    
    const emailData = {
      to: masterContact.email,
      masterName: masterContact.nome,
      companyName: nomeFantasia,
      loginUrl: `https://isodoc.com.br/${urlPersonalizada}`,
      username: masterContact.email,
      tempPassword: tempPassword
    };

    console.log("Enviando email para usuário Master:", emailData);
    
    // TODO: Implementar Edge Function para envio de email
    // const { error } = await supabase.functions.invoke('send-master-user-email', {
    //   body: emailData
    // });
    
    // Por enquanto, apenas simular o envio
    return Promise.resolve();
  };

  const generateTempPassword = (): string => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let password = '';
    for (let i = 0; i < 12; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password;
  };

  return {
    registerClient,
    isSubmitting
  };
}
