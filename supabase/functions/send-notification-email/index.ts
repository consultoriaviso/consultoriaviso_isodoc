
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const supabaseUrl = Deno.env.get("SUPABASE_URL") as string;
const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") as string;

interface EmailPayload {
  to?: string;
  subject: string;
  body: string;
  userId: string;
  nonConformityId: string;
  nonConformityCode: string;
  isResponsible: boolean;
  notificationType?: string;
  tab?: string;
  ccUserIds?: string[];
  cc?: string[];
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    const { 
      to, 
      subject, 
      body, 
      userId, 
      nonConformityId, 
      nonConformityCode, 
      isResponsible,
      notificationType = 'non_conformity',
      tab,
      ccUserIds = [],
      cc = []
    } = await req.json() as EmailPayload;

    if (!subject || !body || !userId || !nonConformityId) {
      throw new Error("Missing required fields");
    }

    console.log(`Sending email to ${to} with subject ${subject}`);
    
    // Resolve recipient email if not provided
    let recipient = to;
    if (!recipient) {
      const { data: u } = await supabase
        .from('users_auth')
        .select('email')
        .eq('id', userId)
        .maybeSingle();
      recipient = u?.email ?? undefined;
    }

    // Resolve CC emails from user IDs
    const ccEmails: string[] = [...cc];
    if (ccUserIds && ccUserIds.length > 0) {
      const { data: users } = await supabase
        .from('users_auth')
        .select('email')
        .in('id', ccUserIds);
      (users || []).forEach((u: any) => { if (u?.email) ccEmails.push(u.email) });
    }

    // Check if a notification already exists to avoid duplicates
    const { data: existingNotifications, error: checkError } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .eq('reference_id', nonConformityId)
      .eq('is_read', false)
      .eq('type', notificationType);
      
    if (checkError) {
      console.error("Error checking existing notifications:", checkError);
    } else if (existingNotifications && existingNotifications.length > 0) {
      console.log("Notification already exists, skipping creation");
      return new Response(
        JSON.stringify({ success: true, message: "Notification already exists, skipping creation" }),
        {
          headers: { 
            "Content-Type": "application/json",
            ...corsHeaders 
          }
        }
      );
    }

    // Create a notification entry in the database
    let title, message, link;
    
    if (isResponsible) {
      // Determine specific notification based on the role
      switch(notificationType) {
        case 'immediate_action_assignment':
          title = 'Ação Imediata Pendente';
          message = `Você foi designado como responsável pela ação imediata da não conformidade ${nonConformityCode}`;
          break;
        case 'cause_analysis_assignment':
          title = 'Análise de Causa Pendente';
          message = `Você foi designado como responsável pela análise de causa da não conformidade ${nonConformityCode}`;
          break;
        case 'corrective_action_assignment':
          title = 'Ação Corretiva Pendente';
          message = `Você foi designado como responsável pela ação corretiva da não conformidade ${nonConformityCode}`;
          break;
        case 'effectiveness_evaluation_assignment':
          title = 'Avaliação de Eficácia Pendente';
          message = `Você foi designado como responsável pela avaliação de eficácia da não conformidade ${nonConformityCode}`;
          break;
        default:
          title = 'Análise de Não Conformidade Pendente';
          message = `Você foi designado como responsável pela análise da não conformidade ${nonConformityCode}`;
      }
    } else {
      title = 'Nova Não Conformidade Registrada';
      message = `A não conformidade ${nonConformityCode} foi registrada e você foi adicionado como seguidor`;
    }

    // Create the link with the appropriate tab if provided
    link = `/non-conformities?id=${nonConformityId}`;
    if (tab) {
      link += `&tab=${tab}`;
    }

    const { error } = await supabase
      .from('notifications')
      .insert({
        user_id: userId,
        title,
        message,
        link,
        is_read: false,
        type: notificationType || 'non_conformity',
        reference_id: nonConformityId
      });
      
    if (error) throw error;

    // Attempt to send email via Resend if configured and recipient is known
    const resendKey = Deno.env.get('RESEND_API_KEY');
    const appBase = Deno.env.get('APP_BASE_URL') || '';
    if (resendKey && recipient) {
      const html = `<div style="font-family:Arial,sans-serif;font-size:14px;color:#111">
        <h2>${title}</h2>
        <p>${message}</p>
        <p><a href="${appBase}${link}" target="_blank" style="display:inline-block;background:#2563eb;color:#fff;padding:10px 16px;border-radius:6px;text-decoration:none">Abrir no ISODOC</a></p>
      </div>`;
      await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${resendKey}` },
        body: JSON.stringify({
          from: 'notificacoes@app.isodoc.com.br',
          to: recipient,
          subject,
          html,
          cc: ccEmails.length > 0 ? ccEmails : undefined,
        }),
      }).catch((e) => {
        console.warn('Resend mail send failed:', e);
      });
    }

    return new Response(
      JSON.stringify({ success: true, message: "Notification created and email sent if configured" }),
      {
        headers: { 
          "Content-Type": "application/json",
          ...corsHeaders 
        }
      }
    );
  } catch (error) {
    console.error("Error processing notification:", error);
    
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message 
      }),
      {
        status: 400,
        headers: { 
          "Content-Type": "application/json",
          ...corsHeaders 
        }
      }
    );
  }
};

serve(handler);
