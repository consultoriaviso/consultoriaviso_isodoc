
import React, { useEffect, useState } from "react";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ISOStandard, DocumentTemplate } from "@/types/multi-standard-documents";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, FileText } from "lucide-react";

interface TemplateSelectorProps {
  selectedStandards: ISOStandard[];
  documentCategory: string;
  documentType: string;
  selectedTemplate?: string;
  onTemplateChange: (templateId: string | undefined) => void;
  onTemplateContentLoad?: (templateContent: Record<string, any>) => void;
}

export const TemplateSelector: React.FC<TemplateSelectorProps> = ({
  selectedStandards,
  documentCategory,
  documentType,
  selectedTemplate,
  onTemplateChange,
  onTemplateContentLoad
}) => {
  const [templates, setTemplates] = useState<DocumentTemplate[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedTemplateDetails, setSelectedTemplateDetails] = useState<DocumentTemplate | null>(null);

  useEffect(() => {
    if (selectedStandards.length > 0 && documentCategory && documentType) {
      fetchTemplates();
    } else {
      setTemplates([]);
      setSelectedTemplateDetails(null);
    }
  }, [selectedStandards, documentCategory, documentType]);

  useEffect(() => {
    if (selectedTemplate) {
      const template = templates.find(t => t.id === selectedTemplate);
      setSelectedTemplateDetails(template || null);
      if (template && onTemplateContentLoad) {
        onTemplateContentLoad(template.template_content);
      }
    } else {
      setSelectedTemplateDetails(null);
    }
  }, [selectedTemplate, templates, onTemplateContentLoad]);

  const fetchTemplates = async () => {
    setLoading(true);
    
    try {
      const { data, error } = await supabase
        .from('document_templates')
        .select('*')
        .eq('is_active', true)
        .eq('category', documentCategory)
        .eq('document_type', documentType)
        .order('name');

      if (error) {
        console.error("Erro ao carregar templates:", error);
        setTemplates([]);
      } else {
        // Filter templates based on selected standards and properly map types
        const filteredTemplates = (data || []).filter(template => 
          selectedStandards.includes(template.standard as ISOStandard)
        );
        
        const mappedTemplates: DocumentTemplate[] = filteredTemplates.map(item => ({
          id: item.id,
          name: item.name,
          standard: item.standard as ISOStandard,
          category: item.category,
          document_type: item.document_type,
          // Safely convert template_content to Record<string, any>
          template_content: typeof item.template_content === 'object' && item.template_content !== null 
            ? item.template_content as Record<string, any>
            : {},
          // Safely convert arrays from Json to string arrays
          required_fields: Array.isArray(item.required_fields) 
            ? (item.required_fields as any[]).map(field => String(field))
            : [],
          default_approvers: Array.isArray(item.default_approvers) 
            ? (item.default_approvers as any[]).map(approver => String(approver))
            : [],
          is_active: item.is_active,
          created_at: item.created_at,
          updated_at: item.updated_at
        }));
        
        setTemplates(mappedTemplates);
      }
    } catch (error) {
      console.error("Erro ao buscar templates:", error);
      setTemplates([]);
    } finally {
      setLoading(false);
    }
  };

  const handleTemplateChange = (templateId: string) => {
    const newValue = templateId === "none" ? undefined : templateId;
    onTemplateChange(newValue);
  };

  if (selectedStandards.length === 0 || !documentCategory || !documentType) {
    return (
      <div className="text-sm text-gray-500">
        Complete a seleção de normas, categoria e tipo para ver templates disponíveis
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="template-select">Template do Documento</Label>
        <Select
          value={selectedTemplate || "none"}
          onValueChange={handleTemplateChange}
          disabled={loading}
        >
          <SelectTrigger>
            <SelectValue placeholder="Selecione um template" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">Nenhum template</SelectItem>
            {templates.map((template) => (
              <SelectItem key={template.id} value={template.id}>
                <div className="flex items-center space-x-2">
                  <FileText className="h-4 w-4" />
                  <span>{template.name}</span>
                  <Badge variant="outline" className="text-xs">
                    {template.standard.replace('_', ' ')}
                  </Badge>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        
        {loading && (
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Carregando templates...</span>
          </div>
        )}
      </div>

      {selectedTemplateDetails && (
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <h4 className="font-medium">{selectedTemplateDetails.name}</h4>
              <Badge className="bg-blue-100 text-blue-800">
                {selectedTemplateDetails.standard.replace('_', ' ')}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-3">
              {selectedTemplateDetails.required_fields.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">Campos Obrigatórios:</p>
                  <div className="flex flex-wrap gap-1">
                    {selectedTemplateDetails.required_fields.map((field, index) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        {field}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
              
              {selectedTemplateDetails.default_approvers.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">Aprovadores Padrão:</p>
                  <div className="flex flex-wrap gap-1">
                    {selectedTemplateDetails.default_approvers.map((approver, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {approver}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
              
              {Object.keys(selectedTemplateDetails.template_content).length > 0 && (
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">Estrutura do Template:</p>
                  <div className="bg-gray-50 p-2 rounded text-xs">
                    <pre className="whitespace-pre-wrap">
                      {JSON.stringify(selectedTemplateDetails.template_content, null, 2)}
                    </pre>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
