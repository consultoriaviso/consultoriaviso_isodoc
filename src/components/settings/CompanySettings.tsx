
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/providers/AuthProvider";
import { useToast } from "@/hooks/use-toast";
import { toast } from "sonner";
import { CompanyData } from "@/types/supabase-custom";
import { Card, CardContent } from "@/components/ui/card";
import { LogoUpload } from "./company/LogoUpload";
import { CompanyForm, CompanyFormValues } from "./company/CompanyForm";
import { resizeImage, checkBucketExists } from "./company/formatUtils";

export function CompanySettings() {
  const { session } = useAuth();
  const clientId = (session as any)?.client_id;
  const { toast: hookToast } = useToast();
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [showMediaSelector, setShowMediaSelector] = useState(false);
  const [formDefaultValues, setFormDefaultValues] = useState<CompanyFormValues>({
    cnpj: "",
    razaoSocial: "",
    nomeFantasia: "",
    inscricaoEstadual: "",
    logradouro: "",
    numero: "",
    complemento: "",
    bairro: "",
    cidade: "",
    cep: "",
    estado: "",
    responsavel: "",
    email: "",
    dominio: "",
    telefone: "",
    celular: "",
  });

  // Carregar dados da empresa
  useEffect(() => {
    async function fetchCompanyData() {
      setIsLoading(true);
      try {
        const { data, error } = await supabase
          .from('company')
          .select('*')
          .eq('client_id', clientId)
          .single();

        if (error) {
          if (error.code === '42P01') {
            console.log("A tabela 'company' não existe. Aguardando inicialização.");
            return;
          }
          
          if (error.code !== 'PGRST116') {
            console.error("Erro ao buscar dados da empresa:", error);
            return;
          }
          console.log("Nenhum dado de empresa encontrado. Utilizando formulário vazio.");
          return;
        }

        if (data) {
          const companyData = data as unknown as CompanyData;
          console.log("Dados da empresa carregados com sucesso.");
          setFormDefaultValues({
            cnpj: companyData.cnpj || "",
            razaoSocial: companyData.razao_social || "",
            nomeFantasia: companyData.nome_fantasia || "",
            inscricaoEstadual: companyData.inscricao_estadual || "",
            logradouro: companyData.logradouro || "",
            numero: companyData.numero || "",
            complemento: companyData.complemento || "",
            bairro: companyData.bairro || "",
            cidade: companyData.cidade || "",
            cep: companyData.cep || "",
            estado: companyData.estado || "",
            responsavel: companyData.responsavel || "",
            email: companyData.email || "",
            dominio: companyData.dominio || "",
            telefone: companyData.telefone || "",
            celular: companyData.celular || "",
          });

          if (companyData.logo_url) {
            setLogoUrl(companyData.logo_url);
            console.log("Logo URL carregado:", companyData.logo_url);
          }
        }
      } catch (error) {
        console.error("Erro ao carregar dados da empresa:", error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchCompanyData();
  }, []);

  const onSubmit = async (values: CompanyFormValues) => {
    setIsSubmitting(true);
    console.log("Iniciando salvamento de dados...");

    try {
      let logoPath = logoUrl;
      console.log("Logo atual:", logoPath);

      if (logoFile) {
        try {
          console.log("Processando novo arquivo de logo...");
          // Redimensionar a imagem
          const resizedImage = await resizeImage(logoFile);
          
          // Verificar se o bucket 'midia' existe
          const bucketExists = await checkBucketExists("midia");
          console.log("Bucket 'midia' existe:", bucketExists);
          
          if (!bucketExists) {
            throw new Error("O bucket de mídia não existe. Por favor, contate o administrador do sistema.");
          }
          
          // Upload para o bucket 'midia'
          const fileName = `company-logo-${Date.now()}.${logoFile.name.split('.').pop()}`;
          console.log("Nome do arquivo para upload:", fileName);
          
          // Obter o usuário atual para associar ao arquivo
          const { data: sessionData } = await supabase.auth.getSession();
          console.log("Sessão atual:", sessionData ? "Disponível" : "Não disponível");
          
          const { data: uploadData, error: uploadError } = await supabase.storage
            .from("midia")
            .upload(fileName, resizedImage, {
              cacheControl: "3600",
              upsert: true
            });

          if (uploadError) {
            console.error("Erro ao fazer upload do logo:", uploadError);
            toast.error("Não foi possível fazer o upload do logo: " + uploadError.message);
            throw new Error("Erro no upload: " + uploadError.message);
          }

          if (uploadData) {
            console.log("Upload realizado com sucesso:", uploadData);
            const { data: urlData } = supabase.storage
              .from("midia")
              .getPublicUrl(fileName);
            
            logoPath = urlData.publicUrl;
            console.log("Nova URL do logo:", logoPath);
          }
        } catch (error: any) {
          console.error("Erro ao redimensionar ou fazer upload do logo:", error);
          toast.error("Erro ao processar a imagem do logo: " + error.message);
          
          // Continuar o salvamento mesmo sem o logo
          console.log("Continuando o salvamento sem atualizar o logo...");
        }
      }

      console.log("Salvando dados da empresa com logo URL:", logoPath);
      
      const { error } = await supabase
        .from('company')
        .upsert({
          cnpj: values.cnpj,
          razao_social: values.razaoSocial,
          nome_fantasia: values.nomeFantasia,
          inscricao_estadual: values.inscricaoEstadual || null,
          logradouro: values.logradouro,
          numero: values.numero,
          complemento: values.complemento || null,
          bairro: values.bairro,
          cidade: values.cidade,
          cep: values.cep,
          estado: values.estado,
          responsavel: values.responsavel,
          email: values.email,
          dominio: values.dominio,
          telefone: values.telefone,
          celular: values.celular,
          logo_url: logoPath,
          client_id: clientId,
        }, { onConflict: 'client_id' });

      if (error) {
        console.error("Erro ao salvar dados da empresa:", error);
        throw new Error(`Erro ao salvar: ${error.message}`);
      }

      console.log("Dados da empresa salvos com sucesso!");
      
      toast.success("Configurações da empresa salvas com sucesso.");

      // Atualiza a página após salvar com sucesso
      setTimeout(() => {
        window.location.reload();
      }, 1500);

    } catch (error: any) {
      console.error("Erro:", error);
      hookToast({
        description: error.message || "Ocorreu um erro ao salvar os dados da empresa.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <Card className="mt-4">
        <CardContent className="pt-6 flex justify-center items-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p>Carregando dados da empresa...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="mt-4">
      <CardContent className="pt-6">
        <LogoUpload
          logoUrl={logoUrl}
          setLogoUrl={setLogoUrl}
          setLogoFile={setLogoFile}
          showMediaSelector={showMediaSelector}
          setShowMediaSelector={setShowMediaSelector}
        />
        
        <CompanyForm
          defaultValues={formDefaultValues}
          onSubmit={onSubmit}
          isSubmitting={isSubmitting}
        />
      </CardContent>
    </Card>
  );
}
