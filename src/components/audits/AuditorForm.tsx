import { useState } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { PlusCircle } from "lucide-react";
import { toast } from "sonner";
import { Auditor } from "@/types/audit";
import { AuditorDocumentsUpload } from "./AuditorDocumentsUpload";

interface AuditorFormProps {
  isEditing: boolean;
  selectedAuditor: Auditor | null;
  formData: Partial<Auditor>;
  specialties: string[];
  selectedSpecialties: string[];
  onFormChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  onSelectChange: (value: string, name: string) => void;
  onSpecialtyChange: (specialty: string, checked: boolean) => void;
  onCancel: () => void;
  onSubmit: (event: React.FormEvent) => void;
  onOpenSpecialtyDialog: () => void;
}

export function AuditorForm({
  isEditing,
  selectedAuditor,
  formData,
  specialties,
  selectedSpecialties,
  onFormChange,
  onSelectChange,
  onSpecialtyChange,
  onCancel,
  onSubmit,
  onOpenSpecialtyDialog
}: AuditorFormProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{isEditing ? "Editar Auditor" : "Cadastrar Novo Auditor"}</CardTitle>
        <CardDescription>
          {isEditing 
            ? "Altere os dados do auditor conforme necessário" 
            : "Preencha os dados para cadastrar um novo auditor"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="space-y-6">
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-medium">Dados Pessoais</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                <div className="space-y-2">
                  <Label htmlFor="name">Nome Completo</Label>
                  <Input 
                    id="name" 
                    name="name" 
                    value={formData.name || ''} 
                    onChange={onFormChange} 
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cpf">CPF</Label>
                  <Input 
                    id="cpf" 
                    name="cpf" 
                    value={formData.cpf || ''} 
                    onChange={onFormChange} 
                    required 
                    placeholder="123.456.789-00"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">E-mail</Label>
                  <Input 
                    id="email" 
                    name="email" 
                    type="email" 
                    value={formData.email || ''} 
                    onChange={onFormChange} 
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Telefone</Label>
                  <Input 
                    id="phone" 
                    name="phone" 
                    value={formData.phone || ''} 
                    onChange={onFormChange} 
                    required 
                    placeholder="(00) 00000-0000"
                  />
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-medium">Endereço</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                <div className="space-y-2">
                  <Label htmlFor="address.street">Rua</Label>
                  <Input 
                    id="address.street" 
                    name="address.street" 
                    value={formData.address?.street || ''} 
                    onChange={onFormChange} 
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address.number">Número</Label>
                  <Input 
                    id="address.number" 
                    name="address.number" 
                    value={formData.address?.number || ''} 
                    onChange={onFormChange} 
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address.complement">Complemento</Label>
                  <Input 
                    id="address.complement" 
                    name="address.complement" 
                    value={formData.address?.complement || ''} 
                    onChange={onFormChange} 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address.neighborhood">Bairro</Label>
                  <Input 
                    id="address.neighborhood" 
                    name="address.neighborhood" 
                    value={formData.address?.neighborhood || ''} 
                    onChange={onFormChange} 
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address.city">Cidade</Label>
                  <Input 
                    id="address.city" 
                    name="address.city" 
                    value={formData.address?.city || ''} 
                    onChange={onFormChange} 
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address.state">Estado</Label>
                  <Select 
                    onValueChange={(value) => onSelectChange(value, 'address.state')} 
                    defaultValue={formData.address?.state || ''}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="AC">Acre</SelectItem>
                      <SelectItem value="AL">Alagoas</SelectItem>
                      <SelectItem value="AP">Amapá</SelectItem>
                      <SelectItem value="AM">Amazonas</SelectItem>
                      <SelectItem value="BA">Bahia</SelectItem>
                      <SelectItem value="CE">Ceará</SelectItem>
                      <SelectItem value="DF">Distrito Federal</SelectItem>
                      <SelectItem value="ES">Espírito Santo</SelectItem>
                      <SelectItem value="GO">Goiás</SelectItem>
                      <SelectItem value="MA">Maranhão</SelectItem>
                      <SelectItem value="MT">Mato Grosso</SelectItem>
                      <SelectItem value="MS">Mato Grosso do Sul</SelectItem>
                      <SelectItem value="MG">Minas Gerais</SelectItem>
                      <SelectItem value="PA">Pará</SelectItem>
                      <SelectItem value="PB">Paraíba</SelectItem>
                      <SelectItem value="PR">Paraná</SelectItem>
                      <SelectItem value="PE">Pernambuco</SelectItem>
                      <SelectItem value="PI">Piauí</SelectItem>
                      <SelectItem value="RJ">Rio de Janeiro</SelectItem>
                      <SelectItem value="RN">Rio Grande do Norte</SelectItem>
                      <SelectItem value="RS">Rio Grande do Sul</SelectItem>
                      <SelectItem value="RO">Rondônia</SelectItem>
                      <SelectItem value="RR">Roraima</SelectItem>
                      <SelectItem value="SC">Santa Catarina</SelectItem>
                      <SelectItem value="SP">São Paulo</SelectItem>
                      <SelectItem value="SE">Sergipe</SelectItem>
                      <SelectItem value="TO">Tocantins</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address.zipCode">CEP</Label>
                  <Input 
                    id="address.zipCode" 
                    name="address.zipCode" 
                    value={formData.address?.zipCode || ''} 
                    onChange={onFormChange} 
                    required 
                    placeholder="00000-000"
                  />
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium">Especialidades</h3>
                <Button 
                  type="button" 
                  variant="outline" 
                  size="sm" 
                  onClick={onOpenSpecialtyDialog}
                >
                  <PlusCircle className="h-4 w-4 mr-2" />
                  Nova Especialidade
                </Button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-2">
                {specialties.map((specialty, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <Checkbox 
                      id={`specialty-${index}`} 
                      checked={selectedSpecialties.includes(specialty)}
                      onCheckedChange={(checked) => onSpecialtyChange(specialty, checked === true)}
                    />
                    <Label htmlFor={`specialty-${index}`} className="text-sm font-normal">
                      {specialty}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-lg font-medium">Dados Bancários</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                <div className="space-y-2">
                  <Label htmlFor="bankInfo.bank">Banco</Label>
                  <Input 
                    id="bankInfo.bank" 
                    name="bankInfo.bank" 
                    value={formData.bankInfo?.bank || ''} 
                    onChange={onFormChange} 
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bankInfo.agency">Agência</Label>
                  <Input 
                    id="bankInfo.agency" 
                    name="bankInfo.agency" 
                    value={formData.bankInfo?.agency || ''} 
                    onChange={onFormChange} 
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bankInfo.account">Conta Corrente</Label>
                  <Input 
                    id="bankInfo.account" 
                    name="bankInfo.account" 
                    value={formData.bankInfo?.account || ''} 
                    onChange={onFormChange} 
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bankInfo.pix">Chave PIX</Label>
                  <Input 
                    id="bankInfo.pix" 
                    name="bankInfo.pix" 
                    value={formData.bankInfo?.pix || ''} 
                    onChange={onFormChange} 
                    required 
                  />
                </div>
              </div>
            </div>
            
            <div>
              <h3 className="text-lg font-medium">Documentos</h3>
              <div className="mt-2">
                {isEditing && selectedAuditor ? (
                  <AuditorDocumentsUpload 
                    auditorId={selectedAuditor.id} 
                    auditorName={selectedAuditor.name} 
                  />
                ) : (
                  <div className="rounded-md border border-dashed p-6 text-center">
                    <p className="text-sm text-muted-foreground">
                      Você poderá adicionar documentos após salvar o cadastro do auditor.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </form>
      </CardContent>
      <CardFooter className="flex justify-between">
        <Button variant="outline" onClick={onCancel}>Cancelar</Button>
        <Button type="button" onClick={onSubmit}>{isEditing ? "Salvar Alterações" : "Cadastrar Auditor"}</Button>
      </CardFooter>
    </Card>
  );
}
