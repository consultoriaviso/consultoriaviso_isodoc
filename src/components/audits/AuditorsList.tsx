
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Plus } from "lucide-react";
import { Auditor } from "@/types/audit";
import { toast } from "sonner";
import { SpecialtyDialog } from "./SpecialtyDialog";
import { AuditorsTable } from "./AuditorsTable";
import { AuditorForm } from "./AuditorForm";
import { supabase } from "@/integrations/supabase/client";

// Começamos com algumas especialidades pré-definidas para demonstração
const initialSpecialties = ["ISO 9001", "ISO 14001", "ISO 45001", "ISO 27001"];

export function AuditorsList() {
  const [auditors, setAuditors] = useState<Auditor[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isAddingAuditor, setIsAddingAuditor] = useState(false);
  const [isEditingAuditor, setIsEditingAuditor] = useState(false);
  const [selectedAuditor, setSelectedAuditor] = useState<Auditor | null>(null);
  const [isSpecialtyDialogOpen, setIsSpecialtyDialogOpen] = useState(false);
  const [specialties, setSpecialties] = useState<string[]>(initialSpecialties);
  const [selectedSpecialties, setSelectedSpecialties] = useState<string[]>([]);
  const [formData, setFormData] = useState<Partial<Auditor>>({
    name: "",
    address: {
      street: "",
      number: "",
      complement: "",
      neighborhood: "",
      city: "",
      zipCode: "",
      state: ""
    },
    cpf: "",
    phone: "",
    email: "",
    specialty: [], // Changed from specialties to specialty
    bankInfo: {
      bank: "",
      agency: "",
      account: "",
      pix: ""
    }
  });
  
  // Carregar os auditores do banco de dados ao iniciar
  useEffect(() => {
    fetchAuditors();
  }, []);
  
  const fetchAuditors = async () => {
    try {
      console.log("Buscando auditores do banco...");
      
      // Usar type assertion para contornar as verificações de tipo do TypeScript
      const { data, error } = await supabase
        .from('auditors' as any)
        .select('*');
      
      if (error) {
        throw error;
      }
      
      if (data && data.length > 0) {
        // Usar type assertion para tratar os dados como Auditor[]
        setAuditors(data as unknown as Auditor[]);
        console.log("Auditores carregados:", data.length);
      } else {
        console.log("Nenhum auditor encontrado no banco");
        // Usar dados mockados apenas se não houver dados no banco
        setAuditors([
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
            specialty: ["ISO 9001", "ISO 14001"], // Changed from specialties to specialty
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
            specialty: ["ISO 9001", "ISO 45001"], // Changed from specialties to specialty
            bankInfo: {
              bank: "Itaú",
              agency: "5678-9",
              account: "98765-4",
              pix: "123.456.789-00"
            }
          }
        ]);
      }
    } catch (error) {
      console.error("Erro ao buscar auditores:", error);
      toast.error("Erro ao carregar lista de auditores");
    }
  };

  const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
  };

  const filteredAuditors = auditors.filter(auditor => 
    auditor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    auditor.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    auditor.specialty.some(s => s.toLowerCase().includes(searchTerm.toLowerCase())) // Changed from specialties to specialty
  );

  const handleAddAuditor = () => {
    setIsAddingAuditor(true);
    setIsEditingAuditor(false);
    setSelectedAuditor(null);
    setSelectedSpecialties([]);
    setFormData({
      name: "",
      address: {
        street: "",
        number: "",
        complement: "",
        neighborhood: "",
        city: "",
        zipCode: "",
        state: ""
      },
      cpf: "",
      phone: "",
      email: "",
      specialty: [], // Changed from specialties to specialty
      bankInfo: {
        bank: "",
        agency: "",
        account: "",
        pix: ""
      }
    });
  };

  const handleEditAuditor = (auditor: Auditor) => {
    setIsAddingAuditor(false);
    setIsEditingAuditor(true);
    setSelectedAuditor(auditor);
    setSelectedSpecialties(auditor.specialty); // Changed from specialties to specialty
    setFormData({ ...auditor });
  };

  const handleDeleteAuditor = async (id: string) => {
    try {
      // Chamar Supabase para excluir o auditor usando type assertion
      const { error } = await supabase
        .from('auditors' as any)
        .delete()
        .eq('id', id);
        
      if (error) throw error;
      
      setAuditors(auditors.filter(auditor => auditor.id !== id));
      toast.success("Auditor excluído com sucesso");
    } catch (error) {
      console.error("Erro ao excluir auditor:", error);
      toast.error("Erro ao excluir auditor");
    }
  };

  const handleFormChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target;
    
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData({
        ...formData,
        [parent]: {
          ...formData[parent as keyof Auditor] as any,
          [child]: value
        }
      });
    } else {
      setFormData({
        ...formData,
        [name]: value
      });
    }
  };

  const handleSelectChange = (value: string, name: string) => {
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData({
        ...formData,
        [parent]: {
          ...formData[parent as keyof Auditor] as any,
          [child]: value
        }
      });
    } else {
      setFormData({
        ...formData,
        [name]: value
      });
    }
  };
  
  const handleSpecialtyChange = (specialty: string, checked: boolean) => {
    if (checked) {
      setSelectedSpecialties(prev => [...prev, specialty]);
    } else {
      setSelectedSpecialties(prev => prev.filter(s => s !== specialty));
    }
  };
  
  const handleAddSpecialty = (specialty: string) => {
    setSpecialties(prev => [...prev, specialty]);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    
    try {
      const newAuditor: Auditor = {
        id: selectedAuditor?.id || Date.now().toString(),
        name: formData.name || "",
        address: formData.address || {
          street: "",
          number: "",
          complement: "",
          neighborhood: "",
          city: "",
          zipCode: "",
          state: ""
        },
        cpf: formData.cpf || "",
        phone: formData.phone || "",
        email: formData.email || "",
        specialty: selectedSpecialties, // Changed from specialties to specialty
        bankInfo: formData.bankInfo || {
          bank: "",
          agency: "",
          account: "",
          pix: ""
        }
      };
      
      // Salvar no Supabase usando type assertion
      if (isEditingAuditor && selectedAuditor) {
        const { error } = await supabase
          .from('auditors' as any)
          .update(newAuditor as any)
          .eq('id', selectedAuditor.id);
          
        if (error) throw error;
        
        // Atualizar a lista local
        setAuditors(auditors.map(a => a.id === selectedAuditor.id ? newAuditor : a));
        toast.success("Auditor atualizado com sucesso");
      } else {
        const { error } = await supabase
          .from('auditors' as any)
          .insert(newAuditor as any);
          
        if (error) throw error;
        
        // Adicionar à lista local
        setAuditors([...auditors, newAuditor]);
        toast.success("Auditor cadastrado com sucesso");
      }
      
      setIsAddingAuditor(false);
      setIsEditingAuditor(false);
      setSelectedAuditor(null);
    } catch (error) {
      console.error("Erro ao salvar auditor:", error);
      toast.error("Erro ao salvar dados do auditor");
    }
  };

  const handleCancel = () => {
    setIsAddingAuditor(false);
    setIsEditingAuditor(false);
    setSelectedAuditor(null);
  };

  return (
    <div className="space-y-6">
      {!isAddingAuditor && !isEditingAuditor ? (
        <>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="relative w-full sm:w-auto max-w-sm">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Buscar auditores..."
                className="pl-8 w-full sm:w-[300px]"
                value={searchTerm}
                onChange={handleSearch}
              />
            </div>
            <Button onClick={handleAddAuditor} className="w-full sm:w-auto">
              <Plus className="mr-2 h-4 w-4" />
              Novo Auditor
            </Button>
          </div>

          <AuditorsTable 
            auditors={filteredAuditors}
            onEdit={handleEditAuditor}
            onDelete={handleDeleteAuditor}
          />
        </>
      ) : (
        <AuditorForm 
          isEditing={isEditingAuditor}
          selectedAuditor={selectedAuditor}
          formData={formData}
          specialties={specialties}
          selectedSpecialties={selectedSpecialties}
          onFormChange={handleFormChange}
          onSelectChange={handleSelectChange}
          onSpecialtyChange={handleSpecialtyChange}
          onCancel={handleCancel}
          onSubmit={handleSubmit}
          onOpenSpecialtyDialog={() => setIsSpecialtyDialogOpen(true)}
        />
      )}
      
      <SpecialtyDialog
        open={isSpecialtyDialogOpen}
        onOpenChange={setIsSpecialtyDialogOpen}
        onSpecialtyAdded={handleAddSpecialty}
        existingSpecialties={specialties}
      />
    </div>
  );
}
