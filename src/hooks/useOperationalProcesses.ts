import { useState, useEffect } from "react";
import { Process, Execution, ProcessStats, ExecutionFilters, ExecutionStatus, ProcessStatus, ProcessExecution } from "@/types/operational-processes";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

// Interface simples para KPIs
interface ProcessKPI {
  id: string;
  processId: string;
  name: string;
  description: string;
  target: number;
  unit: string;
  frequency: string;
  currentValue?: number;
  status?: "conforme" | "alerta" | "nao_conforme";
  lastMeasuredAt?: string;
}

// Interface simples para melhorias
interface ProcessImprovement {
  id: string;
  processId: string;
  title: string;
  description: string;
  type: "plan" | "do" | "check" | "act";
  status: "pending" | "in-progress" | "completed" | "verified";
  responsible: string;
  createdAt: string;
  completedAt?: string;
  verifiedAt?: string;
  results?: string;
}

// Convert any Json array field safely to string[]
function safeStringArray(arr: any): string[] {
  if (!Array.isArray(arr)) return [];
  // If the array element is a string, keep it, else toString.
  return arr.map((v) => typeof v === "string" ? v : v?.toString?.() ?? "");
}

export const useOperationalProcesses = () => {
  const [processes, setProcesses] = useState<Process[]>([]);
  const [executions, setExecutions] = useState<Execution[]>([]);
  const [kpis, setKpis] = useState<ProcessKPI[]>([]);
  const [improvements, setImprovements] = useState<ProcessImprovement[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [isAiLoading, setIsAiLoading] = useState(false);

  const categories = [
    "Operacional", "Administrativo", "Financeiro", "Produção", "Qualidade", "RH", "Vendas", "Suporte", "TI"
  ];

  useEffect(() => {
    fetchProcesses();
    fetchExecutions();
    fetchKpis();
    fetchImprovements();
  }, []);

  const fetchProcesses = async () => {
    setIsLoading(true);
    setError("");
    try {
      // Buscar processos sem JOIN para evitar problemas de foreign key
      const { data, error } = await supabase
        .from('operational_processes')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Buscar dados dos usuários separadamente se necessário
      const ownerIds = [...new Set((data || []).map(item => item.owner_id).filter(Boolean))];
      let ownersMap = new Map();
      
      if (ownerIds.length > 0) {
        const { data: ownersData } = await supabase
          .from('users_auth')
          .select('id, username, email, role')
          .in('id', ownerIds);
        
        if (ownersData) {
          ownersMap = new Map(ownersData.map(user => [user.id, user]));
        }
      }

      // Mapear dados de forma mais robusta
      const processesData: Process[] = (data || []).map((item: any) => {
        const owner = item.owner_id ? ownersMap.get(item.owner_id) : null;
        
        return {
          id: item.id,
          title: item.title || '',
          name: item.name || item.title || '',
          code: item.code || '',
          description: item.description || '',
          category: item.category || '',
          responsible: item.responsible || '',
          owner: owner || item.responsible || '',
          status: item.status as ProcessStatus,
          created_at: item.created_at,
          updated_at: item.updated_at,
          createdAt: item.created_at,
          updatedAt: item.updated_at,
          content: item.content || "",
          objective: item.objective || "",
          scope: item.scope || "",
          activities: item.activities || "",
          controls: item.controls || "",
          metrics: item.metrics || "",
          resources: item.resources || "",
          inputs: safeStringArray(item.inputs),
          outputs: safeStringArray(item.outputs),
          risks: safeStringArray(item.risks),
          opportunities: safeStringArray(item.opportunities),
          related_processes: safeStringArray(item.related_processes),
          related_documents: safeStringArray(item.related_documents)
        };
      });
      
      setProcesses(processesData);
    } catch (err: any) {
      console.error("Error fetching processes:", err);
      setError(err.message || "Erro ao buscar processos");
      toast.error("Erro ao carregar processos");
    } finally {
      setIsLoading(false);
    }
  };

  const fetchExecutions = async () => {
    setIsLoading(true);
    setError("");
    try {
      // Buscar execuções sem JOIN complexo
      const { data, error } = await supabase
        .from('process_executions')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Buscar dados dos processos separadamente
      const processIds = [...new Set((data || []).map(item => item.process_id).filter(Boolean))];
      let processesMap = new Map();
      
      if (processIds.length > 0) {
        const { data: processesData } = await supabase
          .from('operational_processes')
          .select('id, title, name')
          .in('id', processIds);
        
        if (processesData) {
          processesMap = new Map(processesData.map(process => [process.id, process]));
        }
      }

      // Buscar dados dos usuários separadamente
      const userIds = [...new Set((data || []).map(item => item.executed_by).filter(Boolean))];
      let usersMap = new Map();
      
      if (userIds.length > 0) {
        const { data: usersData } = await supabase
          .from('users_auth')
          .select('id, username, email')
          .in('id', userIds);
        
        if (usersData) {
          usersMap = new Map(usersData.map(user => [user.id, user]));
        }
      }

      const executionsData: Execution[] = (data || []).map((item: any) => {
        const process = item.process_id ? processesMap.get(item.process_id) : null;
        const user = item.executed_by ? usersMap.get(item.executed_by) : null;
        
        return {
          id: item.id,
          process_id: item.process_id,
          process_title: process?.title || process?.name || "",
          executed_by: user?.username || item.responsible || "",
          responsible: item.responsible || "",
          started_at: item.start_date || "",
          completed_at: item.end_date,
          plannedStartDate: item.planned_start_date,
          plannedEndDate: item.planned_end_date,
          status: item.status as ExecutionStatus,
          notes: item.notes || ""
        };
      });
      
      setExecutions(executionsData);
    } catch (err: any) {
      console.error("Error fetching executions:", err);
      setError(err.message || "Erro ao buscar execuções");
      toast.error("Erro ao carregar execuções");
    } finally {
      setIsLoading(false);
    }
  };

  const fetchKpis = async () => {
    try {
      const { data, error } = await supabase
        .from('process_kpis')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      const kpisData: ProcessKPI[] = data?.map(item => ({
        id: item.id,
        processId: item.process_id,
        name: item.name,
        description: item.description,
        target: item.target,
        unit: item.unit,
        frequency: item.frequency,
        currentValue: item.current_value,
        status: item.status as "conforme" | "alerta" | "nao_conforme",
        lastMeasuredAt: item.last_measured_at
      })) || [];

      setKpis(kpisData);
    } catch (err: any) {
      console.error("Error fetching KPIs:", err);
      toast.error("Erro ao carregar KPIs");
    }
  };

  const fetchImprovements = async () => {
    try {
      const { data, error } = await supabase
        .from('process_improvements')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      const improvementsData: ProcessImprovement[] = data?.map(item => ({
        id: item.id,
        processId: item.process_id,
        title: item.title,
        description: item.description,
        type: item.type as "plan" | "do" | "check" | "act",
        status: item.status as "pending" | "in-progress" | "completed" | "verified",
        responsible: item.responsible,
        createdAt: item.created_at,
        completedAt: item.completed_at,
        verifiedAt: item.verified_at,
        results: item.results
      })) || [];

      setImprovements(improvementsData);
    } catch (err: any) {
      console.error("Error fetching improvements:", err);
      toast.error("Erro ao carregar melhorias");
    }
  };

  const createProcess = async (processData: Omit<Process, 'id' | 'created_at' | 'updated_at'>) => {
    setIsLoading(true);
    setError("");
    try {
      // Only pass properties that the DB table expects (ignore content, aiSummary).
      const insertData: any = {
        title: processData.title,
        name: processData.name || processData.title,
        code: processData.code,
        description: processData.description,
        category: processData.category,
        responsible: processData.responsible,
        status: processData.status,
        objective: processData.objective,
        scope: processData.scope,
        inputs: processData.inputs,
        outputs: processData.outputs,
        activities: processData.activities,
        controls: processData.controls,
        metrics: processData.metrics,
        resources: processData.resources,
        risks: processData.risks,
        opportunities: processData.opportunities,
        related_processes: processData.related_processes,
        related_documents: processData.related_documents
      };

      const { data, error } = await supabase
        .from('operational_processes')
        .insert([insertData])
        .select()
        .single();

      if (error) throw error;

      await fetchProcesses();
      toast.success("Processo criado com sucesso!");
      return data;
    } catch (err: any) {
      console.error("Error creating process:", err);
      setError(err.message || "Erro ao criar processo");
      toast.error("Erro ao criar processo.");
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const updateProcess = async (id: string, processData: Partial<Process>) => {
    setIsLoading(true);
    setError("");
    try {
      const updatePayload: any = {
        title: processData.title,
        name: processData.name,
        code: processData.code,
        description: processData.description,
        category: processData.category,
        responsible: processData.responsible,
        status: processData.status,
        objective: processData.objective,
        scope: processData.scope,
        inputs: processData.inputs,
        outputs: processData.outputs,
        activities: processData.activities,
        controls: processData.controls,
        metrics: processData.metrics,
        resources: processData.resources,
        risks: processData.risks,
        opportunities: processData.opportunities,
        related_processes: processData.related_processes,
        related_documents: processData.related_documents
      };
      const { data, error } = await supabase
        .from('operational_processes')
        .update(updatePayload)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      await fetchProcesses();
      toast.success("Processo atualizado com sucesso!");
      return data;
    } catch (err: any) {
      console.error("Error updating process:", err);
      setError(err.message || "Erro ao atualizar processo");
      toast.error("Erro ao atualizar processo.");
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const deleteProcess = async (id: string) => {
    setIsLoading(true);
    setError("");
    try {
      const { error } = await supabase
        .from('operational_processes')
        .delete()
        .eq('id', id);

      if (error) throw error;

      await fetchProcesses();
      toast.success("Processo excluído com sucesso!");
    } catch (err: any) {
      console.error("Error deleting process:", err);
      setError(err.message || "Erro ao excluir processo");
      toast.error("Erro ao excluir processo.");
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const createExecution = async (executionData: Omit<Execution, 'id'>) => {
    setIsLoading(true);
    setError("");
    try {
      const insertData: any = {
        process_id: executionData.process_id,
        executed_by: executionData.executed_by,
        status: executionData.status,
        planned_start_date: executionData.plannedStartDate,
        planned_end_date: executionData.plannedEndDate,
        start_date: executionData.started_at,
        end_date: executionData.completed_at,
        notes: executionData.notes
      };
      const { data, error } = await supabase
        .from('process_executions')
        .insert([insertData])
        .select()
        .single();

      if (error) throw error;

      await fetchExecutions();
      toast.success("Execução criada com sucesso!");
      return data;
    } catch (err: any) {
      console.error("Error creating execution:", err);
      setError(err.message || "Erro ao criar execução");
      toast.error("Erro ao criar execução.");
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const updateExecution = async (id: string, executionData: Partial<Execution>) => {
    setIsLoading(true);
    setError("");
    try {
      const updatePayload: any = {
        status: executionData.status,
        planned_start_date: executionData.plannedStartDate,
        planned_end_date: executionData.plannedEndDate,
        start_date: executionData.started_at,
        end_date: executionData.completed_at,
        notes: executionData.notes
      };
      const { data, error } = await supabase
        .from('process_executions')
        .update(updatePayload)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      await fetchExecutions();
      toast.success("Execução atualizada com sucesso!");
      return data;
    } catch (err: any) {
      console.error("Error updating execution:", err);
      setError(err.message || "Erro ao atualizar execução");
      toast.error("Erro ao atualizar execução.");
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const createKPI = async (kpiData: Omit<ProcessKPI, 'id'>) => {
    try {
      const { data, error } = await supabase
        .from('process_kpis')
        .insert([{
          process_id: kpiData.processId,
          name: kpiData.name,
          description: kpiData.description,
          target: kpiData.target,
          unit: kpiData.unit,
          frequency: kpiData.frequency,
          current_value: kpiData.currentValue,
          status: kpiData.status,
          last_measured_at: kpiData.lastMeasuredAt
        }])
        .select()
        .single();

      if (error) throw error;

      await fetchKpis();
      toast.success("KPI criado com sucesso!");
      return data;
    } catch (err: any) {
      console.error("Error creating KPI:", err);
      toast.error("Erro ao criar KPI.");
      throw err;
    }
  };

  const createImprovement = async (improvementData: Omit<ProcessImprovement, 'id'>) => {
    try {
      const { data, error } = await supabase
        .from('process_improvements')
        .insert([{
          process_id: improvementData.processId,
          title: improvementData.title,
          description: improvementData.description,
          type: improvementData.type,
          status: improvementData.status,
          responsible: improvementData.responsible,
          results: improvementData.results,
          completed_at: improvementData.completedAt,
          verified_at: improvementData.verifiedAt
        }])
        .select()
        .single();

      if (error) throw error;

      await fetchImprovements();
      toast.success("Melhoria criada com sucesso!");
      return data;
    } catch (err: any) {
      console.error("Error creating improvement:", err);
      toast.error("Erro ao criar melhoria.");
      throw err;
    }
  };

  const generateAISummary = async (processDescription: string) => {
    setIsAiLoading(true);
    setError("");
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      const aiSummary = `Resumo gerado por IA para: ${processDescription}`;
      toast.success("Resumo gerado com sucesso!");
      return aiSummary;
    } catch (err: any) {
      console.error("Error generating AI summary:", err);
      setError(err.message || "Erro ao gerar resumo da IA");
      toast.error("Erro ao gerar resumo da IA.");
      return null;
    } finally {
      setIsAiLoading(false);
    }
  };

  const searchExecutions = (filters: ExecutionFilters) => {
    let filteredExecutions = [...executions];

    if (filters.processId) {
      filteredExecutions = filteredExecutions.filter(
        execution => execution.process_id === filters.processId
      );
    }

    if (filters.status && filters.status !== "all") {
      filteredExecutions = filteredExecutions.filter(
        execution => execution.status === filters.status
      );
    }

    return filteredExecutions;
  };

  const getProcess = (id: string): Process | undefined => {
    return processes.find(process => process.id === id);
  };

  const getProcessById = (id: string): Process | undefined => {
    return processes.find(process => process.id === id);
  };

  const getExecutionById = (id: string): ProcessExecution | undefined => {
    return executions.find(execution => execution.id === id) as ProcessExecution | undefined;
  };

  const saveExecution = async (execution: any): Promise<boolean> => {
    try {
      if (execution.id && executions.find(e => e.id === execution.id)) {
        // Mapear campos para o formato correto
        const updateData: Partial<Execution> = {
          status: execution.status,
          plannedStartDate: execution.plannedStartDate,
          plannedEndDate: execution.plannedEndDate,
          started_at: execution.startDate || execution.started_at,
          completed_at: execution.endDate || execution.completed_at,
          notes: execution.notes
        };
        await updateExecution(execution.id, updateData);
      } else {
        // Mapear campos para o formato correto
        const createData: Omit<Execution, 'id'> = {
          process_id: execution.processId || execution.process_id,
          process_title: execution.processName || execution.process_title,
          executed_by: typeof execution.responsible === 'string' ? execution.responsible : execution.executed_by,
          started_at: execution.startDate || execution.started_at,
          completed_at: execution.endDate || execution.completed_at,
          status: execution.status,
          notes: execution.notes,
          plannedStartDate: execution.plannedStartDate,
          plannedEndDate: execution.plannedEndDate
        };
        await createExecution(createData);
      }
      return true;
    } catch (err: any) {
      console.error("Error saving execution:", err);
      return false;
    }
  };

  const getStats = (): ProcessStats => {
    const totalProcesses = processes.length;
    const activeProcesses = processes.filter(p => p.status === "active").length;
    const completedExecutions = executions.filter(e => e.status === "completed").length;
    const plannedExecutions = executions.filter(e => e.status === "planned").length;
    const successRate = totalProcesses > 0 ? (completedExecutions / totalProcesses) * 100 : 0;

    return {
      totalProcesses,
      activeProcesses,
      completedExecutions,
      plannedExecutions,
      successRate,
    };
  };

  return {
    processes,
    executions,
    kpis,
    improvements,
    isLoading,
    error,
    isAiLoading,
    fetchProcesses,
    fetchExecutions,
    fetchKpis,
    fetchImprovements,
    createProcess,
    updateProcess,
    deleteProcess,
    generateAISummary,
    createExecution,
    updateExecution,
    createKPI,
    createImprovement,
    searchExecutions,
    getProcess,
    getProcessById,
    getExecutionById,
    saveExecution,
    categories,
    getStats,
  };
};
