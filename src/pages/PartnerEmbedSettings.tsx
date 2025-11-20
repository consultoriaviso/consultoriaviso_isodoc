
import React, { useState, useEffect } from "react";
import { Layout } from "@/components/layout/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmbedScriptGenerator } from "@/components/partners/EmbedScriptGenerator";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/providers/AuthProvider";
import { Partner } from "@/types/auth";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

export const PartnerEmbedSettings = () => {
  const [loading, setLoading] = useState(true);
  const [partnerData, setPartnerData] = useState<Partner | null>(null);
  const { session } = useAuth();

  useEffect(() => {
    const fetchPartnerData = async () => {
      if (!session?.user_id) {
        setLoading(false);
        return;
      }

      try {
        console.log("Fetching partner data for user ID:", session.user_id);
        
        const { data: partner, error } = await supabase
          .from('partners')
          .select('*')
          .eq('id', session.user_id)
          .single();
          
        if (error) {
          console.error("Error fetching partner data:", error.message);
          throw error;
        }
        
        if (partner) {
          console.log("Partner data retrieved successfully:", partner);
          setPartnerData(partner as unknown as Partner);
        } else {
          console.log("No partner data found");
        }
      } catch (error: any) {
        console.error("Error in fetchPartnerData:", error);
        toast.error("Erro ao carregar dados do parceiro");
      } finally {
        setLoading(false);
      }
    };

    fetchPartnerData();
  }, [session]);

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-full">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  if (!partnerData) {
    return (
      <Layout>
        <div className="container py-8">
          <h1 className="text-2xl font-bold mb-6">Configurações de Integração</h1>
          <Card>
            <CardContent className="py-10">
              <div className="text-center">
                <p className="text-muted-foreground">
                  Não foi possível carregar os dados do parceiro. Verifique se sua conta está configurada corretamente.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container py-8">
        <h1 className="text-2xl font-bold mb-6">Configurações de Integração</h1>
        
        <div className="grid gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Integração com seu Site</CardTitle>
              <CardDescription>
                Crie um script personalizado para captar leads através do seu site
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-6">
                Use esta ferramenta para gerar um código HTML que pode ser incorporado em seu site.
                Quando um cliente se registrar através deste formulário, ele será automaticamente
                vinculado à sua conta de parceiro no ISODOC.
              </p>
              
              {partnerData && <EmbedScriptGenerator partner={partnerData} />}
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

export default PartnerEmbedSettings;
