
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const useOriginSetup = () => {
  const [isSettingUp, setIsSettingUp] = useState(false);
  const [isComplete, setIsComplete] = useState(false);

  const setupDefaultOrigin = async () => {
    try {
      setIsSettingUp(true);
      
      // Check if there are any origins
      const { data: origins, error: fetchError } = await supabase
        .from("non_conformity_origins")
        .select("id")
        .limit(1);
        
      if (fetchError) {
        throw fetchError;
      }
      
      // If no origins exist, create a default one
      if (!origins || origins.length === 0) {
        const { data, error } = await supabase
          .from("non_conformity_origins")
          .insert({
            name: "Auditoria Interna",
            description: "Não conformidade identificada em auditoria interna",
            active: true
          })
          .select()
          .single();
          
        if (error) {
          throw error;
        }
        
        toast.success("Origem padrão 'Auditoria Interna' criada com sucesso");
      }
      
      setIsComplete(true);
    } catch (error) {
      console.error("Error setting up default origin:", error);
      toast.error("Erro ao configurar origem padrão");
    } finally {
      setIsSettingUp(false);
    }
  };
  
  return {
    isSettingUp,
    isComplete,
    setupDefaultOrigin
  };
};
