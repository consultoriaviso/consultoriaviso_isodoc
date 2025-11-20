
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trash2, Plus, Crown, Info } from "lucide-react";
import { ClientContact } from "@/types/client";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface ContactsManagerProps {
  contacts: ClientContact[];
  onChange: (contacts: ClientContact[]) => void;
}

export function ContactsManager({ contacts, onChange }: ContactsManagerProps) {
  const [newContact, setNewContact] = useState<ClientContact>({
    nome: "",
    telefone: "",
    email: "",
    cargo: "",
    is_master: false
  });

  // Automaticamente definir o primeiro contato como Master
  useEffect(() => {
    if (contacts.length === 0) return;
    
    const hasMaster = contacts.some(c => c.is_master);
    if (!hasMaster && contacts.length > 0) {
      const updatedContacts = contacts.map((contact, index) => ({
        ...contact,
        is_master: index === 0
      }));
      onChange(updatedContacts);
    }
  }, [contacts, onChange]);

  const addContact = () => {
    if (newContact.nome && newContact.email) {
      const isFirstContact = contacts.length === 0;
      const contactToAdd = {
        ...newContact,
        id: Math.random().toString(),
        is_master: isFirstContact // Primeiro contato é automaticamente Master
      };
      
      onChange([...contacts, contactToAdd]);
      setNewContact({
        nome: "",
        telefone: "",
        email: "",
        cargo: "",
        is_master: false
      });
    }
  };

  const removeContact = (id: string) => {
    const contactToRemove = contacts.find(c => c.id === id);
    
    // Impedir remoção do Master se for o único contato
    if (contactToRemove?.is_master && contacts.length === 1) {
      return;
    }

    const updatedContacts = contacts.filter(c => c.id !== id);
    
    // Se removeu o Master e ainda há contatos, definir o primeiro como novo Master
    if (contactToRemove?.is_master && updatedContacts.length > 0) {
      updatedContacts[0].is_master = true;
    }
    
    onChange(updatedContacts);
  };

  const setMasterContact = (id: string) => {
    onChange(contacts.map(c => ({
      ...c,
      is_master: c.id === id
    })));
  };

  const masterContact = contacts.find(c => c.is_master);

  return (
    <div className="space-y-4">
      <Alert>
        <Info className="h-4 w-4" />
        <AlertDescription>
          O primeiro contato adicionado será automaticamente definido como <strong>Usuário Master</strong> e receberá as credenciais de acesso por email.
        </AlertDescription>
      </Alert>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {contacts.map((contact, index) => (
          <Card key={contact.id} className={`relative ${contact.is_master ? 'border-primary bg-primary/5' : ''}`}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center justify-between">
                <span className="flex items-center gap-2">
                  {contact.nome}
                  {contact.is_master && (
                    <Badge variant="default" className="text-xs bg-primary">
                      <Crown className="h-3 w-3 mr-1" />
                      Master
                    </Badge>
                  )}
                </span>
                {index === 0 && (
                  <Badge variant="outline" className="text-xs">
                    1º Contato
                  </Badge>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <p className="text-sm text-muted-foreground">{contact.cargo}</p>
              <p className="text-sm">{contact.email}</p>
              <p className="text-sm">{contact.telefone}</p>
              <div className="flex justify-between items-center pt-2">
                {!contact.is_master && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setMasterContact(contact.id!)}
                  >
                    Definir como Master
                  </Button>
                )}
                {contact.is_master && (
                  <div className="text-xs text-muted-foreground">
                    Receberá credenciais por email
                  </div>
                )}
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={() => removeContact(contact.id!)}
                  disabled={contact.is_master && contacts.length === 1}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Adicionar Novo Contato</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="contact-nome">Nome *</Label>
              <Input
                id="contact-nome"
                value={newContact.nome}
                onChange={(e) => setNewContact({...newContact, nome: e.target.value})}
                placeholder="Nome completo"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact-cargo">Cargo</Label>
              <Input
                id="contact-cargo"
                value={newContact.cargo}
                onChange={(e) => setNewContact({...newContact, cargo: e.target.value})}
                placeholder="Diretor, Gerente, etc."
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact-email">Email *</Label>
              <Input
                id="contact-email"
                type="email"
                value={newContact.email}
                onChange={(e) => setNewContact({...newContact, email: e.target.value})}
                placeholder="email@empresa.com"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact-telefone">Telefone</Label>
              <Input
                id="contact-telefone"
                value={newContact.telefone}
                onChange={(e) => setNewContact({...newContact, telefone: e.target.value})}
                placeholder="(00) 00000-0000"
              />
            </div>
          </div>
          <Button
            type="button"
            onClick={addContact}
            disabled={!newContact.nome || !newContact.email}
            className="w-full"
          >
            <Plus className="h-4 w-4 mr-2" />
            Adicionar Contato
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
