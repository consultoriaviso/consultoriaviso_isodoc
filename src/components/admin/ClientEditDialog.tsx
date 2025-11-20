
import * as React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface ClientContact {
  nome: string;
  telefone: string;
  email: string;
  cargo: string;
  is_master: boolean;
}

// Edita seções da empresa
function EditCompanySection({ name, setName, nome_fantasia, setNomeFantasia, cnpj, setCnpj }: any) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-2">
      <div>
        <label className="block text-sm font-medium">Razão Social</label>
        <Input value={name} onChange={e => setName(e.target.value)} />
      </div>
      <div>
        <label className="block text-sm font-medium">Nome Fantasia</label>
        <Input value={nome_fantasia} onChange={e => setNomeFantasia(e.target.value)} />
      </div>
      <div>
        <label className="block text-sm font-medium">CNPJ</label>
        <Input value={cnpj} onChange={e => setCnpj(e.target.value)} />
      </div>
    </div>
  );
}

function EditAddressSection({ fields, setFields }: any) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
      {[
        { label: "Logradouro", key: "endereco_logradouro" },
        { label: "Número", key: "endereco_numero" },
        { label: "Complemento", key: "endereco_complemento" },
        { label: "Bairro", key: "endereco_bairro" },
        { label: "Cidade", key: "endereco_cidade" },
        { label: "Estado", key: "endereco_estado" },
        { label: "CEP", key: "endereco_cep" }
      ].map(f => (
        <div key={f.key}>
          <label className="block text-sm font-medium">{f.label}</label>
          <Input
            value={fields[f.key] || ""}
            onChange={e => setFields({ ...fields, [f.key]: e.target.value })}
          />
        </div>
      ))}
    </div>
  );
}

function EditContactsSection({ contacts, setContacts }: {contacts: ClientContact[], setContacts: (c: ClientContact[])=>void}) {
  function handleChange(index: number, key: keyof ClientContact, value: string | boolean) {
    const newContacts = [...contacts];
    // @ts-ignore
    newContacts[index][key] = value;
    setContacts(newContacts);
  }

  function addContact() {
    setContacts([...contacts, { nome: "", telefone: "", email: "", cargo: "", is_master: contacts.length === 0 }]);
  }
  
  function removeContact(index: number) {
    const newContacts = contacts.filter((_, i) => i !== index);
    // Se removeu o master e ainda há contatos, tornar o primeiro como master
    if (newContacts.length > 0 && !newContacts.some(c => c.is_master)) {
      newContacts[0].is_master = true;
    }
    setContacts(newContacts);
  }
  
  return (
    <div>
      {contacts.map((contact, idx) => (
        <div key={idx} className="border p-2 mb-2 rounded">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-2 items-end">
            <div>
              <label className="block text-xs font-medium">Nome *</label>
              <Input 
                value={contact.nome} 
                onChange={e => handleChange(idx, "nome", e.target.value)}
                className={!contact.nome ? "border-red-500" : ""}
                placeholder="Nome obrigatório"
              />
            </div>
            <div>
              <label className="block text-xs font-medium">E-mail *</label>
              <Input 
                value={contact.email} 
                onChange={e => handleChange(idx, "email", e.target.value)}
                className={!contact.email ? "border-red-500" : ""}
                placeholder="Email obrigatório"
                type="email"
              />
            </div>
            <div>
              <label className="block text-xs font-medium">Telefone</label>
              <Input value={contact.telefone} onChange={e => handleChange(idx, "telefone", e.target.value)} />
            </div>
            <div>
              <label className="block text-xs font-medium">Cargo</label>
              <Input value={contact.cargo} onChange={e => handleChange(idx, "cargo", e.target.value)} />
            </div>
            <div>
              <label className="block text-xs font-medium">Master</label>
              <input
                type="checkbox"
                checked={contact.is_master}
                onChange={e => {
                  if (e.target.checked) {
                    // Desmarcar outros masters
                    const newContacts = contacts.map((c, i) => ({
                      ...c,
                      is_master: i === idx
                    }));
                    setContacts(newContacts);
                  }
                }}
                className="mx-2"
                style={{ transform: 'scale(1.2)' }}
              />
            </div>
            <Button 
              variant="ghost" 
              size="sm" 
              className="self-center" 
              onClick={() => removeContact(idx)} 
              disabled={contacts.length <= 1}
            >
              Remover
            </Button>
          </div>
        </div>
      ))}
      <Button variant="outline" onClick={addContact}>Adicionar Contato</Button>
    </div>
  );
}

interface ClientEditDialogProps {
  open: boolean;
  client: any | null;
  onClose: () => void;
  onSave: (data: any) => void;
}

export function ClientEditDialog({ open, client, onClose, onSave }: ClientEditDialogProps) {
  const [name, setName] = useState(client?.name || "");
  const [nome_fantasia, setNomeFantasia] = useState(client?.nome_fantasia || "");
  const [cnpj, setCnpj] = useState(client?.cnpj || "");
  const [plan, setPlan] = useState(client?.plan || "");
  const [subscriptionStatus, setSubscriptionStatus] = useState(client?.subscription_status || "active");
  const [paymentStatus, setPaymentStatus] = useState(client?.payment_status || "paid");
  const [availablePlans, setAvailablePlans] = useState([]);
  const [endFields, setEndFields] = useState({
    endereco_logradouro: client?.endereco_logradouro || "",
    endereco_numero: client?.endereco_numero || "",
    endereco_complemento: client?.endereco_complemento || "",
    endereco_bairro: client?.endereco_bairro || "",
    endereco_cidade: client?.endereco_cidade || "",
    endereco_estado: client?.endereco_estado || "",
    endereco_cep: client?.endereco_cep || ""
  });
  const [contacts, setContacts] = useState<ClientContact[]>(client?.contacts || []);

  React.useEffect(() => {
    setName(client?.name || "");
    setNomeFantasia(client?.nome_fantasia || "");
    setCnpj(client?.cnpj || "");
    setPlan(client?.plan || "");
    setSubscriptionStatus(client?.subscription_status || "active");
    setPaymentStatus(client?.payment_status || "paid");
    setEndFields({
      endereco_logradouro: client?.endereco_logradouro || "",
      endereco_numero: client?.endereco_numero || "",
      endereco_complemento: client?.endereco_complemento || "",
      endereco_bairro: client?.endereco_bairro || "",
      endereco_cidade: client?.endereco_cidade || "",
      endereco_estado: client?.endereco_estado || "",
      endereco_cep: client?.endereco_cep || ""
    });
    setContacts(client?.contacts || []);
  }, [client, open]);

  // Carregar planos disponíveis
  React.useEffect(() => {
    const loadPlans = async () => {
      const { data: plans } = await supabase
        .from('subscription_plans')
        .select('nome')
        .eq('ativo', true)
        .order('usuarios_inclusos');
      
      setAvailablePlans(plans || []);
    };
    
    if (open) {
      loadPlans();
    }
  }, [open]);

  function handleSave() {
    // Validar contatos antes de salvar
    const validContacts = contacts.filter(contact => 
      contact.nome && contact.nome.trim() !== '' && 
      contact.email && contact.email.trim() !== ''
    );
    
    if (validContacts.length === 0) {
      toast.error('Adicione pelo menos um contato válido com nome e email');
      return;
    }
    
    // Garantir que pelo menos um contato seja master
    const hasMaster = validContacts.some(contact => contact.is_master);
    if (!hasMaster && validContacts.length > 0) {
      validContacts[0].is_master = true;
    }
    console.log('=== DEBUG: ClientEditDialog ===');
    console.log('endFields atual:', endFields);
    console.log('client original:', client);
    
    const dataToSave = {
      ...client,
      name,
      nome_fantasia,
      cnpj,
      plan,
      subscription_status: subscriptionStatus,
      payment_status: paymentStatus,
      ...endFields, // Usar spread operator para garantir que todos os campos sejam incluídos
      contacts: validContacts
    };
    
    console.log('=== DEBUG: Dados sendo enviados ===');
    console.log('dataToSave:', dataToSave);
    
    onSave(dataToSave);
    onClose();
  }

  if (!client) return null;
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Editar Cliente</DialogTitle>
          <DialogDescription>
            Edite todos os dados do cliente, incluindo endereço, contatos e plano.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-6 py-2">
          <EditCompanySection
            name={name} setName={setName}
            nome_fantasia={nome_fantasia} setNomeFantasia={setNomeFantasia}
            cnpj={cnpj} setCnpj={setCnpj}
          />
          <div>
            <label className="block font-semibold mb-2">Endereço</label>
            <EditAddressSection fields={endFields} setFields={setEndFields} />
          </div>
          <div>
            <label className="block font-semibold mb-2">Contatos</label>
            <EditContactsSection contacts={contacts} setContacts={setContacts} />
          </div>
        <div>
          <label className="block font-semibold mb-2">Plano</label>
          <Select value={plan} onValueChange={setPlan}>
            <SelectTrigger>
              <SelectValue placeholder="Selecione um plano" />
            </SelectTrigger>
            <SelectContent>
              {availablePlans.map((planOption) => (
                <SelectItem key={planOption.nome} value={planOption.nome}>
                  {planOption.nome}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block font-semibold mb-2">Status da Assinatura</label>
            <Select value={subscriptionStatus} onValueChange={setSubscriptionStatus}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending_payment">Pendente</SelectItem>
                <SelectItem value="active">Ativa</SelectItem>
                <SelectItem value="suspended">Suspensa</SelectItem>
                <SelectItem value="cancelled">Cancelada</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="block font-semibold mb-2">Status de Pagamento</label>
            <Select value={paymentStatus} onValueChange={setPaymentStatus}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">Pendente</SelectItem>
                <SelectItem value="paid">Pago</SelectItem>
                <SelectItem value="overdue">Atrasado</SelectItem>
                <SelectItem value="failed">Falhou</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button onClick={handleSave}>Salvar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
