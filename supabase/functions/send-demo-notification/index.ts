import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface DemoNotificationPayload {
  to: string;
  subject: string;
  body: string;
  type: string;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { to, subject, body, type } = await req.json() as DemoNotificationPayload;

    if (!to || !subject || !body) {
      throw new Error("Missing required fields");
    }

    console.log(`Sending demo notification email to ${to}`);
    
    // Aqui você integraria com um serviço de email como Resend, SendGrid, etc.
    // Por exemplo, com Resend:
    /*
    const resend = new Resend(Deno.env.get("RESEND_API_KEY"));
    
    const { data, error } = await resend.emails.send({
      from: "sistema@isodoc.com.br",
      to: [to],
      subject: subject,
      text: body,
    });
    
    if (error) {
      throw error;
    }
    */

    return new Response(
      JSON.stringify({ success: true, message: "Demo notification sent successfully" }),
      {
        headers: { 
          "Content-Type": "application/json",
          ...corsHeaders 
        }
      }
    );
  } catch (error) {
    console.error("Error sending demo notification:", error);
    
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