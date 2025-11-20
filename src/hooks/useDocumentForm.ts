
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/providers/AuthProvider";
import { Department, DocumentReference } from "@/types/supabase-custom";
import { ISOStandard, EnvironmentalFields, SafetyFields, DocumentTypeByStandard } from "@/types/multi-standard-documents";
import { toast } from "sonner";

export interface DocumentFormData {
  name: string;
  department: string;
  reference: string;
  needsReview: string;
  reviewPeriod: string;
  author: string;
  reviewers: string[];
  approvers: string[];
  file: File | null;
  // Novos campos multi-normas
  applicable_standards: ISOStandard[];
  document_category: string;
  document_type_specific: string;
  is_external_document: boolean;
  environmental_fields: EnvironmentalFields;
  safety_fields: SafetyFields;
  legal_requirement_ref?: string;
  validity_date?: string;
  source_organization?: string;
  target_audience: string[];
  training_required: boolean;
  // Novos campos da Fase 2
  template_id?: string;
  specialized_approvers?: string[];
}

// Default departments and references for fallback
const defaultDepartments = [
  { id: "quality", name: "Qualidade" },
  { id: "production", name: "Produção" },
  { id: "engineering", name: "Engenharia" },
  { id: "maintenance", name: "Manutenção" },
  { id: "hr", name: "Recursos Humanos" },
  { id: "environmental", name: "Meio Ambiente" },
  { id: "safety", name: "Segurança e Saúde" },
];

const defaultReferences = [
  { id: "pop", reference: "POP-001", group_name: "Procedimento Operacional Padrão" },
  { id: "it", reference: "IT-001", group_name: "Instrução de Trabalho" },
  { id: "mq", reference: "MQ-001", group_name: "Manual da Qualidade" },
  { id: "pa", reference: "PA-001", group_name: "Procedimento Ambiental" },
  { id: "its", reference: "ITS-001", group_name: "Instrução de Trabalho Seguro" },
  { id: "apr", reference: "APR-001", group_name: "Análise Preliminar de Risco" },
];

// Helper function to validate and convert standard strings
const mapToISOStandard = (standard: string): ISOStandard | null => {
  const validStandards: ISOStandard[] = ['ISO_9001', 'ISO_14001', 'ISO_45001'];
  return validStandards.includes(standard as ISOStandard) ? standard as ISOStandard : null;
};

export const useDocumentForm = (selectedFolderSuffix?: string) => {
  const { session } = useAuth();
  const clientId = (session as any)?.client_id;
  const [formData, setFormData] = useState<DocumentFormData>({
    name: "",
    department: "",
    reference: "",
    needsReview: "no",
    reviewPeriod: "",
    author: "",
    reviewers: [],
    approvers: [],
    file: null,
    // Novos campos com valores padrão
    applicable_standards: ['ISO_9001'],
    document_category: 'quality',
    document_type_specific: 'operational_procedure',
    is_external_document: false,
    environmental_fields: {},
    safety_fields: {},
    target_audience: [],
    training_required: false,
    // Novos campos da Fase 2
    template_id: undefined,
    specialized_approvers: [],
  });
  
  const [departments, setDepartments] = useState<Department[]>(defaultDepartments as Department[]);
  const [references, setReferences] = useState<DocumentReference[]>(defaultReferences as DocumentReference[]);
  const [users, setUsers] = useState<{ id: string; username: string; role?: string }[]>([]);
  const [documentTypes, setDocumentTypes] = useState<DocumentTypeByStandard[]>([]);
  const [isLoadingDepartments, setIsLoadingDepartments] = useState(false);
  const [isLoadingReferences, setIsLoadingReferences] = useState(false);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [isLoadingDocumentTypes, setIsLoadingDocumentTypes] = useState(false);
  const [nextDocNumber, setNextDocNumber] = useState(1);
  const [documentCode, setDocumentCode] = useState("");
  const [connectionError, setConnectionError] = useState(false);
  const [fetchAttempted, setFetchAttempted] = useState({
    departments: false,
    references: false,
    users: false,
    docNumber: false,
    documentTypes: false
  });

  useEffect(() => {
    if (selectedFolderSuffix && nextDocNumber) {
      const formattedNumber = String(nextDocNumber).padStart(3, '0');
      setDocumentCode(`${selectedFolderSuffix} ${formattedNumber}`);
    } else {
      setDocumentCode("");
    }
  }, [selectedFolderSuffix, nextDocNumber]);

  const fetchDocumentTypes = async () => {
    if (fetchAttempted.documentTypes) return;
    
    setIsLoadingDocumentTypes(true);
    try {
      setFetchAttempted(prev => ({ ...prev, documentTypes: true }));
      const { data, error } = await supabase
        .from('document_types_by_standard')
        .select('*')
        .eq('is_active', true)
        .order('standard, category, document_type');

      if (error) {
        console.error("Erro ao carregar tipos de documentos:", error);
        setDocumentTypes([]);
      } else {
        // Map Supabase data to our custom interface
        const mappedData: DocumentTypeByStandard[] = (data || []).map(item => {
          const mappedStandard = mapToISOStandard(item.standard);
          if (!mappedStandard) {
            console.warn(`Invalid standard found: ${item.standard}`);
            return null;
          }
          
          return {
            id: item.id,
            standard: mappedStandard,
            category: item.category,
            document_type: item.document_type,
            description: item.description || '',
            required_fields: Array.isArray(item.required_fields) ? item.required_fields : [],
            template_id: item.template_id || undefined,
            is_active: item.is_active,
            created_at: item.created_at
          };
        }).filter(Boolean) as DocumentTypeByStandard[];
        
        setDocumentTypes(mappedData);
      }
    } catch (error) {
      console.error("Erro ao buscar tipos de documentos:", error);
      setDocumentTypes([]);
      setConnectionError(true);
    } finally {
      setIsLoadingDocumentTypes(false);
    }
  };

  const fetchNextDocumentNumber = async (suffix: string) => {
    if (fetchAttempted.docNumber) return;
    
    try {
      setFetchAttempted(prev => ({ ...prev, docNumber: true }));
      const { data, error } = await supabase
        .from('documents')
        .select('reference')
        .like('reference', `${suffix} %`);
      
      if (error) {
        console.error("Error fetching document references:", error);
        setNextDocNumber(1);
        if (error.message.includes("Failed to fetch")) {
          setConnectionError(true);
        }
        return;
      }
      
      if (data && data.length > 0) {
        const numbers = data.map(doc => {
          const match = doc.reference.match(/\d+/);
          return match ? parseInt(match[0], 10) : 0;
        });
        
        const maxNumber = Math.max(...numbers);
        setNextDocNumber(maxNumber + 1);
      } else {
        setNextDocNumber(1);
      }
    } catch (error) {
      console.error("Error processing document numbers:", error);
      setNextDocNumber(1);
      setConnectionError(true);
    }
  };

  const fetchDepartments = async () => {
    if (fetchAttempted.departments) return;
    
    setIsLoadingDepartments(true);
    try {
      setFetchAttempted(prev => ({ ...prev, departments: true }));
      const { data, error } = await supabase
        .from('departments')
        .select('*')
        .eq('client_id', clientId)
        .order('name');

      if (error) {
        if (error.message.includes("Failed to fetch")) {
          setConnectionError(true);
          console.warn("Using default departments due to connection error");
        } else if (error.code !== '42P01') {
          console.error("Erro ao carregar departamentos:", error);
          toast.error("Erro ao carregar departamentos");
        }
        setDepartments(defaultDepartments as Department[]);
      } else {
        setDepartments(data?.length ? data : defaultDepartments as Department[]);
      }
    } catch (error) {
      console.error("Erro ao buscar departamentos:", error);
      setDepartments(defaultDepartments as Department[]);
      setConnectionError(true);
    } finally {
      setIsLoadingDepartments(false);
    }
  };

  const fetchReferences = async () => {
    if (fetchAttempted.references) return;
    
    setIsLoadingReferences(true);
    try {
      setFetchAttempted(prev => ({ ...prev, references: true }));
      const { data, error } = await supabase
        .from('document_references')
        .select('*')
        .eq('client_id', clientId)
        .order('group_name');

      if (error) {
        if (error.message.includes("Failed to fetch")) {
          setConnectionError(true);
          console.warn("Using default references due to connection error");
        } else if (error.code !== '42P01') {
          console.error("Erro ao carregar referências:", error);
          toast.error("Erro ao carregar referências de documentos");
        }
        setReferences(defaultReferences as DocumentReference[]);
      } else {
        setReferences(data?.length ? data : defaultReferences as DocumentReference[]);
      }
    } catch (error) {
      console.error("Erro ao buscar referências:", error);
      setReferences(defaultReferences as DocumentReference[]);
      setConnectionError(true);
    } finally {
      setIsLoadingReferences(false);
    }
  };

  const fetchUsers = async () => {
    if (fetchAttempted.users) return;
    
    setIsLoadingUsers(true);
    try {
      setFetchAttempted(prev => ({ ...prev, users: true }));
      const { data, error } = await supabase
        .from('users_auth')
        .select('id, username, role')
        .eq('active', true)
        .eq('client_id', clientId)
        .order('username');

      if (error) {
        if (error.message.includes("Failed to fetch")) {
          setConnectionError(true);
          console.warn("Could not load users due to connection error");
        } else {
          console.error("Erro ao carregar usuários:", error);
          toast.error("Erro ao carregar usuários");
        }
        setUsers([]);
      } else {
        const formattedUsers = data && Array.isArray(data) 
          ? data
              .filter(user => user && typeof user === 'object' && 'id' in user)
              .map(user => ({
                id: user.id,
                username: user.username || 'Usuário sem nome',
                role: user.role
              }))
          : [];
        
        console.log("Usuários carregados:", formattedUsers);
        setUsers(formattedUsers);
      }
    } catch (error) {
      console.error("Erro ao buscar usuários:", error);
      setUsers([]);
      setConnectionError(true);
    } finally {
      setIsLoadingUsers(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      department: "",
      reference: "",
      needsReview: "no",
      reviewPeriod: "",
      author: "",
      reviewers: [],
      approvers: [],
      file: null,
      applicable_standards: ['ISO_9001'],
      document_category: 'quality',
      document_type_specific: 'operational_procedure',
      is_external_document: false,
      environmental_fields: {},
      safety_fields: {},
      target_audience: [],
      training_required: false,
      template_id: undefined,
      specialized_approvers: [],
    });
    setFetchAttempted({
      departments: false,
      references: false,
      users: false,
      docNumber: false,
      documentTypes: false
    });
  };

  const clearFetchFlags = () => {
    setFetchAttempted({
      departments: false,
      references: false,
      users: false,
      docNumber: false,
      documentTypes: false
    });
  };

  return {
    formData,
    setFormData,
    departments,
    references,
    users,
    documentTypes,
    isLoadingDepartments,
    isLoadingReferences,
    isLoadingUsers,
    isLoadingDocumentTypes,
    nextDocNumber,
    documentCode,
    connectionError,
    fetchNextDocumentNumber,
    fetchDepartments,
    fetchReferences,
    fetchUsers,
    fetchDocumentTypes,
    resetForm,
    clearFetchFlags
  };
};
