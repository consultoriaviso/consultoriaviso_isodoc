
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.14.0"

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: corsHeaders,
    });
  }

  // Initialize Supabase client
  const supabaseUrl = Deno.env.get("SUPABASE_URL") as string;
  const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") as string;
  const supabase = createClient(supabaseUrl, supabaseKey);

  try {
    // Get request data
    const requestData = await req.json();
    const { name, email, phone, company, partner_id } = requestData;

    if (!name || !email || !partner_id) {
      return new Response(
        JSON.stringify({ success: false, message: "Missing required fields" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Check if partner exists
    const { data: partnerData, error: partnerError } = await supabase
      .from('partners')
      .select('*')
      .eq('id', partner_id)
      .single();

    if (partnerError || !partnerData) {
      console.error("Partner not found:", partnerError);
      return new Response(
        JSON.stringify({ success: false, message: "Partner not found" }),
        {
          status: 404,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Store lead in partner_leads table
    const { data, error } = await supabase
      .from('partner_leads')
      .insert([
        { 
          partner_id, 
          name, 
          email, 
          phone: phone || null, 
          company_name: company || null,
          status: 'new',
          source: 'embed_widget'
        }
      ]);

    if (error) {
      console.error("Error saving lead:", error);
      throw error;
    }

    // Send notification email (could be implemented here or via a webhook)
    // This is a placeholder for future implementation

    return new Response(
      JSON.stringify({ success: true, message: "Lead registered successfully" }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Error processing request:", error);
    
    return new Response(
      JSON.stringify({ success: false, message: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
