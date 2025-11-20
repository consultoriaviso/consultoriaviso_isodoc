
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Standard, AwarenessMethod, EvaluationResultAwareness, Employee } from "@/types/competence";
import { toast } from "sonner";

interface AwarenessRegistrationFormProps {
  employee: Employee;
  onSaved: () => void;
  onCancel: () => void;
}

export function AwarenessRegistrationForm({ employee, onSaved, onCancel }: AwarenessRegistrationFormProps) {
  const [formData, setFormData] = useState({
    standard: '' as Standard,
    awarenessDate: new Date().toISOString().split('T')[0],
    method: 'presencial' as AwarenessMethod,
    conductedByName: '',
    durationHours: 1,
    materialsUsed: [] as string[],
    evaluationResult: 'aprovado' as EvaluationResultAwareness,
    evaluationScore: 0,
    observations: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.standard) {
      toast.error("Por favor, selecione uma norma");
      return;
    }
    
    // Placeholder para salvar quando as tabelas estiverem criadas
    console.log("Dados do formulário:", formData);
    toast.success("Formulário preenchido! Funcionalidade estará disponível após configuração do banco.");
    onSaved();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="standard">Norma*</Label>
          <Select value={formData.standard} onValueChange={(value) => setFormData(prev => ({ ...prev, standard: value as Standard }))}>
            <SelectTrigger>
              <SelectValue placeholder="Selecione a norma" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ISO_9001">ISO 9001 - Qualidade</SelectItem>
              <SelectItem value="ISO_14001">ISO 14001 - Ambiental</SelectItem>
              <SelectItem value="ISO_45001">ISO 45001 - SSO</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="awarenessDate">Data da Conscientização*</Label>
          <Input
            id="awarenessDate"
            type="date"
            value={formData.awarenessDate}
            onChange={(e) => setFormData(prev => ({ ...prev, awarenessDate: e.target.value }))}
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="method">Método*</Label>
          <Select value={formData.method} onValueChange={(value) => setFormData(prev => ({ ...prev, method: value as AwarenessMethod }))}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="presencial">Presencial</SelectItem>
              <SelectItem value="online">Online</SelectItem>
              <SelectItem value="material_entregue">Material Entregue</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="durationHours">Duração (horas)*</Label>
          <Input
            id="durationHours"
            type="number"
            step="0.5"
            min="0.5"
            value={formData.durationHours}
            onChange={(e) => setFormData(prev => ({ ...prev, durationHours: parseFloat(e.target.value) }))}
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="conductedByName">Responsável pela Aplicação*</Label>
        <Input
          id="conductedByName"
          value={formData.conductedByName}
          onChange={(e) => setFormData(prev => ({ ...prev, conductedByName: e.target.value }))}
          placeholder="Nome do responsável"
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="evaluationResult">Resultado da Avaliação</Label>
          <Select value={formData.evaluationResult} onValueChange={(value) => setFormData(prev => ({ ...prev, evaluationResult: value as EvaluationResultAwareness }))}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="aprovado">Aprovado</SelectItem>
              <SelectItem value="reprovado">Reprovado</SelectItem>
              <SelectItem value="nao_aplicavel">Não Aplicável</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="evaluationScore">Nota (0-10)</Label>
          <Input
            id="evaluationScore"
            type="number"
            min="0"
            max="10"
            step="0.1"
            value={formData.evaluationScore}
            onChange={(e) => setFormData(prev => ({ ...prev, evaluationScore: parseFloat(e.target.value) }))}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="observations">Observações</Label>
        <Textarea
          id="observations"
          value={formData.observations}
          onChange={(e) => setFormData(prev => ({ ...prev, observations: e.target.value }))}
          placeholder="Observações sobre a conscientização..."
        />
      </div>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit">
          Registrar Conscientização
        </Button>
      </div>
    </form>
  );
}
