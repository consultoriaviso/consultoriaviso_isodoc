export interface Database {
  public: {
    Tables: {
      users_auth: {
        Row: {
          id: string;
          username: string;
          email: string;
          password_hash: string;
          role: 'master' | 'admin' | 'registrador' | 'responsavel' | 'seguidor' | 'visualizador';
          active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          username: string;
          email: string;
          password_hash: string;
          role: 'master' | 'admin' | 'registrador' | 'responsavel' | 'seguidor' | 'visualizador';
          active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          username?: string;
          email?: string;
          password_hash?: string;
          role?: 'master' | 'admin' | 'registrador' | 'responsavel' | 'seguidor' | 'visualizador';
          active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      
      sessions: {
        Row: {
          id: string;
          user_id: string;
          token: string;
          expires_at: string;
          ip_address?: string;
          user_agent?: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          token: string;
          expires_at: string;
          ip_address?: string;
          user_agent?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          token?: string;
          expires_at?: string;
          ip_address?: string;
          user_agent?: string;
          created_at?: string;
        };
      };
      
      login_attempts: {
        Row: {
          id: string;
          email: string;
          successful: boolean;
          ip_address?: string;
          user_agent?: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          email: string;
          successful: boolean;
          ip_address?: string;
          user_agent?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          successful?: boolean;
          ip_address?: string;
          user_agent?: string;
          created_at?: string;
        };
      };
      
      user_permissions: {
        Row: {
          id: string;
          user_id: string;
          module_key: string;
          access: 'none' | 'view' | 'edit';
          elaborador: boolean;
          revisor: boolean;
          aprovador: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          module_key: string;
          access: 'none' | 'view' | 'edit';
          elaborador: boolean;
          revisor: boolean;
          aprovador: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          module_key?: string;
          access?: 'none' | 'view' | 'edit';
          elaborador?: boolean;
          revisor?: boolean;
          aprovador?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      
      deletion_log: {
        Row: {
          id: string;
          user_id: string;
          table_name: string;
          record_id: string;
          record_data: any;
          reason: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          table_name: string;
          record_id: string;
          record_data: any;
          reason: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          table_name?: string;
          record_id?: string;
          record_data?: any;
          reason?: string;
          created_at?: string;
        };
      };

      operational_processes: {
        Row: {
          id: string;
          title: string;
          name: string;
          code: string;
          description: string;
          category: string;
          owner_id?: string;
          responsible?: string;
          status: 'draft' | 'active' | 'archived' | 'inactive';
          objective?: string;
          scope?: string;
          inputs?: any[];
          outputs?: any[];
          activities?: string;
          controls?: string;
          metrics?: string;
          resources?: string;
          risks?: any[];
          opportunities?: any[];
          related_processes?: any[];
          related_documents?: any[];
          content?: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          name: string;
          code: string;
          description: string;
          category: string;
          owner_id?: string;
          responsible?: string;
          status?: 'draft' | 'active' | 'archived' | 'inactive';
          objective?: string;
          scope?: string;
          inputs?: any[];
          outputs?: any[];
          activities?: string;
          controls?: string;
          metrics?: string;
          resources?: string;
          risks?: any[];
          opportunities?: any[];
          related_processes?: any[];
          related_documents?: any[];
          content?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          name?: string;
          code?: string;
          description?: string;
          category?: string;
          owner_id?: string;
          responsible?: string;
          status?: 'draft' | 'active' | 'archived' | 'inactive';
          objective?: string;
          scope?: string;
          inputs?: any[];
          outputs?: any[];
          activities?: string;
          controls?: string;
          metrics?: string;
          resources?: string;
          risks?: any[];
          opportunities?: any[];
          related_processes?: any[];
          related_documents?: any[];
          content?: string;
          created_at?: string;
          updated_at?: string;
        };
      };

      process_executions: {
        Row: {
          id: string;
          process_id: string;
          executed_by_id?: string;
          executed_by: string;
          status: 'planned' | 'in-progress' | 'completed' | 'delayed' | 'failed' | 'cancelled';
          planned_start_date?: string;
          planned_end_date?: string;
          started_at?: string;
          completed_at?: string;
          notes?: string;
          results?: string;
          deviations?: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          process_id: string;
          executed_by_id?: string;
          executed_by: string;
          status?: 'planned' | 'in-progress' | 'completed' | 'delayed' | 'failed' | 'cancelled';
          planned_start_date?: string;
          planned_end_date?: string;
          started_at?: string;
          completed_at?: string;
          notes?: string;
          results?: string;
          deviations?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          process_id?: string;
          executed_by_id?: string;
          executed_by?: string;
          status?: 'planned' | 'in-progress' | 'completed' | 'delayed' | 'failed' | 'cancelled';
          planned_start_date?: string;
          planned_end_date?: string;
          started_at?: string;
          completed_at?: string;
          notes?: string;
          results?: string;
          deviations?: string;
          created_at?: string;
          updated_at?: string;
        };
      };

      process_kpis: {
        Row: {
          id: string;
          process_id: string;
          name: string;
          description?: string;
          target: number;
          unit: string;
          frequency: 'diario' | 'semanal' | 'mensal' | 'trimestral' | 'semestral' | 'anual';
          current_value?: number;
          status?: 'conforme' | 'alerta' | 'nao_conforme';
          last_measured_at?: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          process_id: string;
          name: string;
          description?: string;
          target: number;
          unit: string;
          frequency: 'diario' | 'semanal' | 'mensal' | 'trimestral' | 'semestral' | 'anual';
          current_value?: number;
          status?: 'conforme' | 'alerta' | 'nao_conforme';
          last_measured_at?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          process_id?: string;
          name?: string;
          description?: string;
          target?: number;
          unit?: string;
          frequency?: 'diario' | 'semanal' | 'mensal' | 'trimestral' | 'semestral' | 'anual';
          current_value?: number;
          status?: 'conforme' | 'alerta' | 'nao_conforme';
          last_measured_at?: string;
          created_at?: string;
          updated_at?: string;
        };
      };

      process_improvements: {
        Row: {
          id: string;
          process_id: string;
          title: string;
          description: string;
          type: 'plan' | 'do' | 'check' | 'act';
          status: 'pending' | 'in-progress' | 'completed' | 'verified';
          responsible_id?: string;
          responsible: string;
          results?: string;
          created_at: string;
          completed_at?: string;
          verified_at?: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          process_id: string;
          title: string;
          description: string;
          type: 'plan' | 'do' | 'check' | 'act';
          status?: 'pending' | 'in-progress' | 'completed' | 'verified';
          responsible_id?: string;
          responsible: string;
          results?: string;
          created_at?: string;
          completed_at?: string;
          verified_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          process_id?: string;
          title?: string;
          description?: string;
          type?: 'plan' | 'do' | 'check' | 'act';
          status?: 'pending' | 'in-progress' | 'completed' | 'verified';
          responsible_id?: string;
          responsible?: string;
          results?: string;
          created_at?: string;
          completed_at?: string;
          verified_at?: string;
          updated_at?: string;
        };
      };

      process_relations: {
        Row: {
          id: string;
          source_process_id: string;
          target_process_id: string;
          relation_type: 'input' | 'output' | 'dependency' | 'sequence';
          description?: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          source_process_id: string;
          target_process_id: string;
          relation_type: 'input' | 'output' | 'dependency' | 'sequence';
          description?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          source_process_id?: string;
          target_process_id?: string;
          relation_type?: 'input' | 'output' | 'dependency' | 'sequence';
          description?: string;
          created_at?: string;
        };
      };

      process_documents: {
        Row: {
          id: string;
          process_id: string;
          document_name: string;
          document_type: string;
          document_url?: string;
          description?: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          process_id: string;
          document_name: string;
          document_type: string;
          document_url?: string;
          description?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          process_id?: string;
          document_name?: string;
          document_type?: string;
          document_url?: string;
          description?: string;
          created_at?: string;
        };
      };
    };
    
    Functions: {
      get_users: {
        Args: Record<string, never>;
        Returns: {
          id: string;
          username: string;
          email: string;
          role: 'master' | 'admin' | 'registrador' | 'responsavel' | 'seguidor' | 'visualizador';
          active: boolean;
          created_at: string;
          updated_at: string;
        }[];
      };
      
      get_user_permissions: {
        Args: { user_id_param: string };
        Returns: {
          id: string;
          user_id: string;
          module_key: string;
          access: 'none' | 'view' | 'edit';
          elaborador: boolean;
          revisor: boolean;
          aprovador: boolean;
          created_at: string;
          updated_at: string;
        }[];
      };
      
      get_deletion_logs: {
        Args: Record<string, never>;
        Returns: {
          id: string;
          user_id: string;
          table_name: string;
          record_id: string;
          record_data: any;
          reason: string;
          created_at: string;
          users_auth?: {
            username: string;
            email: string;
          };
        }[];
      };
      
      update_user_permission: {
        Args: {
          user_id_param: string;
          module_key_param: string;
          access_param: 'none' | 'view' | 'edit';
          elaborador_param: boolean;
          revisor_param: boolean;
          aprovador_param: boolean;
        };
        Returns: {
          success: boolean;
          message: string;
        };
      };
      
      log_login_attempt: {
        Args: {
          email_param: string;
          successful_param: boolean;
          ip_address_param: string;
          user_agent_param: string;
        };
        Returns: {
          success: boolean;
          message: string;
        };
      };
      
      check_login_attempts: {
        Args: {
          email_param: string;
          lockout_minutes: number;
        };
        Returns: {
          count: number;
          locked: boolean;
        };
      };
      
      create_session: {
        Args: {
          user_id_param: string;
          token_param: string;
          expires_at_param: string;
          ip_address_param: string;
          user_agent_param: string;
        };
        Returns: {
          id: string;
          success: boolean;
          message: string;
        };
      };
      
      verify_user_credentials: {
        Args: {
          email_param: string;
          password_hash_param: string;
        };
        Returns: {
          success: boolean;
          user_id?: string;
          username?: string;
          email?: string;
          role?: 'master' | 'admin' | 'registrador' | 'responsavel' | 'seguidor' | 'visualizador';
          message?: string;
        };
      };
      
      verify_session_token: {
        Args: {
          token_param: string;
        };
        Returns: {
          success: boolean;
          session_id?: string;
          user_id?: string;
          username?: string;
          email?: string;
          role?: 'master' | 'admin' | 'registrador' | 'responsavel' | 'seguidor' | 'visualizador';
          expires_at?: string;
          permissions?: Record<string, {
            access: 'none' | 'view' | 'edit';
            roles: {
              elaborador: boolean;
              revisor: boolean;
              aprovador: boolean;
            };
          }>;
          message?: string;
        };
      };
      
      delete_user_with_log: {
        Args: {
          user_id_param: string;
          reason_param: string;
          deleted_by_param: string;
        };
        Returns: {
          success: boolean;
          message: string;
        };
      };
    };
  };
}
