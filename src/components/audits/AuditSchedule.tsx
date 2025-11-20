import { useState } from "react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { CalendarIcon, PlusCircle } from "lucide-react";
import { Audit, Auditor, RecurrenceType } from "@/types/audit";

const mockAuditors: Auditor[] = [
  {
    id: "1",
    name: "Ana Silva",
    address: {
      street: "Rua das Flores",
      number: "123",
      complement: "Apto 101",
      neighborhood: "Centro",
      city: "São Paulo",
      zipCode: "01001-000",
      state: "SP"
    },
    cpf: "123.456.789-00",
    phone: "(11) 98765-4321",
    email: "ana.silva@example.com",
    specialty: ["ISO 9001", "ISO 14001"],
    bankInfo: {
      bank: "Banco do Brasil",
      agency: "1234-5",
      account: "12345-6",
      pix: "ana.silva@example.com"
    }
  },
  {
    id: "2",
    name: "Carlos Oliveira",
    address: {
      street: "Av. Paulista",
      number: "1000",
      neighborhood: "Bela Vista",
      city: "São Paulo",
      zipCode: "01310-100",
      state: "SP"
    },
    cpf: "987.654.321-00",
    phone: "(11) 91234-5678",
    email: "carlos.oliveira@example.com",
    specialty: ["ISO 9001", "ISO 45001"],
    bankInfo: {
      bank: "Itaú",
      agency: "5678-9",
      account: "98765-4",
      pix: "123.456.789-00"
    }
  }
];

export function AuditSchedule() {
  const [formData, setFormData] = useState<Partial<Audit>>({
    name: "",
    location: "",
    type: "internal",
    startDate: "",
    endDate: "",
    auditorIds: [],
    locationDescription: "",
    notifyEmails: [],
    recurrence: "none",
    alertDays: 3,
    priority: "medium"
  });
  
  const [startDate, setStartDate] = useState<Date | undefined>(undefined);
  const [endDate, setEndDate] = useState<Date | undefined>(undefined);
  const [notifyEmail, setNotifyEmail] = useState("");
  const [notifyEmails, setNotifyEmails] = useState<string[]>([]);
  const [selectedAuditorIds, setSelectedAuditorIds] = useState<string[]>([]);

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleSelectChange = (value: string, field: string) => {
    setFormData({
      ...formData,
      [field]: value
    });
  };

  const handleStartDateSelect = (date: Date | undefined) => {
    setStartDate(date);
    if (date) {
      setFormData({
        ...formData,
        startDate: date.toISOString()
      });
      
      if (endDate && endDate < date) {
        setEndDate(undefined);
        setFormData(prev => ({
          ...prev,
          endDate: undefined
        }));
      }
    }
  };

  const handleEndDateSelect = (date: Date | undefined) => {
    setEndDate(date);
    if (date) {
      setFormData({
        ...formData,
        endDate: date.toISOString()
      });
    } else {
      setFormData(prev => {
        const { endDate, ...rest } = prev;
        return rest;
      });
    }
  };

  const handleAddEmail = () => {
    if (notifyEmail && !notifyEmails.includes(notifyEmail)) {
      const updatedEmails = [...notifyEmails, notifyEmail];
      setNotifyEmails(updatedEmails);
      setFormData({
        ...formData,
        notifyEmails: updatedEmails
      });
      setNotifyEmail("");
    }
  };

  const handleRemoveEmail = (email: string) => {
    const updatedEmails = notifyEmails.filter(e => e !== email);
    setNotifyEmails(updatedEmails);
    setFormData({
      ...formData,
      notifyEmails: updatedEmails
    });
  };

  const handleSelectAuditor = (auditorId: string) => {
    const isSelected = selectedAuditorIds.includes(auditorId);
    let updatedAuditorIds: string[];
    
    if (isSelected) {
      updatedAuditorIds = selectedAuditorIds.filter(id => id !== auditorId);
    } else {
      updatedAuditorIds = [...selectedAuditorIds, auditorId];
    }
    
    setSelectedAuditorIds(updatedAuditorIds);
    setFormData({
      ...formData,
      auditorIds: updatedAuditorIds
    });
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    console.log("Agendamento de auditoria:", formData);
    alert("Auditoria agendada com sucesso!");
    
    setFormData({
      name: "",
      location: "",
      type: "internal",
      startDate: "",
      endDate: "",
      auditorIds: [],
      locationDescription: "",
      notifyEmails: [],
      recurrence: "none",
      alertDays: 3,
      priority: "medium"
    });
    setStartDate(undefined);
    setEndDate(undefined);
    setNotifyEmails([]);
    setSelectedAuditorIds([]);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Agendar Nova Auditoria</CardTitle>
          <CardDescription>
            Preencha os campos abaixo para agendar uma nova auditoria
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="name">Nome da Auditoria</Label>
                <Input 
                  id="name" 
                  name="name" 
                  value={formData.name || ''} 
                  onChange={handleInputChange} 
                  required 
                  placeholder="Ex: Auditoria ISO 9001 - Departamento Técnico"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="location">Local da Auditoria</Label>
                <Input 
                  id="location" 
                  name="location" 
                  value={formData.location || ''} 
                  onChange={handleInputChange} 
                  required 
                  placeholder="Ex: Fábrica - Unidade Central"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="type">Tipo de Auditoria</Label>
                <Select 
                  onValueChange={(value) => handleSelectChange(value, 'type')} 
                  defaultValue={formData.type}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="internal">Interna</SelectItem>
                    <SelectItem value="external">Externa</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="priority">Prioridade</Label>
                <Select 
                  onValueChange={(value) => handleSelectChange(value, 'priority')} 
                  defaultValue={formData.priority}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione a prioridade" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Baixa</SelectItem>
                    <SelectItem value="medium">Média</SelectItem>
                    <SelectItem value="high">Alta</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label>Data de Início</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !startDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {startDate ? format(startDate, "dd 'de' MMMM 'de' yyyy", { locale: ptBR }) : "Selecione uma data"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={startDate}
                      onSelect={handleStartDateSelect}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
              
              <div className="space-y-2">
                <Label>Data de Término (opcional)</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !endDate && "text-muted-foreground"
                      )}
                      disabled={!startDate}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {endDate ? format(endDate, "dd 'de' MMMM 'de' yyyy", { locale: ptBR }) : "Selecione uma data"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={endDate}
                      onSelect={handleEndDateSelect}
                      disabled={(date) => startDate ? date < startDate : true}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="recurrence">Recorrência</Label>
                <Select 
                  onValueChange={(value) => handleSelectChange(value as RecurrenceType, 'recurrence')} 
                  defaultValue={formData.recurrence}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione a recorrência" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Não Recorrente</SelectItem>
                    <SelectItem value="daily">Diária</SelectItem>
                    <SelectItem value="weekly">Semanal</SelectItem>
                    <SelectItem value="monthly">Mensal</SelectItem>
                    <SelectItem value="quarterly">Trimestral</SelectItem>
                    <SelectItem value="yearly">Anual</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="alertDays">Alerta (dias antes)</Label>
                <Select 
                  onValueChange={(value) => handleSelectChange(value, 'alertDays')} 
                  defaultValue={formData.alertDays?.toString()}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione quando alertar" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1 dia antes</SelectItem>
                    <SelectItem value="3">3 dias antes</SelectItem>
                    <SelectItem value="5">5 dias antes</SelectItem>
                    <SelectItem value="7">7 dias antes</SelectItem>
                    <SelectItem value="14">14 dias antes</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="locationDescription">Descrição do Local</Label>
              <Textarea 
                id="locationDescription" 
                name="locationDescription" 
                value={formData.locationDescription || ''} 
                onChange={handleInputChange} 
                placeholder="Descreva detalhes do local da auditoria"
                rows={3}
              />
            </div>
            
            <div className="space-y-4">
              <Label>Notificar Envolvidos</Label>
              <div className="flex gap-2">
                <Input 
                  type="email" 
                  value={notifyEmail} 
                  onChange={(e) => setNotifyEmail(e.target.value)} 
                  placeholder="Digite um e-mail"
                />
                <Button 
                  type="button" 
                  onClick={handleAddEmail} 
                  variant="outline"
                  disabled={!notifyEmail}
                >
                  Adicionar
                </Button>
              </div>
              
              {notifyEmails.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {notifyEmails.map(email => (
                    <Badge 
                      key={email} 
                      variant="secondary"
                      className="flex items-center gap-1 px-3 py-1"
                    >
                      {email}
                      <button 
                        type="button" 
                        onClick={() => handleRemoveEmail(email)}
                        className="text-xs text-muted-foreground hover:text-foreground ml-1"
                      >
                        ×
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
            </div>
            
            <div className="space-y-4">
              <Label>Auditores</Label>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                {mockAuditors.map(auditor => {
                  const isSelected = selectedAuditorIds.includes(auditor.id);
                  return (
                    <div 
                      key={auditor.id}
                      className={cn(
                        "p-3 rounded-md border cursor-pointer",
                        isSelected ? "border-primary bg-primary/5" : "border-input"
                      )}
                      onClick={() => handleSelectAuditor(auditor.id)}
                    >
                      <div className="font-medium">{auditor.name}</div>
                      <div className="text-sm text-muted-foreground">{auditor.email}</div>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {auditor.specialty.map((specialty, i) => (
                          <Badge key={i} variant="outline" className="text-xs">{specialty}</Badge>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
              {selectedAuditorIds.length === 0 && (
                <p className="text-sm text-muted-foreground">Selecione pelo menos um auditor para a auditoria</p>
              )}
            </div>
          </form>
        </CardContent>
        <CardFooter className="flex justify-end gap-2">
          <Button variant="outline">Cancelar</Button>
          <Button onClick={handleSubmit} disabled={!startDate || selectedAuditorIds.length === 0}>
            Agendar Auditoria
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
