import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ResponseViewDialog } from "@/components/customer-satisfaction/ResponseViewDialog";
import { SurveyFormDialog } from "@/components/customer-satisfaction/SurveyFormDialog";

interface SurveysListProps {
  searchTerm: string;
  onSearchChange?: (value: string) => void;
}

export function SurveysList({ searchTerm, onSearchChange }: SurveysListProps) {
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [surveyFormOpen, setSurveyFormOpen] = useState(false);
  const [selectedSurvey, setSelectedSurvey] = useState<any>(null);

  // Mocked survey data for example
  const surveys = [
    {
      id: "1",
      clientName: "Empresa ABC",
      responsibleName: "João Silva",
      email: "joao@empresaabc.com",
      status: "Respondido",
      sentDate: new Date(2024, 2, 15),
      result: "Satisfeito"
    },
    {
      id: "2",
      clientName: "Indústria XYZ",
      responsibleName: "Maria Santos",
      email: "maria@industriaxyz.com",
      status: "Pendente",
      sentDate: new Date(2024, 2, 20),
      result: ""
    },
    {
      id: "3",
      clientName: "Consultoria 123",
      responsibleName: "Pedro Alves",
      email: "pedro@consultoria123.com",
      status: "Respondido",
      sentDate: new Date(2024, 2, 10),
      result: "Insatisfeito"
    }
  ];

  // Filter surveys based on search term
  const filteredSurveys = surveys.filter(
    survey => 
      survey.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      survey.responsibleName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      survey.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleViewResponse = (survey: any) => {
    setSelectedSurvey(survey);
    setViewDialogOpen(true);
  };

  const handleNewSurvey = () => {
    setSurveyFormOpen(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div className="relative w-full max-w-sm">
          <Input
            placeholder="Buscar pesquisas..."
            value={searchTerm}
            onChange={(e) => onSearchChange?.(e.target.value)}
            className="pl-10"
          />
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
          </div>
        </div>
        
        <Button onClick={handleNewSurvey}>Nova Pesquisa</Button>
      </div>
      
      <div className="rounded-md border">
        <div className="relative w-full overflow-auto">
          <table className="w-full caption-bottom text-sm">
            <thead className="border-b bg-muted/50">
              <tr className="text-left">
                <th className="h-12 px-4 align-middle font-medium">Cliente</th>
                <th className="h-12 px-4 align-middle font-medium">Responsável</th>
                <th className="h-12 px-4 align-middle font-medium">Status</th>
                <th className="h-12 px-4 align-middle font-medium">Data de Envio</th>
                <th className="h-12 px-4 align-middle font-medium">Resultado</th>
                <th className="h-12 px-4 align-middle font-medium text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {filteredSurveys.map((survey) => (
                <tr key={survey.id} className="border-b transition-colors hover:bg-muted/50">
                  <td className="p-4 align-middle">{survey.clientName}</td>
                  <td className="p-4 align-middle">{survey.responsibleName}</td>
                  <td className="p-4 align-middle">
                    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      survey.status === 'Respondido' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {survey.status}
                    </span>
                  </td>
                  <td className="p-4 align-middle">
                    {survey.sentDate.toLocaleDateString('pt-BR')}
                  </td>
                  <td className="p-4 align-middle">
                    {survey.result ? (
                      <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        survey.result === 'Satisfeito' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {survey.result}
                      </span>
                    ) : "-"}
                  </td>
                  <td className="p-4 align-middle text-right">
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => handleViewResponse(survey)}
                      disabled={survey.status !== 'Respondido'}
                    >
                      Ver Respostas
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      
      {selectedSurvey && (
        <ResponseViewDialog
          open={viewDialogOpen}
          onOpenChange={setViewDialogOpen}
          survey={selectedSurvey}
        />
      )}

      <SurveyFormDialog
        open={surveyFormOpen}
        onOpenChange={setSurveyFormOpen}
      />
    </div>
  );
}
