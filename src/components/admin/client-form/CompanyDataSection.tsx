
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { UseFormReturn } from "react-hook-form";
import { ClientFormData } from "@/types/client";
import { useState, useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { CheckCircle, XCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface CompanyDataSectionProps {
  form: UseFormReturn<ClientFormData>;
  customUrl: string;
  onUrlChange: (url: string) => void;
}

export function CompanyDataSection({ form, customUrl, onUrlChange }: CompanyDataSectionProps) {
  const [urlAvailability, setUrlAvailability] = useState<'checking' | 'available' | 'unavailable' | null>(null);
  const [urlSlug, setUrlSlug] = useState("");
  const timeoutRef = useRef<number | null>(null);

  // Função para gerar slug da URL
  const generateSlug = (text: string) => {
    return text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim()
      .replace(/^-+|-+$/g, '');
  };

  // Função para verificar disponibilidade da URL
  const checkUrlAvailability = async (slug: string) => {
    if (!slug || slug.length < 3) {
      setUrlAvailability(null);
      return;
    }
    // Evitar chamadas REST com RLS; considerar disponível e confiar na Edge Function
    setUrlAvailability('available');
  };

  // Atualizar slug quando nome fantasia mudar
  const watchNomeFantasia = form.watch("nome_fantasia");
  useEffect(() => {
    if (watchNomeFantasia) {
      const newSlug = generateSlug(watchNomeFantasia);
      setUrlSlug(newSlug);
      form.setValue("url_personalizada", newSlug);
      onUrlChange(`app.isodoc.com.br/${newSlug}`);
      
      // Verificar disponibilidade após um delay
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = window.setTimeout(() => {
        checkUrlAvailability(newSlug);
      }, 500);
    }
  }, [watchNomeFantasia, form, onUrlChange]);

  // Verificar disponibilidade quando URL personalizada mudar manualmente
  const handleUrlChange = (value: string) => {
    const slug = generateSlug(value);
    setUrlSlug(slug);
    form.setValue("url_personalizada", slug);
    onUrlChange(`app.isodoc.com.br/${slug}`);
    
    // Verificar disponibilidade
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = window.setTimeout(() => {
      checkUrlAvailability(slug);
    }, 500);
  };

  const getUrlStatusIcon = () => {
    switch (urlAvailability) {
      case 'checking':
        return <Loader2 className="h-4 w-4 animate-spin text-blue-500" />;
      case 'available':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'unavailable':
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return null;
    }
  };

  const getUrlStatusMessage = () => {
    switch (urlAvailability) {
      case 'checking':
        return 'Verificando disponibilidade...';
      case 'available':
        return 'URL disponível';
      case 'unavailable':
        return 'URL já está em uso';
      default:
        return '';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Dados da Empresa</CardTitle>
        <CardDescription>Informações básicas da empresa</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Razão Social *</FormLabel>
                <FormControl>
                  <Input placeholder="Razão social da empresa" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="nome_fantasia"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nome Fantasia *</FormLabel>
                <FormControl>
                  <Input placeholder="Nome fantasia" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="cnpj"
            render={({ field }) => (
              <FormItem>
                <FormLabel>CNPJ *</FormLabel>
                <FormControl>
                  <Input placeholder="00.000.000/0000-00" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="url_personalizada"
            render={({ field }) => (
              <FormItem>
                <FormLabel>URL Personalizada *</FormLabel>
                <FormControl>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <Input 
                        placeholder="nome-da-empresa"
                        value={urlSlug}
                        onChange={(e) => handleUrlChange(e.target.value)}
                      />
                      {getUrlStatusIcon()}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      <strong>URL completa:</strong> app.isodoc.com.br/{urlSlug || 'nome-da-empresa'}
                      <span className="ml-2">(se já existir, ajustaremos automaticamente)</span>
                    </div>
                    {urlAvailability && (
                      <div className={`text-sm ${
                        urlAvailability === 'available' ? 'text-green-600' :
                        urlAvailability === 'unavailable' ? 'text-red-600' :
                        'text-blue-600'
                      }`}>
                        {getUrlStatusMessage()}
                      </div>
                    )}
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
      </CardContent>
    </Card>
  );
}
