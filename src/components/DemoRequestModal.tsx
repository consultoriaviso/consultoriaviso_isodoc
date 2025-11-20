import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { X } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

interface DemoRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DemoRequestModal = ({ isOpen, onClose }: DemoRequestModalProps) => {
  const [formData, setFormData] = useState({
    companyName: "",
    segment: "",
    employeeCount: "",
    observations: "",
    contactEmail: "",
    contactName: ""
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.companyName || !formData.segment || !formData.employeeCount || !formData.contactEmail || !formData.contactName) {
      toast.error("Por favor, preencha todos os campos obrigatórios");
      return;
    }

    setIsLoading(true);
    try {
      // Salvar no Supabase
      const { error } = await supabase
        .from('demo_requests')
        .insert([
          {
            company_name: formData.companyName,
            segment: formData.segment,
            employee_count: formData.employeeCount,
            observations: formData.observations,
            contact_email: formData.contactEmail,
            contact_name: formData.contactName,
            created_at: new Date().toISOString()
          }
        ]);

      if (error) throw error;

      // Enviar notificação por email
      await sendDemoNotification({
        companyName: formData.companyName,
        contactName: formData.contactName,
        contactEmail: formData.contactEmail,
        segment: formData.segment,
        employeeCount: formData.employeeCount,
        observations: formData.observations
      });

      toast.success("Solicitação de demonstração enviada com sucesso! Entraremos em contato em breve.");
      setFormData({
        companyName: "",
        segment: "",
        employeeCount: "",
        observations: "",
        contactEmail: "",
        contactName: ""
      });
      onClose();
    } catch (error) {
      console.error("Erro ao enviar solicitação:", error);
      toast.error("Erro ao enviar solicitação. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  };

  // Função para enviar notificações
  const sendDemoNotification = async (data: any) => {
    try {
      // Preparar mensagem para email
      const emailSubject = `Nova Solicitação de Demonstração - ${data.companyName}`;
      const emailBody = `
        Nova solicitação de demonstração recebida:
        
        Empresa: ${data.companyName}
        Contato: ${data.contactName}
        Email: ${data.contactEmail}
        Segmento: ${data.segment}
        Funcionários: ${data.employeeCount}
        Observações: ${data.observations || 'Nenhuma'}
        
        Data/Hora: ${new Date().toLocaleString('pt-BR')}
      `;
  
      // Preparar mensagem para WhatsApp
      const whatsappMessage = `🔔 *Nova Solicitação de Demonstração*\n\n` +
        `*Empresa:* ${data.companyName}\n` +
        `*Contato:* ${data.contactName}\n` +
        `*Email:* ${data.contactEmail}\n` +
        `*Segmento:* ${data.segment}\n` +
        `*Funcionários:* ${data.employeeCount}\n` +
        `*Observações:* ${data.observations || 'Nenhuma'}\n\n` +
        `*Data/Hora:* ${new Date().toLocaleString('pt-BR')}`;
  
      // Enviar por email (usando a função existente do Supabase)
      const { error: emailError } = await supabase.functions.invoke('send-demo-notification', {
        body: {
          to: 'contato@isodoc.com.br',
          subject: emailSubject,
          body: emailBody,
          type: 'demo_request'
        }
      });
  
      if (emailError) {
        console.error('Erro ao enviar email:', emailError);
      }
  
      // Enviar por WhatsApp (usando API do WhatsApp)
      const whatsappUrl = `https://api.whatsapp.com/send?phone=5511982617636&text=${encodeURIComponent(whatsappMessage)}`;
      
      // Para envio automático, você pode usar um serviço como WhatsApp Business API
      // Por enquanto, vamos registrar no console
      console.log('WhatsApp notification would be sent to:', whatsappUrl);
      
    } catch (error) {
      console.error('Erro ao enviar notificações:', error);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Solicitar Demonstração</DialogTitle>
          <DialogDescription>
            Preencha os dados abaixo e nossa equipe entrará em contato para agendar uma demonstração personalizada.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="contactName">Nome do Contato *</Label>
              <Input
                id="contactName"
                value={formData.contactName}
                onChange={(e) => setFormData({ ...formData, contactName: e.target.value })}
                placeholder="Seu nome completo"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contactEmail">Email *</Label>
              <Input
                id="contactEmail"
                type="email"
                value={formData.contactEmail}
                onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                placeholder="seu@email.com"
                required
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="companyName">Nome da Empresa *</Label>
            <Input
              id="companyName"
              value={formData.companyName}
              onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
              placeholder="Nome da sua empresa"
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="segment">Segmento *</Label>
            <Select value={formData.segment} onValueChange={(value) => setFormData({ ...formData, segment: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione o segmento" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="industria">Indústria</SelectItem>
                <SelectItem value="servicos">Serviços</SelectItem>
                <SelectItem value="comercio">Comércio</SelectItem>
                <SelectItem value="saude">Saúde</SelectItem>
                <SelectItem value="educacao">Educação</SelectItem>
                <SelectItem value="tecnologia">Tecnologia</SelectItem>
                <SelectItem value="construcao">Construção</SelectItem>
                <SelectItem value="agronegocio">Agronegócio</SelectItem>
                <SelectItem value="outros">Outros</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="employeeCount">Quantidade de Funcionários *</Label>
            <Select value={formData.employeeCount} onValueChange={(value) => setFormData({ ...formData, employeeCount: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione o porte da empresa" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1-10">1 a 10 funcionários</SelectItem>
                <SelectItem value="11-50">11 a 50 funcionários</SelectItem>
                <SelectItem value="51-100">51 a 100 funcionários</SelectItem>
                <SelectItem value="101-500">101 a 500 funcionários</SelectItem>
                <SelectItem value="501-1000">501 a 1.000 funcionários</SelectItem>
                <SelectItem value="1000+">Mais de 1.000 funcionários</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="observations">Observações</Label>
            <Textarea
              id="observations"
              value={formData.observations}
              onChange={(e) => setFormData({ ...formData, observations: e.target.value })}
              placeholder="Conte-nos mais sobre suas necessidades, desafios atuais ou objetivos com o sistema de gestão..."
              rows={3}
            />
          </div>
          
          <div className="flex gap-3 pt-4">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Cancelar
            </Button>
            <Button type="submit" disabled={isLoading} className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700">
              {isLoading ? "Enviando..." : "Solicitar Demonstração"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};