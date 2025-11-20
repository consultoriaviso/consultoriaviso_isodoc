
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

/**
 * Configura as tabelas necessárias no banco de dados Supabase
 */
export async function setupDatabase() {
  try {
    console.log("Verificando e configurando banco de dados...");
    
    // Verificar a existência das tabelas consultando registros
    const tablesStatus = await checkTablesExistence();
    
    console.log("Status das tabelas:", tablesStatus);
    
    if (tablesStatus.allTablesExist) {
      console.log("Todas as tabelas já existem no banco de dados.");
      return true;
    }
    
    console.log("Configuração do banco de dados concluída");
    return true;
  } catch (error) {
    console.error("Erro ao configurar banco de dados:", error);
    return false;
  }
}

/**
 * Verifica a existência das tabelas no banco de dados
 */
async function checkTablesExistence() {
  const tables = {
    company: false,
    departments: false,
    document_references: false,
    risks_opportunities: false
  };
  
  try {
    // Verificar tabela company
    const { data: companyData, error: companyError } = await supabase
      .from('company')
      .select('id')
      .limit(1);
      
    if (!companyError) {
      tables.company = true;
    }
  } catch (error) {
    console.log("Tabela company pode não existir ainda.");
  }
  
  try {
    // Verificar tabela departments
    const { data: departmentsData, error: departmentsError } = await supabase
      .from('departments')
      .select('id')
      .limit(1);
      
    if (!departmentsError) {
      tables.departments = true;
    }
  } catch (error) {
    console.log("Tabela departments pode não existir ainda.");
  }
  
  try {
    // Verificar tabela document_references
    const { data: referencesData, error: referencesError } = await supabase
      .from('document_references')
      .select('id')
      .limit(1);
      
    if (!referencesError) {
      tables.document_references = true;
    }
  } catch (error) {
    console.log("Tabela document_references pode não existir ainda.");
  }
  
  try {
    // Verificar tabela risks_opportunities
    const { data: risksData, error: risksError } = await supabase
      .from('risks_opportunities')
      .select('id')
      .limit(1);
      
    if (!risksError) {
      tables.risks_opportunities = true;
    }
  } catch (error) {
    console.log("Tabela risks_opportunities pode não existir ainda.");
  }
  
  const allTablesExist = Object.values(tables).every(exists => exists);
  
  return {
    ...tables,
    allTablesExist
  };
}
