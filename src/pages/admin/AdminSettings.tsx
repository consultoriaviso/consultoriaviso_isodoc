
import { useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { AdminSidebar } from "@/components/layout/AdminSidebar";
import { SidebarProvider } from "@/providers/SidebarProvider";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

export const AdminSettings = () => {
  const [companyDetails, setCompanyDetails] = useState({
    name: "ISODOC Soluções Ltda",
    cnpj: "12.345.678/0001-90",
    address: "Rua Exemplo, 123 - São Paulo/SP",
    phone: "(11) 95555-5555",
    email: "contato@isodoc.com.br",
    logo: ""
  });

  const [mercadoPagoSettings, setMercadoPagoSettings] = useState({
    publicKey: "",
    accessToken: "",
    clientId: "",
    clientSecret: "",
    isLiveModeEnabled: false
  });

  const [emailSettings, setEmailSettings] = useState({
    smtpServer: "smtp.gmail.com",
    port: "587",
    username: "contato@isodoc.com.br",
    password: "",
    senderName: "ISODOC",
    senderEmail: "contato@isodoc.com.br"
  });

  const [restoreClientId, setRestoreClientId] = useState("");
  const [restoreBackups, setRestoreBackups] = useState<Array<{ name: string; key: string }>>([]);
  const [restoreSelectedKey, setRestoreSelectedKey] = useState("");
  const [restoreConfirmText, setRestoreConfirmText] = useState("");

  const loadRestoreBackups = async () => {
    try {
      if (!restoreClientId) return;
      const resp = await (supabase as any).functions.invoke('client-backup-list', { body: { client_id: restoreClientId } })
      const items = resp?.data?.backups || []
      setRestoreBackups(items)
      setRestoreSelectedKey(items[0]?.key || "")
    } catch (e) {}
  }

  const handleSaveCompanyDetails = () => {
    toast.success("Informações da empresa salvas com sucesso!");
  };

  const handleSaveMercadoPagoSettings = () => {
    toast.success("Configurações do Mercado Pago salvas com sucesso!");
  };

  const handleSaveEmailSettings = () => {
    toast.success("Configurações de email salvas com sucesso!");
  };

  return (
    <div className="h-screen flex flex-col">
      <Navbar />
      <SidebarProvider>
        <div className="flex flex-1 overflow-hidden">
          <AdminSidebar />
          <main className="flex-1 overflow-y-auto bg-secondary p-6">
            <div className="flex items-center justify-between mb-4">
              <button onClick={() => window.location.assign('/dashboard')} className="text-muted-foreground hover:text-foreground flex items-center">
                <span className="mr-2">◀</span> Voltar ao Painel de Controle
              </button>
              <div></div>
            </div>
            <h1 className="text-2xl font-bold mb-6">Configurações</h1>
            
            <Tabs defaultValue="company">
              <TabsList className="w-full mb-6">
                <TabsTrigger value="company" className="flex-1">Empresa</TabsTrigger>
                <TabsTrigger value="payment" className="flex-1">Pagamentos</TabsTrigger>
                <TabsTrigger value="email" className="flex-1">Email</TabsTrigger>
                <TabsTrigger value="appearance" className="flex-1">Aparência</TabsTrigger>
              </TabsList>
              
              <TabsContent value="company">
              <Card>
                <CardHeader>
                  <CardTitle>Informações da Empresa</CardTitle>
                    <CardDescription>
                      Configure as informações da sua empresa para faturas e comunicações.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="company-name">Nome da Empresa</Label>
                      <Input 
                        id="company-name"
                        value={companyDetails.name}
                        onChange={e => setCompanyDetails({...companyDetails, name: e.target.value})}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="company-cnpj">CNPJ</Label>
                      <Input 
                        id="company-cnpj"
                        value={companyDetails.cnpj}
                        onChange={e => setCompanyDetails({...companyDetails, cnpj: e.target.value})}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="company-address">Endereço</Label>
                      <Textarea 
                        id="company-address"
                        value={companyDetails.address}
                        onChange={e => setCompanyDetails({...companyDetails, address: e.target.value})}
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="company-phone">Telefone</Label>
                        <Input 
                          id="company-phone"
                          value={companyDetails.phone}
                          onChange={e => setCompanyDetails({...companyDetails, phone: e.target.value})}
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="company-email">Email</Label>
                        <Input 
                          id="company-email"
                          value={companyDetails.email}
                          onChange={e => setCompanyDetails({...companyDetails, email: e.target.value})}
                        />
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="company-logo">Logo da Empresa</Label>
                      <Input 
                        id="company-logo"
                        type="file"
                        accept="image/*"
                      />
                      <p className="text-xs text-muted-foreground">
                        Tamanho recomendado: 240x80px. Formatos: JPG, PNG.
                      </p>
                    </div>
                    
                    <Button onClick={handleSaveCompanyDetails}>Salvar Informações</Button>
                </CardContent>
              </Card>

              <Card className="mt-6">
                <CardHeader>
                  <CardTitle>Backup e Restauração (Admin SaaS)</CardTitle>
                  <CardDescription>Restaure os dados de um cliente a partir de um backup. Operação crítica com dupla confirmação.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label>Client ID</Label>
                      <Input value={restoreClientId} onChange={e=> setRestoreClientId(e.target.value)} placeholder="uuid do cliente" />
                      <Button variant="secondary" onClick={loadRestoreBackups}>Listar backups</Button>
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <Label>Backup disponível</Label>
                      <select className="border rounded h-10 px-2 w-full" value={restoreSelectedKey} onChange={e=> setRestoreSelectedKey(e.target.value)}>
                        {restoreBackups.map(b => (
                          <option key={b.key} value={b.key}>{b.name}</option>
                        ))}
                      </select>
                      {restoreBackups.length === 0 && (<p className="text-sm text-muted-foreground">Nenhum backup listado</p>)}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Confirmação</Label>
                    <p className="text-sm text-muted-foreground">Digite <strong>RESTAURAR</strong> e o Client ID para confirmar.</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <Input placeholder="RESTAURAR" value={restoreConfirmText} onChange={e=> setRestoreConfirmText(e.target.value)} />
                      <Input placeholder="uuid do cliente" value={restoreClientId} onChange={e=> setRestoreClientId(e.target.value)} />
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <Button onClick={async ()=>{
                      try {
                        if (restoreConfirmText !== 'RESTAURAR') { toast.error('Digite RESTAURAR para confirmar'); return }
                        if (!restoreClientId || !restoreSelectedKey) { toast.error('Selecione client e backup'); return }
                        const resp = await (supabase as any).functions.invoke('client-backup-restore', { body: { client_id: restoreClientId, key: restoreSelectedKey } })
                        if (resp?.data?.ok) {
                          toast.success('Restauração concluída')
                        } else {
                          toast.error(resp?.data?.error || 'Falha na restauração')
                        }
                      } catch (e: any) {
                        toast.error(e?.message || 'Erro ao restaurar')
                      }
                    }}>Restaurar</Button>
                  </div>
                </CardContent>
              </Card>
              </TabsContent>
              
              <TabsContent value="payment">
                <Card>
                  <CardHeader>
                    <CardTitle>Integração com Mercado Pago</CardTitle>
                    <CardDescription>
                      Configure suas credenciais do Mercado Pago para processar pagamentos.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="mp-public-key">Chave Pública</Label>
                      <Input 
                        id="mp-public-key"
                        value={mercadoPagoSettings.publicKey}
                        onChange={e => setMercadoPagoSettings({...mercadoPagoSettings, publicKey: e.target.value})}
                        type="password"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="mp-access-token">Access Token</Label>
                      <Input 
                        id="mp-access-token"
                        value={mercadoPagoSettings.accessToken}
                        onChange={e => setMercadoPagoSettings({...mercadoPagoSettings, accessToken: e.target.value})}
                        type="password"
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="mp-client-id">Client ID</Label>
                        <Input 
                          id="mp-client-id"
                          value={mercadoPagoSettings.clientId}
                          onChange={e => setMercadoPagoSettings({...mercadoPagoSettings, clientId: e.target.value})}
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="mp-client-secret">Client Secret</Label>
                        <Input 
                          id="mp-client-secret"
                          value={mercadoPagoSettings.clientSecret}
                          onChange={e => setMercadoPagoSettings({...mercadoPagoSettings, clientSecret: e.target.value})}
                          type="password"
                        />
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="mp-live-mode"
                        checked={mercadoPagoSettings.isLiveModeEnabled}
                        onChange={e => setMercadoPagoSettings({...mercadoPagoSettings, isLiveModeEnabled: e.target.checked})}
                        className="w-4 h-4 rounded border-gray-300 accent-primary"
                      />
                      <Label htmlFor="mp-live-mode" className="text-sm font-normal">
                        Modo Produção (desmarque para usar modo sandbox)
                      </Label>
                    </div>
                    
                    <Button onClick={handleSaveMercadoPagoSettings}>Salvar Configurações</Button>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="email">
                <Card>
                  <CardHeader>
                    <CardTitle>Configurações de Email</CardTitle>
                    <CardDescription>
                      Configure o servidor SMTP para envio de emails da plataforma.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="smtp-server">Servidor SMTP</Label>
                        <Input 
                          id="smtp-server"
                          value={emailSettings.smtpServer}
                          onChange={e => setEmailSettings({...emailSettings, smtpServer: e.target.value})}
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="smtp-port">Porta</Label>
                        <Input 
                          id="smtp-port"
                          value={emailSettings.port}
                          onChange={e => setEmailSettings({...emailSettings, port: e.target.value})}
                        />
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="smtp-username">Usuário</Label>
                        <Input 
                          id="smtp-username"
                          value={emailSettings.username}
                          onChange={e => setEmailSettings({...emailSettings, username: e.target.value})}
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="smtp-password">Senha</Label>
                        <Input 
                          id="smtp-password"
                          type="password"
                          value={emailSettings.password}
                          onChange={e => setEmailSettings({...emailSettings, password: e.target.value})}
                        />
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="sender-name">Nome do Remetente</Label>
                        <Input 
                          id="sender-name"
                          value={emailSettings.senderName}
                          onChange={e => setEmailSettings({...emailSettings, senderName: e.target.value})}
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="sender-email">Email do Remetente</Label>
                        <Input 
                          id="sender-email"
                          value={emailSettings.senderEmail}
                          onChange={e => setEmailSettings({...emailSettings, senderEmail: e.target.value})}
                        />
                      </div>
                    </div>
                    
                    <Button onClick={handleSaveEmailSettings}>Salvar Configurações</Button>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="appearance">
                <Card>
                  <CardHeader>
                    <CardTitle>Aparência do Sistema</CardTitle>
                    <CardDescription>
                      Configure a aparência e personalização para seus clientes.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label>Cores Primárias</Label>
                      <div className="grid grid-cols-4 gap-4">
                        <div>
                          <Label htmlFor="primary-color" className="text-xs">Cor Primária</Label>
                          <Input 
                            id="primary-color"
                            type="color"
                            defaultValue="#0f172a"
                            className="h-10"
                          />
                        </div>
                        <div>
                          <Label htmlFor="secondary-color" className="text-xs">Cor Secundária</Label>
                          <Input 
                            id="secondary-color"
                            type="color"
                            defaultValue="#f8fafc"
                            className="h-10"
                          />
                        </div>
                        <div>
                          <Label htmlFor="accent-color" className="text-xs">Cor de Destaque</Label>
                          <Input 
                            id="accent-color"
                            type="color"
                            defaultValue="#22c55e"
                            className="h-10"
                          />
                        </div>
                        <div>
                          <Label htmlFor="text-color" className="text-xs">Cor do Texto</Label>
                          <Input 
                            id="text-color"
                            type="color"
                            defaultValue="#020817"
                            className="h-10"
                          />
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="custom-css">CSS Personalizado</Label>
                      <Textarea 
                        id="custom-css"
                        rows={8}
                        placeholder=".custom-class { color: #333; }"
                        className="font-mono text-sm"
                      />
                      <p className="text-xs text-muted-foreground">
                        Adicione CSS personalizado para customizar ainda mais a aparência.
                      </p>
                    </div>
                    
                    <Button>Salvar Configurações</Button>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </main>
        </div>
      </SidebarProvider>
    </div>
  );
};

export default AdminSettings;
