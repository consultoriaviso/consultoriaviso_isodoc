
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

/**
 * Utility to clean up example data from the database
 */
export const cleanupExampleData = async (): Promise<boolean> => {
  try {
    console.log("Starting data cleanup...");
    
    // 1. Clear partner commissions
    const { error: commissionsError } = await supabase
      .from('partner_commissions')
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000'); // Delete all except dummy record if needed
    
    if (commissionsError) {
      console.error("Error clearing partner commissions:", commissionsError);
      throw new Error(`Error clearing partner commissions: ${commissionsError.message}`);
    }
    
    // 2. Clear partner leads
    const { error: leadsError } = await supabase
      .from('partner_leads')
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000');
      
    if (leadsError) {
      console.error("Error clearing partner leads:", leadsError);
      throw new Error(`Error clearing partner leads: ${leadsError.message}`);
    }
    
    // 3. Clear support tickets
    const { error: ticketsError } = await supabase
      .from('support_tickets')
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000');
      
    if (ticketsError) {
      console.error("Error clearing support tickets:", ticketsError);
      throw new Error(`Error clearing support tickets: ${ticketsError.message}`);
    }
    
    // 4. Clear non-conformities and related data
    const { error: ncError } = await supabase
      .from('non_conformities')
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000');
      
    if (ncError) {
      console.error("Error clearing non-conformities:", ncError);
      throw new Error(`Error clearing non-conformities: ${ncError.message}`);
    }
    
    // Add more cleanup operations as needed for your specific data
    
    console.log("Data cleanup completed successfully");
    return true;
  } catch (error: any) {
    console.error("Error during data cleanup:", error);
    toast.error(`Erro na limpeza de dados: ${error.message}`);
    return false;
  }
};
