export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instanciate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "12.2.3 (519615d)"
  }
  public: {
    Tables: {
      assessment_criteria: {
        Row: {
          additional_factors: Json | null
          created_at: string | null
          id: string
          impact_scale: Json
          matrix_colors: Json | null
          probability_scale: Json
          standard: string
          updated_at: string | null
        }
        Insert: {
          additional_factors?: Json | null
          created_at?: string | null
          id?: string
          impact_scale?: Json
          matrix_colors?: Json | null
          probability_scale?: Json
          standard: string
          updated_at?: string | null
        }
        Update: {
          additional_factors?: Json | null
          created_at?: string | null
          id?: string
          impact_scale?: Json
          matrix_colors?: Json | null
          probability_scale?: Json
          standard?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      calibration_frequencies: {
        Row: {
          applicable_standard: string
          created_at: string | null
          equipment_category: string
          frequency_days: number
          id: string
          legal_requirement: string | null
          notes: string | null
        }
        Insert: {
          applicable_standard: string
          created_at?: string | null
          equipment_category: string
          frequency_days: number
          id?: string
          legal_requirement?: string | null
          notes?: string | null
        }
        Update: {
          applicable_standard?: string
          created_at?: string | null
          equipment_category?: string
          frequency_days?: number
          id?: string
          legal_requirement?: string | null
          notes?: string | null
        }
        Relationships: []
      }
      calibration_standards: {
        Row: {
          applicable_standard: string
          category: string
          certification_body: string | null
          created_at: string | null
          description: string | null
          id: string
          standard_name: string
          traceability_chain: string | null
          validity_period: number | null
        }
        Insert: {
          applicable_standard: string
          category: string
          certification_body?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          standard_name: string
          traceability_chain?: string | null
          validity_period?: number | null
        }
        Update: {
          applicable_standard?: string
          category?: string
          certification_body?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          standard_name?: string
          traceability_chain?: string | null
          validity_period?: number | null
        }
        Relationships: []
      }
      calibrations: {
        Row: {
          applicable_standard: string | null
          certificate_url: string | null
          created_at: string | null
          environmental_conditions: Json | null
          equipment_id: string
          evidence_urls: string[] | null
          execution_date: string | null
          humidity: string | null
          id: string
          legal_requirement_ref: string | null
          maintenance_notes: string | null
          planned_date: string | null
          reference_standard: string | null
          responsible_id: string | null
          result: string | null
          safety_conditions: Json | null
          status_post_calibration: string | null
          temperature: string | null
          type: string | null
          validation_date: string | null
          validation_responsible_id: string | null
        }
        Insert: {
          applicable_standard?: string | null
          certificate_url?: string | null
          created_at?: string | null
          environmental_conditions?: Json | null
          equipment_id: string
          evidence_urls?: string[] | null
          execution_date?: string | null
          humidity?: string | null
          id?: string
          legal_requirement_ref?: string | null
          maintenance_notes?: string | null
          planned_date?: string | null
          reference_standard?: string | null
          responsible_id?: string | null
          result?: string | null
          safety_conditions?: Json | null
          status_post_calibration?: string | null
          temperature?: string | null
          type?: string | null
          validation_date?: string | null
          validation_responsible_id?: string | null
        }
        Update: {
          applicable_standard?: string | null
          certificate_url?: string | null
          created_at?: string | null
          environmental_conditions?: Json | null
          equipment_id?: string
          evidence_urls?: string[] | null
          execution_date?: string | null
          humidity?: string | null
          id?: string
          legal_requirement_ref?: string | null
          maintenance_notes?: string | null
          planned_date?: string | null
          reference_standard?: string | null
          responsible_id?: string | null
          result?: string | null
          safety_conditions?: Json | null
          status_post_calibration?: string | null
          temperature?: string | null
          type?: string | null
          validation_date?: string | null
          validation_responsible_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "calibrations_equipment_id_fkey"
            columns: ["equipment_id"]
            isOneToOne: false
            referencedRelation: "equipment"
            referencedColumns: ["id"]
          },
        ]
      }
      change_approvers: {
        Row: {
          approval_date: string | null
          approved: boolean | null
          change_request_id: string | null
          created_at: string | null
          id: string
          role: string
          user_id: string
          user_name: string | null
        }
        Insert: {
          approval_date?: string | null
          approved?: boolean | null
          change_request_id?: string | null
          created_at?: string | null
          id?: string
          role: string
          user_id: string
          user_name?: string | null
        }
        Update: {
          approval_date?: string | null
          approved?: boolean | null
          change_request_id?: string | null
          created_at?: string | null
          id?: string
          role?: string
          user_id?: string
          user_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "change_approvers_change_request_id_fkey"
            columns: ["change_request_id"]
            isOneToOne: false
            referencedRelation: "change_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      change_requests: {
        Row: {
          action_plan: string | null
          ai_summary: string | null
          applicable_standards: string[] | null
          approval_date: string | null
          attachments: Json | null
          change_type: string | null
          closure_actions_implemented: boolean | null
          closure_details: string | null
          closure_difficulties: boolean | null
          code: string
          company_id: string | null
          created_at: string | null
          created_date: string | null
          description: string
          environmental_assessment: Json | null
          estimated_costs: number | null
          estimated_time_unit: string | null
          estimated_time_value: number | null
          evidences: Json | null
          history: Json | null
          id: string
          implementation_date: string | null
          intended_outcome: string
          operational_impact: string | null
          organization_id: string | null
          proposer_id: string
          proposer_name: string | null
          quality_assessment: Json | null
          reason: string
          related_ncs: string[] | null
          resources: string | null
          risks: string[] | null
          safety_assessment: Json | null
          specialized_approvers: Json | null
          stakeholders_impact: string | null
          status: string | null
          template_type: string | null
          title: string
          traceability: string | null
          updated_at: string | null
        }
        Insert: {
          action_plan?: string | null
          ai_summary?: string | null
          applicable_standards?: string[] | null
          approval_date?: string | null
          attachments?: Json | null
          change_type?: string | null
          closure_actions_implemented?: boolean | null
          closure_details?: string | null
          closure_difficulties?: boolean | null
          code: string
          company_id?: string | null
          created_at?: string | null
          created_date?: string | null
          description: string
          environmental_assessment?: Json | null
          estimated_costs?: number | null
          estimated_time_unit?: string | null
          estimated_time_value?: number | null
          evidences?: Json | null
          history?: Json | null
          id?: string
          implementation_date?: string | null
          intended_outcome: string
          operational_impact?: string | null
          organization_id?: string | null
          proposer_id: string
          proposer_name?: string | null
          quality_assessment?: Json | null
          reason: string
          related_ncs?: string[] | null
          resources?: string | null
          risks?: string[] | null
          safety_assessment?: Json | null
          specialized_approvers?: Json | null
          stakeholders_impact?: string | null
          status?: string | null
          template_type?: string | null
          title: string
          traceability?: string | null
          updated_at?: string | null
        }
        Update: {
          action_plan?: string | null
          ai_summary?: string | null
          applicable_standards?: string[] | null
          approval_date?: string | null
          attachments?: Json | null
          change_type?: string | null
          closure_actions_implemented?: boolean | null
          closure_details?: string | null
          closure_difficulties?: boolean | null
          code?: string
          company_id?: string | null
          created_at?: string | null
          created_date?: string | null
          description?: string
          environmental_assessment?: Json | null
          estimated_costs?: number | null
          estimated_time_unit?: string | null
          estimated_time_value?: number | null
          evidences?: Json | null
          history?: Json | null
          id?: string
          implementation_date?: string | null
          intended_outcome?: string
          operational_impact?: string | null
          organization_id?: string | null
          proposer_id?: string
          proposer_name?: string | null
          quality_assessment?: Json | null
          reason?: string
          related_ncs?: string[] | null
          resources?: string | null
          risks?: string[] | null
          safety_assessment?: Json | null
          specialized_approvers?: Json | null
          stakeholders_impact?: string | null
          status?: string | null
          template_type?: string | null
          title?: string
          traceability?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "change_requests_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "company"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "change_requests_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      change_type_templates: {
        Row: {
          applicable_standards: string[]
          approval_workflow: Json | null
          assessment_criteria: Json | null
          created_at: string | null
          id: string
          required_fields: Json | null
          template_name: string
          updated_at: string | null
        }
        Insert: {
          applicable_standards: string[]
          approval_workflow?: Json | null
          assessment_criteria?: Json | null
          created_at?: string | null
          id?: string
          required_fields?: Json | null
          template_name: string
          updated_at?: string | null
        }
        Update: {
          applicable_standards?: string[]
          approval_workflow?: Json | null
          assessment_criteria?: Json | null
          created_at?: string | null
          id?: string
          required_fields?: Json | null
          template_name?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      client_communications: {
        Row: {
          attachments: Json | null
          client_id: string
          communication_date: string
          communication_type: string
          created_at: string | null
          decisions_made: string | null
          id: string
          participants: Json | null
          requirement_id: string | null
          subject: string
          summary: string
          updated_at: string | null
        }
        Insert: {
          attachments?: Json | null
          client_id: string
          communication_date?: string
          communication_type: string
          created_at?: string | null
          decisions_made?: string | null
          id?: string
          participants?: Json | null
          requirement_id?: string | null
          subject: string
          summary: string
          updated_at?: string | null
        }
        Update: {
          attachments?: Json | null
          client_id?: string
          communication_date?: string
          communication_type?: string
          created_at?: string | null
          decisions_made?: string | null
          id?: string
          participants?: Json | null
          requirement_id?: string | null
          subject?: string
          summary?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "client_communications_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "client_communications_requirement_id_fkey"
            columns: ["requirement_id"]
            isOneToOne: false
            referencedRelation: "customer_requirements"
            referencedColumns: ["id"]
          },
        ]
      }
      client_contacts: {
        Row: {
          cargo: string | null
          client_id: string | null
          created_at: string | null
          email: string
          id: string
          is_master: boolean | null
          nome: string
          telefone: string | null
        }
        Insert: {
          cargo?: string | null
          client_id?: string | null
          created_at?: string | null
          email: string
          id?: string
          is_master?: boolean | null
          nome: string
          telefone?: string | null
        }
        Update: {
          cargo?: string | null
          client_id?: string | null
          created_at?: string | null
          email?: string
          id?: string
          is_master?: boolean | null
          nome?: string
          telefone?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "client_contacts_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      clients: {
        Row: {
          address: Json | null
          cnpj: string | null
          cnpj_cpf: string | null
          company_name: string | null
          created_at: string | null
          data_vencimento: string | null
          endereco_bairro: string | null
          endereco_cep: string | null
          endereco_cidade: string | null
          endereco_complemento: string | null
          endereco_estado: string | null
          endereco_logradouro: string | null
          endereco_numero: string | null
          id: string
          name: string
          nome_fantasia: string | null
          other_contacts: Json | null
          plano: string | null
          primary_contact_email: string | null
          primary_contact_name: string | null
          primary_contact_phone: string | null
          status: string
          updated_at: string | null
          url_personalizada: string | null
          usuarios_liberados: number | null
        }
        Insert: {
          address?: Json | null
          cnpj?: string | null
          cnpj_cpf?: string | null
          company_name?: string | null
          created_at?: string | null
          data_vencimento?: string | null
          endereco_bairro?: string | null
          endereco_cep?: string | null
          endereco_cidade?: string | null
          endereco_complemento?: string | null
          endereco_estado?: string | null
          endereco_logradouro?: string | null
          endereco_numero?: string | null
          id?: string
          name: string
          nome_fantasia?: string | null
          other_contacts?: Json | null
          plano?: string | null
          primary_contact_email?: string | null
          primary_contact_name?: string | null
          primary_contact_phone?: string | null
          status?: string
          updated_at?: string | null
          url_personalizada?: string | null
          usuarios_liberados?: number | null
        }
        Update: {
          address?: Json | null
          cnpj?: string | null
          cnpj_cpf?: string | null
          company_name?: string | null
          created_at?: string | null
          data_vencimento?: string | null
          endereco_bairro?: string | null
          endereco_cep?: string | null
          endereco_cidade?: string | null
          endereco_complemento?: string | null
          endereco_estado?: string | null
          endereco_logradouro?: string | null
          endereco_numero?: string | null
          id?: string
          name?: string
          nome_fantasia?: string | null
          other_contacts?: Json | null
          plano?: string | null
          primary_contact_email?: string | null
          primary_contact_name?: string | null
          primary_contact_phone?: string | null
          status?: string
          updated_at?: string | null
          url_personalizada?: string | null
          usuarios_liberados?: number | null
        }
        Relationships: []
      }
      company: {
        Row: {
          bairro: string
          celular: string
          cep: string
          cidade: string
          cnpj: string
          company_type: string | null
          complemento: string | null
          created_at: string | null
          dominio: string
          email: string
          estado: string
          id: string
          inscricao_estadual: string | null
          is_active: boolean | null
          logo_url: string | null
          logradouro: string
          nome_fantasia: string
          numero: string
          organization_id: string | null
          parent_company_id: string | null
          razao_social: string
          region: string | null
          responsavel: string
          telefone: string
        }
        Insert: {
          bairro: string
          celular: string
          cep: string
          cidade: string
          cnpj: string
          company_type?: string | null
          complemento?: string | null
          created_at?: string | null
          dominio: string
          email: string
          estado: string
          id?: string
          inscricao_estadual?: string | null
          is_active?: boolean | null
          logo_url?: string | null
          logradouro: string
          nome_fantasia: string
          numero: string
          organization_id?: string | null
          parent_company_id?: string | null
          razao_social: string
          region?: string | null
          responsavel: string
          telefone: string
        }
        Update: {
          bairro?: string
          celular?: string
          cep?: string
          cidade?: string
          cnpj?: string
          company_type?: string | null
          complemento?: string | null
          created_at?: string | null
          dominio?: string
          email?: string
          estado?: string
          id?: string
          inscricao_estadual?: string | null
          is_active?: boolean | null
          logo_url?: string | null
          logradouro?: string
          nome_fantasia?: string
          numero?: string
          organization_id?: string | null
          parent_company_id?: string | null
          razao_social?: string
          region?: string | null
          responsavel?: string
          telefone?: string
        }
        Relationships: [
          {
            foreignKeyName: "company_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_parent_company_id_fkey"
            columns: ["parent_company_id"]
            isOneToOne: false
            referencedRelation: "company"
            referencedColumns: ["id"]
          },
        ]
      }
      company_hierarchy: {
        Row: {
          company_id: string
          company_type: string
          created_at: string
          id: string
          is_active: boolean
          organization_id: string
          parent_company_id: string | null
          region: string | null
          updated_at: string
        }
        Insert: {
          company_id: string
          company_type?: string
          created_at?: string
          id?: string
          is_active?: boolean
          organization_id: string
          parent_company_id?: string | null
          region?: string | null
          updated_at?: string
        }
        Update: {
          company_id?: string
          company_type?: string
          created_at?: string
          id?: string
          is_active?: boolean
          organization_id?: string
          parent_company_id?: string | null
          region?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "company_hierarchy_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "company"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_hierarchy_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_hierarchy_parent_company_id_fkey"
            columns: ["parent_company_id"]
            isOneToOne: false
            referencedRelation: "company"
            referencedColumns: ["id"]
          },
        ]
      }
      competence_profiles: {
        Row: {
          applicable_standards: string[] | null
          competence_category: string | null
          created_at: string | null
          document_urls: string[] | null
          function_name: string
          id: string
          is_mandatory_legal: boolean | null
          prerequisites: Json | null
          recertification_period: number | null
          updated_at: string | null
        }
        Insert: {
          applicable_standards?: string[] | null
          competence_category?: string | null
          created_at?: string | null
          document_urls?: string[] | null
          function_name: string
          id?: string
          is_mandatory_legal?: boolean | null
          prerequisites?: Json | null
          recertification_period?: number | null
          updated_at?: string | null
        }
        Update: {
          applicable_standards?: string[] | null
          competence_category?: string | null
          created_at?: string | null
          document_urls?: string[] | null
          function_name?: string
          id?: string
          is_mandatory_legal?: boolean | null
          prerequisites?: Json | null
          recertification_period?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      corrective_preventive_actions: {
        Row: {
          action_plan: string | null
          approved_by: string | null
          code: string
          completion_date: string | null
          completion_evidence: string | null
          created_at: string
          created_by: string
          deadline: string
          description: string
          id: string
          progress: number | null
          responsible_id: string
          source_details: string | null
          source_id: string | null
          source_type: string
          status: string
          type: string
          updated_at: string
        }
        Insert: {
          action_plan?: string | null
          approved_by?: string | null
          code: string
          completion_date?: string | null
          completion_evidence?: string | null
          created_at?: string
          created_by: string
          deadline: string
          description: string
          id?: string
          progress?: number | null
          responsible_id: string
          source_details?: string | null
          source_id?: string | null
          source_type: string
          status?: string
          type: string
          updated_at?: string
        }
        Update: {
          action_plan?: string | null
          approved_by?: string | null
          code?: string
          completion_date?: string | null
          completion_evidence?: string | null
          created_at?: string
          created_by?: string
          deadline?: string
          description?: string
          id?: string
          progress?: number | null
          responsible_id?: string
          source_details?: string | null
          source_id?: string | null
          source_type?: string
          status?: string
          type?: string
          updated_at?: string
        }
        Relationships: []
      }
      customer_requirements: {
        Row: {
          acceptance_criteria: string | null
          agreed_delivery_date: string | null
          ai_summary: string | null
          client_id: string
          code: string
          company_id: string | null
          created_at: string | null
          deadline: string
          description: string
          documents: Json | null
          feasibility: Json | null
          id: string
          indicators: Json | null
          organization_id: string | null
          priority: string
          product_service: string
          proposer_id: string
          related_risks: Json | null
          requirement_types: Json | null
          requirements: string
          resources: string | null
          review_date: string | null
          reviewer_id: string | null
          source: string
          source_details: string | null
          status: string
          title: string
          updated_at: string | null
        }
        Insert: {
          acceptance_criteria?: string | null
          agreed_delivery_date?: string | null
          ai_summary?: string | null
          client_id: string
          code: string
          company_id?: string | null
          created_at?: string | null
          deadline: string
          description: string
          documents?: Json | null
          feasibility?: Json | null
          id?: string
          indicators?: Json | null
          organization_id?: string | null
          priority?: string
          product_service: string
          proposer_id: string
          related_risks?: Json | null
          requirement_types?: Json | null
          requirements: string
          resources?: string | null
          review_date?: string | null
          reviewer_id?: string | null
          source: string
          source_details?: string | null
          status?: string
          title: string
          updated_at?: string | null
        }
        Update: {
          acceptance_criteria?: string | null
          agreed_delivery_date?: string | null
          ai_summary?: string | null
          client_id?: string
          code?: string
          company_id?: string | null
          created_at?: string | null
          deadline?: string
          description?: string
          documents?: Json | null
          feasibility?: Json | null
          id?: string
          indicators?: Json | null
          organization_id?: string | null
          priority?: string
          product_service?: string
          proposer_id?: string
          related_risks?: Json | null
          requirement_types?: Json | null
          requirements?: string
          resources?: string | null
          review_date?: string | null
          reviewer_id?: string | null
          source?: string
          source_details?: string | null
          status?: string
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "customer_requirements_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customer_requirements_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "company"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customer_requirements_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_satisfaction_questions: {
        Row: {
          created_at: string | null
          id: string
          options: Json | null
          order_index: number
          question_text: string
          question_type: string
          required: boolean | null
          survey_id: string
          weight: number
        }
        Insert: {
          created_at?: string | null
          id?: string
          options?: Json | null
          order_index: number
          question_text: string
          question_type?: string
          required?: boolean | null
          survey_id: string
          weight?: number
        }
        Update: {
          created_at?: string | null
          id?: string
          options?: Json | null
          order_index?: number
          question_text?: string
          question_type?: string
          required?: boolean | null
          survey_id?: string
          weight?: number
        }
        Relationships: [
          {
            foreignKeyName: "customer_satisfaction_questions_survey_id_fkey"
            columns: ["survey_id"]
            isOneToOne: false
            referencedRelation: "customer_satisfaction_surveys"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_satisfaction_responses: {
        Row: {
          additional_comments: string | null
          ai_analysis: string | null
          client_email: string
          client_id: string | null
          client_name: string
          environmental_assessment: Json | null
          id: string
          ip_address: string | null
          overall_satisfaction: number | null
          response_context: Json | null
          response_token: string
          responses: Json
          safety_assessment: Json | null
          stakeholder_type: string | null
          submitted_at: string | null
          survey_id: string
          user_agent: string | null
        }
        Insert: {
          additional_comments?: string | null
          ai_analysis?: string | null
          client_email: string
          client_id?: string | null
          client_name: string
          environmental_assessment?: Json | null
          id?: string
          ip_address?: string | null
          overall_satisfaction?: number | null
          response_context?: Json | null
          response_token: string
          responses?: Json
          safety_assessment?: Json | null
          stakeholder_type?: string | null
          submitted_at?: string | null
          survey_id: string
          user_agent?: string | null
        }
        Update: {
          additional_comments?: string | null
          ai_analysis?: string | null
          client_email?: string
          client_id?: string | null
          client_name?: string
          environmental_assessment?: Json | null
          id?: string
          ip_address?: string | null
          overall_satisfaction?: number | null
          response_context?: Json | null
          response_token?: string
          responses?: Json
          safety_assessment?: Json | null
          stakeholder_type?: string | null
          submitted_at?: string | null
          survey_id?: string
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "customer_satisfaction_responses_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customer_satisfaction_responses_survey_id_fkey"
            columns: ["survey_id"]
            isOneToOne: false
            referencedRelation: "customer_satisfaction_surveys"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_satisfaction_surveys: {
        Row: {
          applicable_standards: string[] | null
          company_id: string | null
          created_at: string | null
          created_by: string
          description: string | null
          email_config: Json | null
          environmental_fields: Json | null
          expires_at: string | null
          geographic_areas: string[] | null
          id: string
          organization_id: string | null
          response_deadline: string | null
          safety_fields: Json | null
          sent_at: string | null
          stakeholder_categories: Json | null
          status: string
          survey_type: string | null
          target_clients: Json | null
          title: string
          total_responses: number | null
          total_sent: number | null
          updated_at: string | null
          work_positions: string[] | null
          worker_categories: string[] | null
        }
        Insert: {
          applicable_standards?: string[] | null
          company_id?: string | null
          created_at?: string | null
          created_by: string
          description?: string | null
          email_config?: Json | null
          environmental_fields?: Json | null
          expires_at?: string | null
          geographic_areas?: string[] | null
          id?: string
          organization_id?: string | null
          response_deadline?: string | null
          safety_fields?: Json | null
          sent_at?: string | null
          stakeholder_categories?: Json | null
          status?: string
          survey_type?: string | null
          target_clients?: Json | null
          title: string
          total_responses?: number | null
          total_sent?: number | null
          updated_at?: string | null
          work_positions?: string[] | null
          worker_categories?: string[] | null
        }
        Update: {
          applicable_standards?: string[] | null
          company_id?: string | null
          created_at?: string | null
          created_by?: string
          description?: string | null
          email_config?: Json | null
          environmental_fields?: Json | null
          expires_at?: string | null
          geographic_areas?: string[] | null
          id?: string
          organization_id?: string | null
          response_deadline?: string | null
          safety_fields?: Json | null
          sent_at?: string | null
          stakeholder_categories?: Json | null
          status?: string
          survey_type?: string | null
          target_clients?: Json | null
          title?: string
          total_responses?: number | null
          total_sent?: number | null
          updated_at?: string | null
          work_positions?: string[] | null
          worker_categories?: string[] | null
        }
        Relationships: [
          {
            foreignKeyName: "customer_satisfaction_surveys_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "company"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customer_satisfaction_surveys_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      deletion_log: {
        Row: {
          created_at: string | null
          id: string
          reason: string | null
          record_data: Json
          record_id: string
          table_name: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          reason?: string | null
          record_data: Json
          record_id: string
          table_name: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          reason?: string | null
          record_data?: Json
          record_id?: string
          table_name?: string
          user_id?: string
        }
        Relationships: []
      }
      departments: {
        Row: {
          created_at: string | null
          id: string
          name: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          name: string
        }
        Update: {
          created_at?: string | null
          id?: string
          name?: string
        }
        Relationships: []
      }
      document_references: {
        Row: {
          created_at: string | null
          group_name: string
          id: string
          last_number: number | null
          reference: string
        }
        Insert: {
          created_at?: string | null
          group_name: string
          id?: string
          last_number?: number | null
          reference: string
        }
        Update: {
          created_at?: string | null
          group_name?: string
          id?: string
          last_number?: number | null
          reference?: string
        }
        Relationships: []
      }
      document_templates: {
        Row: {
          category: string
          created_at: string | null
          default_approvers: Json | null
          document_type: string
          id: string
          is_active: boolean | null
          name: string
          required_fields: Json | null
          standard: string
          template_content: Json | null
          updated_at: string | null
        }
        Insert: {
          category: string
          created_at?: string | null
          default_approvers?: Json | null
          document_type: string
          id?: string
          is_active?: boolean | null
          name: string
          required_fields?: Json | null
          standard: string
          template_content?: Json | null
          updated_at?: string | null
        }
        Update: {
          category?: string
          created_at?: string | null
          default_approvers?: Json | null
          document_type?: string
          id?: string
          is_active?: boolean | null
          name?: string
          required_fields?: Json | null
          standard?: string
          template_content?: Json | null
          updated_at?: string | null
        }
        Relationships: []
      }
      document_types_by_standard: {
        Row: {
          category: string
          created_at: string | null
          description: string | null
          document_type: string
          id: string
          is_active: boolean | null
          required_fields: Json | null
          standard: string
          template_id: string | null
        }
        Insert: {
          category: string
          created_at?: string | null
          description?: string | null
          document_type: string
          id?: string
          is_active?: boolean | null
          required_fields?: Json | null
          standard: string
          template_id?: string | null
        }
        Update: {
          category?: string
          created_at?: string | null
          description?: string | null
          document_type?: string
          id?: string
          is_active?: boolean | null
          required_fields?: Json | null
          standard?: string
          template_id?: string | null
        }
        Relationships: []
      }
      documents: {
        Row: {
          applicable_standards: string[] | null
          company_id: string | null
          created_at: string
          created_by: string
          department: string
          document_category: string | null
          document_type_specific: string | null
          environmental_fields: Json | null
          file_path: string
          folder_id: string
          id: string
          is_external_document: boolean | null
          legal_requirement_ref: string | null
          name: string
          organization_id: string | null
          reference: string
          review_date: string
          safety_fields: Json | null
          source_organization: string | null
          status: string
          target_audience: string[] | null
          training_required: boolean | null
          type: Database["public"]["Enums"]["document_type"]
          validity_date: string | null
          version: string
        }
        Insert: {
          applicable_standards?: string[] | null
          company_id?: string | null
          created_at?: string
          created_by: string
          department: string
          document_category?: string | null
          document_type_specific?: string | null
          environmental_fields?: Json | null
          file_path: string
          folder_id: string
          id?: string
          is_external_document?: boolean | null
          legal_requirement_ref?: string | null
          name: string
          organization_id?: string | null
          reference: string
          review_date: string
          safety_fields?: Json | null
          source_organization?: string | null
          status: string
          target_audience?: string[] | null
          training_required?: boolean | null
          type: Database["public"]["Enums"]["document_type"]
          validity_date?: string | null
          version?: string
        }
        Update: {
          applicable_standards?: string[] | null
          company_id?: string | null
          created_at?: string
          created_by?: string
          department?: string
          document_category?: string | null
          document_type_specific?: string | null
          environmental_fields?: Json | null
          file_path?: string
          folder_id?: string
          id?: string
          is_external_document?: boolean | null
          legal_requirement_ref?: string | null
          name?: string
          organization_id?: string | null
          reference?: string
          review_date?: string
          safety_fields?: Json | null
          source_organization?: string | null
          status?: string
          target_audience?: string[] | null
          training_required?: boolean | null
          type?: Database["public"]["Enums"]["document_type"]
          validity_date?: string | null
          version?: string
        }
        Relationships: [
          {
            foreignKeyName: "documents_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "company"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      email_substitutions: {
        Row: {
          email: string
          id: string
          new_user_id: string | null
          previous_user_id: string | null
          substituted_at: string
        }
        Insert: {
          email: string
          id?: string
          new_user_id?: string | null
          previous_user_id?: string | null
          substituted_at?: string
        }
        Update: {
          email?: string
          id?: string
          new_user_id?: string | null
          previous_user_id?: string | null
          substituted_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_substitutions_new_user_id_fkey"
            columns: ["new_user_id"]
            isOneToOne: false
            referencedRelation: "users_auth"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_substitutions_previous_user_id_fkey"
            columns: ["previous_user_id"]
            isOneToOne: false
            referencedRelation: "users_auth"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_certificates: {
        Row: {
          created_at: string | null
          employee_id: string | null
          file_url: string
          id: string
          name: string
          related_skill: string | null
          type: string
          upload_date: string | null
          verification_status: string
        }
        Insert: {
          created_at?: string | null
          employee_id?: string | null
          file_url: string
          id?: string
          name: string
          related_skill?: string | null
          type: string
          upload_date?: string | null
          verification_status?: string
        }
        Update: {
          created_at?: string | null
          employee_id?: string | null
          file_url?: string
          id?: string
          name?: string
          related_skill?: string | null
          type?: string
          upload_date?: string | null
          verification_status?: string
        }
        Relationships: [
          {
            foreignKeyName: "employee_certificates_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_certifications: {
        Row: {
          certification_name: string
          certification_number: string | null
          created_at: string | null
          employee_id: string | null
          expiry_date: string | null
          file_url: string | null
          id: string
          issue_date: string
          issuing_body: string
          related_legal_requirement: string | null
          status: string | null
          updated_at: string | null
        }
        Insert: {
          certification_name: string
          certification_number?: string | null
          created_at?: string | null
          employee_id?: string | null
          expiry_date?: string | null
          file_url?: string | null
          id?: string
          issue_date: string
          issuing_body: string
          related_legal_requirement?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          certification_name?: string
          certification_number?: string | null
          created_at?: string | null
          employee_id?: string | null
          expiry_date?: string | null
          file_url?: string | null
          id?: string
          issue_date?: string
          issuing_body?: string
          related_legal_requirement?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "employee_certifications_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_certifications_related_legal_requirement_fkey"
            columns: ["related_legal_requirement"]
            isOneToOne: false
            referencedRelation: "legal_training_requirements"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_history: {
        Row: {
          action_date: string | null
          action_result: string | null
          action_type: string
          created_at: string | null
          employee_id: string | null
          id: string
        }
        Insert: {
          action_date?: string | null
          action_result?: string | null
          action_type: string
          created_at?: string | null
          employee_id?: string | null
          id?: string
        }
        Update: {
          action_date?: string | null
          action_result?: string | null
          action_type?: string
          created_at?: string | null
          employee_id?: string | null
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "employee_history_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_skills: {
        Row: {
          created_at: string | null
          employee_id: string | null
          id: string
          level: Database["public"]["Enums"]["skill_level"]
          skill_name: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          employee_id?: string | null
          id?: string
          level: Database["public"]["Enums"]["skill_level"]
          skill_name: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          employee_id?: string | null
          id?: string
          level?: Database["public"]["Enums"]["skill_level"]
          skill_name?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "employee_skills_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      employees: {
        Row: {
          awareness_14001_date: string | null
          awareness_14001_status: string | null
          awareness_45001_date: string | null
          awareness_45001_status: string | null
          company_id: string | null
          competence_status:
            | Database["public"]["Enums"]["competence_status"]
            | null
          created_at: string | null
          education_level: string | null
          function_id: string | null
          id: string
          name: string
          organization_id: string | null
          updated_at: string | null
        }
        Insert: {
          awareness_14001_date?: string | null
          awareness_14001_status?: string | null
          awareness_45001_date?: string | null
          awareness_45001_status?: string | null
          company_id?: string | null
          competence_status?:
            | Database["public"]["Enums"]["competence_status"]
            | null
          created_at?: string | null
          education_level?: string | null
          function_id?: string | null
          id?: string
          name: string
          organization_id?: string | null
          updated_at?: string | null
        }
        Update: {
          awareness_14001_date?: string | null
          awareness_14001_status?: string | null
          awareness_45001_date?: string | null
          awareness_45001_status?: string | null
          company_id?: string | null
          competence_status?:
            | Database["public"]["Enums"]["competence_status"]
            | null
          created_at?: string | null
          education_level?: string | null
          function_id?: string | null
          id?: string
          name?: string
          organization_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "employees_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "company"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employees_function_id_fkey"
            columns: ["function_id"]
            isOneToOne: false
            referencedRelation: "competence_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employees_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      equipment: {
        Row: {
          applicable_standards: string[] | null
          calibration_frequency: number
          category: string | null
          company_id: string | null
          created_at: string | null
          criticality_by_standard: Json | null
          environmental_fields: Json | null
          id: string
          last_calibration_date: string | null
          location: string | null
          measurement_range: string | null
          name: string
          next_calibration_date: string | null
          organization_id: string | null
          responsible_id: string | null
          safety_fields: Json | null
          serial_number: string | null
          tolerance: string | null
          updated_at: string | null
        }
        Insert: {
          applicable_standards?: string[] | null
          calibration_frequency: number
          category?: string | null
          company_id?: string | null
          created_at?: string | null
          criticality_by_standard?: Json | null
          environmental_fields?: Json | null
          id?: string
          last_calibration_date?: string | null
          location?: string | null
          measurement_range?: string | null
          name: string
          next_calibration_date?: string | null
          organization_id?: string | null
          responsible_id?: string | null
          safety_fields?: Json | null
          serial_number?: string | null
          tolerance?: string | null
          updated_at?: string | null
        }
        Update: {
          applicable_standards?: string[] | null
          calibration_frequency?: number
          category?: string | null
          company_id?: string | null
          created_at?: string | null
          criticality_by_standard?: Json | null
          environmental_fields?: Json | null
          id?: string
          last_calibration_date?: string | null
          location?: string | null
          measurement_range?: string | null
          name?: string
          next_calibration_date?: string | null
          organization_id?: string | null
          responsible_id?: string | null
          safety_fields?: Json | null
          serial_number?: string | null
          tolerance?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "equipment_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "company"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "equipment_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      indicator_measurements: {
        Row: {
          created_at: string | null
          created_by: string | null
          date: string
          id: string
          indicator_id: string
          notes: string | null
          value: number
        }
        Insert: {
          created_at?: string | null
          created_by?: string | null
          date: string
          id?: string
          indicator_id: string
          notes?: string | null
          value: number
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          date?: string
          id?: string
          indicator_id?: string
          notes?: string | null
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "indicator_measurements_indicator_id_fkey"
            columns: ["indicator_id"]
            isOneToOne: false
            referencedRelation: "indicators"
            referencedColumns: ["id"]
          },
        ]
      }
      indicators: {
        Row: {
          applicable_standards: string[] | null
          baseline_value: number | null
          company_id: string | null
          created_at: string | null
          current_value: number | null
          data_source: string
          description: string | null
          end_date: string
          environmental_aspect: string | null
          frequency: string
          higher_is_better: boolean | null
          id: string
          indicator_category: string | null
          indicator_type: string | null
          last_updated_at: string | null
          legal_requirement_ref: string | null
          measurement_method: string | null
          name: string
          organization_id: string | null
          process: string
          regulatory_requirement: boolean | null
          responsible_id: string
          safety_hazard: string | null
          start_date: string
          status: string | null
          target: number
          unit: string
        }
        Insert: {
          applicable_standards?: string[] | null
          baseline_value?: number | null
          company_id?: string | null
          created_at?: string | null
          current_value?: number | null
          data_source?: string
          description?: string | null
          end_date: string
          environmental_aspect?: string | null
          frequency?: string
          higher_is_better?: boolean | null
          id?: string
          indicator_category?: string | null
          indicator_type?: string | null
          last_updated_at?: string | null
          legal_requirement_ref?: string | null
          measurement_method?: string | null
          name: string
          organization_id?: string | null
          process: string
          regulatory_requirement?: boolean | null
          responsible_id: string
          safety_hazard?: string | null
          start_date: string
          status?: string | null
          target: number
          unit?: string
        }
        Update: {
          applicable_standards?: string[] | null
          baseline_value?: number | null
          company_id?: string | null
          created_at?: string | null
          current_value?: number | null
          data_source?: string
          description?: string | null
          end_date?: string
          environmental_aspect?: string | null
          frequency?: string
          higher_is_better?: boolean | null
          id?: string
          indicator_category?: string | null
          indicator_type?: string | null
          last_updated_at?: string | null
          legal_requirement_ref?: string | null
          measurement_method?: string | null
          name?: string
          organization_id?: string | null
          process?: string
          regulatory_requirement?: boolean | null
          responsible_id?: string
          safety_hazard?: string | null
          start_date?: string
          status?: string | null
          target?: number
          unit?: string
        }
        Relationships: [
          {
            foreignKeyName: "indicators_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "company"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "indicators_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      legal_training_requirements: {
        Row: {
          applicable_functions: string[] | null
          created_at: string | null
          description: string | null
          id: string
          legal_reference: string
          recertification_period: number
          requirement_name: string
          requires_external_certification: boolean | null
          standard: string
          updated_at: string | null
        }
        Insert: {
          applicable_functions?: string[] | null
          created_at?: string | null
          description?: string | null
          id?: string
          legal_reference: string
          recertification_period: number
          requirement_name: string
          requires_external_certification?: boolean | null
          standard: string
          updated_at?: string | null
        }
        Update: {
          applicable_functions?: string[] | null
          created_at?: string | null
          description?: string | null
          id?: string
          legal_reference?: string
          recertification_period?: number
          requirement_name?: string
          requires_external_certification?: boolean | null
          standard?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      login_attempts: {
        Row: {
          created_at: string | null
          email: string
          id: string
          ip_address: string | null
          successful: boolean
          user_agent: string | null
        }
        Insert: {
          created_at?: string | null
          email: string
          id?: string
          ip_address?: string | null
          successful: boolean
          user_agent?: string | null
        }
        Update: {
          created_at?: string | null
          email?: string
          id?: string
          ip_address?: string | null
          successful?: boolean
          user_agent?: string | null
        }
        Relationships: []
      }
      maintenance_equipment: {
        Row: {
          ai_summary: string | null
          applicable_standards: string[] | null
          brand: string | null
          checklists: Json[] | null
          company_id: string | null
          created_at: string | null
          criticality_by_standard: Json | null
          department: string | null
          environmental_fields: Json | null
          equipment_type: string | null
          id: string
          last_maintenance_date: string | null
          legal_requirement_ref: string | null
          location: string | null
          maintenance_frequency: number | null
          manufacture_year: number | null
          model: string | null
          name: string
          next_maintenance_date: string
          organization_id: string | null
          periodicity: Json | null
          preventive_description: string | null
          responsible_user_ids: string[] | null
          responsibles: string[] | null
          safety_fields: Json | null
          serial_number: string | null
          status: string
          updated_at: string | null
        }
        Insert: {
          ai_summary?: string | null
          applicable_standards?: string[] | null
          brand?: string | null
          checklists?: Json[] | null
          company_id?: string | null
          created_at?: string | null
          criticality_by_standard?: Json | null
          department?: string | null
          environmental_fields?: Json | null
          equipment_type?: string | null
          id?: string
          last_maintenance_date?: string | null
          legal_requirement_ref?: string | null
          location?: string | null
          maintenance_frequency?: number | null
          manufacture_year?: number | null
          model?: string | null
          name: string
          next_maintenance_date: string
          organization_id?: string | null
          periodicity?: Json | null
          preventive_description?: string | null
          responsible_user_ids?: string[] | null
          responsibles?: string[] | null
          safety_fields?: Json | null
          serial_number?: string | null
          status?: string
          updated_at?: string | null
        }
        Update: {
          ai_summary?: string | null
          applicable_standards?: string[] | null
          brand?: string | null
          checklists?: Json[] | null
          company_id?: string | null
          created_at?: string | null
          criticality_by_standard?: Json | null
          department?: string | null
          environmental_fields?: Json | null
          equipment_type?: string | null
          id?: string
          last_maintenance_date?: string | null
          legal_requirement_ref?: string | null
          location?: string | null
          maintenance_frequency?: number | null
          manufacture_year?: number | null
          model?: string | null
          name?: string
          next_maintenance_date?: string
          organization_id?: string | null
          periodicity?: Json | null
          preventive_description?: string | null
          responsible_user_ids?: string[] | null
          responsibles?: string[] | null
          safety_fields?: Json | null
          serial_number?: string | null
          status?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "maintenance_equipment_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "company"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "maintenance_equipment_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      maintenance_frequencies_by_standard: {
        Row: {
          applicable_standard: string
          created_at: string | null
          criticality_level: string
          equipment_type: string
          frequency_days: number
          id: string
          legal_requirement: string | null
          notes: string | null
        }
        Insert: {
          applicable_standard: string
          created_at?: string | null
          criticality_level: string
          equipment_type: string
          frequency_days: number
          id?: string
          legal_requirement?: string | null
          notes?: string | null
        }
        Update: {
          applicable_standard?: string
          created_at?: string | null
          criticality_level?: string
          equipment_type?: string
          frequency_days?: number
          id?: string
          legal_requirement?: string | null
          notes?: string | null
        }
        Relationships: []
      }
      maintenance_history: {
        Row: {
          created_at: string | null
          date: string
          id: string
          maintenance_id: string
          notes: string | null
          performed_by: string | null
          status: string
        }
        Insert: {
          created_at?: string | null
          date?: string
          id?: string
          maintenance_id: string
          notes?: string | null
          performed_by?: string | null
          status: string
        }
        Update: {
          created_at?: string | null
          date?: string
          id?: string
          maintenance_id?: string
          notes?: string | null
          performed_by?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "maintenance_history_maintenance_id_fkey"
            columns: ["maintenance_id"]
            isOneToOne: false
            referencedRelation: "maintenance_records"
            referencedColumns: ["id"]
          },
        ]
      }
      maintenance_materials: {
        Row: {
          applicable_standard: string
          created_at: string | null
          disposal_requirements: string | null
          equipment_id: string | null
          handling_requirements: string | null
          id: string
          material_name: string
          material_type: string
          safety_data_sheet_url: string | null
        }
        Insert: {
          applicable_standard: string
          created_at?: string | null
          disposal_requirements?: string | null
          equipment_id?: string | null
          handling_requirements?: string | null
          id?: string
          material_name: string
          material_type: string
          safety_data_sheet_url?: string | null
        }
        Update: {
          applicable_standard?: string
          created_at?: string | null
          disposal_requirements?: string | null
          equipment_id?: string | null
          handling_requirements?: string | null
          id?: string
          material_name?: string
          material_type?: string
          safety_data_sheet_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "maintenance_materials_equipment_id_fkey"
            columns: ["equipment_id"]
            isOneToOne: false
            referencedRelation: "maintenance_equipment"
            referencedColumns: ["id"]
          },
        ]
      }
      maintenance_operational_controls: {
        Row: {
          compliance_status: string | null
          control_description: string
          control_type: string
          created_at: string | null
          id: string
          maintenance_record_id: string | null
          notes: string | null
          responsible_person: string | null
          verification_date: string | null
        }
        Insert: {
          compliance_status?: string | null
          control_description: string
          control_type: string
          created_at?: string | null
          id?: string
          maintenance_record_id?: string | null
          notes?: string | null
          responsible_person?: string | null
          verification_date?: string | null
        }
        Update: {
          compliance_status?: string | null
          control_description?: string
          control_type?: string
          created_at?: string | null
          id?: string
          maintenance_record_id?: string | null
          notes?: string | null
          responsible_person?: string | null
          verification_date?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "maintenance_operational_controls_maintenance_record_id_fkey"
            columns: ["maintenance_record_id"]
            isOneToOne: false
            referencedRelation: "maintenance_records"
            referencedColumns: ["id"]
          },
        ]
      }
      maintenance_records: {
        Row: {
          ai_analysis: string | null
          applicable_standard: string | null
          checklist_results: Json[] | null
          completed_date: string | null
          created_at: string | null
          description: string
          due_date: string
          environmental_conditions: Json | null
          equipment_id: string
          evidence_urls: string[] | null
          id: string
          legal_compliance_notes: string | null
          operational_controls: Json | null
          responsible_id: string | null
          responsible_name: string | null
          safety_conditions: Json | null
          start_date: string
          status: string
          type: string
          updated_at: string | null
        }
        Insert: {
          ai_analysis?: string | null
          applicable_standard?: string | null
          checklist_results?: Json[] | null
          completed_date?: string | null
          created_at?: string | null
          description: string
          due_date: string
          environmental_conditions?: Json | null
          equipment_id: string
          evidence_urls?: string[] | null
          id?: string
          legal_compliance_notes?: string | null
          operational_controls?: Json | null
          responsible_id?: string | null
          responsible_name?: string | null
          safety_conditions?: Json | null
          start_date?: string
          status?: string
          type: string
          updated_at?: string | null
        }
        Update: {
          ai_analysis?: string | null
          applicable_standard?: string | null
          checklist_results?: Json[] | null
          completed_date?: string | null
          created_at?: string | null
          description?: string
          due_date?: string
          environmental_conditions?: Json | null
          equipment_id?: string
          evidence_urls?: string[] | null
          id?: string
          legal_compliance_notes?: string | null
          operational_controls?: Json | null
          responsible_id?: string | null
          responsible_name?: string | null
          safety_conditions?: Json | null
          start_date?: string
          status?: string
          type?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "maintenance_records_equipment_id_fkey"
            columns: ["equipment_id"]
            isOneToOne: false
            referencedRelation: "maintenance_equipment"
            referencedColumns: ["id"]
          },
        ]
      }
      non_conformities: {
        Row: {
          action_plan_description: string | null
          applicable_standards: string[] | null
          area: string
          assigned_to: string[] | null
          cause_analysis_responsible: string | null
          code: string
          company_id: string | null
          corrective_action_responsible: string | null
          created_at: string
          created_by: string
          current_stage: number | null
          description: string
          due_date: string | null
          effectiveness_evaluation_responsible: string | null
          emission_date: string | null
          environmental_fields: Json | null
          followers: string[] | null
          id: string
          identification_responsible: string | null
          immediate_action_responsible: string | null
          legal_deadline: string | null
          occurrence_date: string
          organization_id: string | null
          origin: string
          origin_by_standard: Json | null
          origin_details: string | null
          origin_id: string | null
          origin_name: string | null
          priority: string
          problem_analysis: string | null
          progress: number
          registration_date: string
          responsible_for_analysis: string[] | null
          root_cause_category: string | null
          root_cause_description: string | null
          severity_by_standard: Json | null
          sso_fields: Json | null
          status: string
          title: string
          type: string
          type_by_standard: Json | null
          updated_at: string
        }
        Insert: {
          action_plan_description?: string | null
          applicable_standards?: string[] | null
          area: string
          assigned_to?: string[] | null
          cause_analysis_responsible?: string | null
          code: string
          company_id?: string | null
          corrective_action_responsible?: string | null
          created_at?: string
          created_by: string
          current_stage?: number | null
          description: string
          due_date?: string | null
          effectiveness_evaluation_responsible?: string | null
          emission_date?: string | null
          environmental_fields?: Json | null
          followers?: string[] | null
          id?: string
          identification_responsible?: string | null
          immediate_action_responsible?: string | null
          legal_deadline?: string | null
          occurrence_date: string
          organization_id?: string | null
          origin: string
          origin_by_standard?: Json | null
          origin_details?: string | null
          origin_id?: string | null
          origin_name?: string | null
          priority?: string
          problem_analysis?: string | null
          progress?: number
          registration_date?: string
          responsible_for_analysis?: string[] | null
          root_cause_category?: string | null
          root_cause_description?: string | null
          severity_by_standard?: Json | null
          sso_fields?: Json | null
          status?: string
          title: string
          type: string
          type_by_standard?: Json | null
          updated_at?: string
        }
        Update: {
          action_plan_description?: string | null
          applicable_standards?: string[] | null
          area?: string
          assigned_to?: string[] | null
          cause_analysis_responsible?: string | null
          code?: string
          company_id?: string | null
          corrective_action_responsible?: string | null
          created_at?: string
          created_by?: string
          current_stage?: number | null
          description?: string
          due_date?: string | null
          effectiveness_evaluation_responsible?: string | null
          emission_date?: string | null
          environmental_fields?: Json | null
          followers?: string[] | null
          id?: string
          identification_responsible?: string | null
          immediate_action_responsible?: string | null
          legal_deadline?: string | null
          occurrence_date?: string
          organization_id?: string | null
          origin?: string
          origin_by_standard?: Json | null
          origin_details?: string | null
          origin_id?: string | null
          origin_name?: string | null
          priority?: string
          problem_analysis?: string | null
          progress?: number
          registration_date?: string
          responsible_for_analysis?: string[] | null
          root_cause_category?: string | null
          root_cause_description?: string | null
          severity_by_standard?: Json | null
          sso_fields?: Json | null
          status?: string
          title?: string
          type?: string
          type_by_standard?: Json | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "non_conformities_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "company"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "non_conformities_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "non_conformities_origin_id_fkey"
            columns: ["origin_id"]
            isOneToOne: false
            referencedRelation: "non_conformity_origins"
            referencedColumns: ["id"]
          },
        ]
      }
      non_conformity_cause_analysis: {
        Row: {
          analysis_description: string
          analysis_method: string
          created_at: string | null
          id: string
          non_conformity_id: string
          updated_at: string | null
        }
        Insert: {
          analysis_description: string
          analysis_method: string
          created_at?: string | null
          id?: string
          non_conformity_id: string
          updated_at?: string | null
        }
        Update: {
          analysis_description?: string
          analysis_method?: string
          created_at?: string | null
          id?: string
          non_conformity_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "non_conformity_cause_analysis_non_conformity_id_fkey"
            columns: ["non_conformity_id"]
            isOneToOne: false
            referencedRelation: "non_conformities"
            referencedColumns: ["id"]
          },
        ]
      }
      non_conformity_corrective_actions: {
        Row: {
          action_description: string
          conclusion_date: string | null
          conclusion_description: string | null
          created_at: string | null
          deadline: string
          department_id: string | null
          department_name: string
          id: string
          is_completed: boolean | null
          non_conformity_id: string
          responsible_id: string
          updated_at: string | null
        }
        Insert: {
          action_description: string
          conclusion_date?: string | null
          conclusion_description?: string | null
          created_at?: string | null
          deadline: string
          department_id?: string | null
          department_name: string
          id?: string
          is_completed?: boolean | null
          non_conformity_id: string
          responsible_id: string
          updated_at?: string | null
        }
        Update: {
          action_description?: string
          conclusion_date?: string | null
          conclusion_description?: string | null
          created_at?: string | null
          deadline?: string
          department_id?: string | null
          department_name?: string
          id?: string
          is_completed?: boolean | null
          non_conformity_id?: string
          responsible_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "non_conformity_corrective_actions_non_conformity_id_fkey"
            columns: ["non_conformity_id"]
            isOneToOne: false
            referencedRelation: "non_conformities"
            referencedColumns: ["id"]
          },
        ]
      }
      non_conformity_effectiveness: {
        Row: {
          conclusion_date: string
          created_at: string | null
          evaluation_description: string
          id: string
          is_effective: boolean | null
          non_conformity_id: string
          responsible_id: string
          updated_at: string | null
        }
        Insert: {
          conclusion_date: string
          created_at?: string | null
          evaluation_description: string
          id?: string
          is_effective?: boolean | null
          non_conformity_id: string
          responsible_id: string
          updated_at?: string | null
        }
        Update: {
          conclusion_date?: string
          created_at?: string | null
          evaluation_description?: string
          id?: string
          is_effective?: boolean | null
          non_conformity_id?: string
          responsible_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "non_conformity_effectiveness_non_conformity_id_fkey"
            columns: ["non_conformity_id"]
            isOneToOne: false
            referencedRelation: "non_conformities"
            referencedColumns: ["id"]
          },
        ]
      }
      non_conformity_immediate_actions: {
        Row: {
          action_description: string
          conclusion_date: string | null
          conclusion_description: string | null
          created_at: string | null
          deadline: string
          department_id: string | null
          department_name: string
          id: string
          is_completed: boolean | null
          non_conformity_id: string
          responsible_id: string
          updated_at: string | null
        }
        Insert: {
          action_description: string
          conclusion_date?: string | null
          conclusion_description?: string | null
          created_at?: string | null
          deadline: string
          department_id?: string | null
          department_name: string
          id?: string
          is_completed?: boolean | null
          non_conformity_id: string
          responsible_id: string
          updated_at?: string | null
        }
        Update: {
          action_description?: string
          conclusion_date?: string | null
          conclusion_description?: string | null
          created_at?: string | null
          deadline?: string
          department_id?: string | null
          department_name?: string
          id?: string
          is_completed?: boolean | null
          non_conformity_id?: string
          responsible_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "non_conformity_immediate_actions_non_conformity_id_fkey"
            columns: ["non_conformity_id"]
            isOneToOne: false
            referencedRelation: "non_conformities"
            referencedColumns: ["id"]
          },
        ]
      }
      non_conformity_origins: {
        Row: {
          active: boolean | null
          created_at: string
          description: string | null
          id: string
          name: string
          updated_at: string
        }
        Insert: {
          active?: boolean | null
          created_at?: string
          description?: string | null
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          active?: boolean | null
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          created_at: string
          id: string
          is_read: boolean
          link: string | null
          message: string
          reference_id: string | null
          title: string
          type: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_read?: boolean
          link?: string | null
          message: string
          reference_id?: string | null
          title: string
          type: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_read?: boolean
          link?: string | null
          message?: string
          reference_id?: string | null
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      operational_processes: {
        Row: {
          activities: string | null
          approval_workflow: Json | null
          category: string
          code: string
          competency_requirements: Json | null
          controls: string | null
          created_at: string
          created_by: string
          criticality_assessment: Json | null
          description: string
          environmental_aspects: Json | null
          environmental_impacts: Json | null
          id: string
          inputs: Json | null
          integration_points: Json | null
          legal_requirements: Json | null
          metrics: string | null
          name: string
          objective: string | null
          opportunities: Json | null
          outputs: Json | null
          owner_id: string
          performance_indicators: Json | null
          process_map_data: Json | null
          related_documents: Json | null
          related_processes: Json | null
          resources: string | null
          responsible: string | null
          risks: Json | null
          safety_hazards: Json | null
          safety_risks: Json | null
          scope: string | null
          stakeholders: Json | null
          status: string
          title: string
          updated_at: string
        }
        Insert: {
          activities?: string | null
          approval_workflow?: Json | null
          category: string
          code: string
          competency_requirements?: Json | null
          controls?: string | null
          created_at?: string
          created_by: string
          criticality_assessment?: Json | null
          description: string
          environmental_aspects?: Json | null
          environmental_impacts?: Json | null
          id?: string
          inputs?: Json | null
          integration_points?: Json | null
          legal_requirements?: Json | null
          metrics?: string | null
          name: string
          objective?: string | null
          opportunities?: Json | null
          outputs?: Json | null
          owner_id: string
          performance_indicators?: Json | null
          process_map_data?: Json | null
          related_documents?: Json | null
          related_processes?: Json | null
          resources?: string | null
          responsible?: string | null
          risks?: Json | null
          safety_hazards?: Json | null
          safety_risks?: Json | null
          scope?: string | null
          stakeholders?: Json | null
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          activities?: string | null
          approval_workflow?: Json | null
          category?: string
          code?: string
          competency_requirements?: Json | null
          controls?: string | null
          created_at?: string
          created_by?: string
          criticality_assessment?: Json | null
          description?: string
          environmental_aspects?: Json | null
          environmental_impacts?: Json | null
          id?: string
          inputs?: Json | null
          integration_points?: Json | null
          legal_requirements?: Json | null
          metrics?: string | null
          name?: string
          objective?: string | null
          opportunities?: Json | null
          outputs?: Json | null
          owner_id?: string
          performance_indicators?: Json | null
          process_map_data?: Json | null
          related_documents?: Json | null
          related_processes?: Json | null
          resources?: string | null
          responsible?: string | null
          risks?: Json | null
          safety_hazards?: Json | null
          safety_risks?: Json | null
          scope?: string | null
          stakeholders?: Json | null
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_operational_processes_created_by"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users_auth"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_operational_processes_owner"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "users_auth"
            referencedColumns: ["id"]
          },
        ]
      }
      organizations: {
        Row: {
          code: string
          created_at: string
          description: string | null
          id: string
          name: string
          status: string
          updated_at: string
        }
        Insert: {
          code: string
          created_at?: string
          description?: string | null
          id?: string
          name: string
          status?: string
          updated_at?: string
        }
        Update: {
          code?: string
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      partner_commissions: {
        Row: {
          amount: number
          client_id: string
          created_at: string
          id: string
          partner_id: string
          payment_date: string | null
          payment_notes: string | null
          percentage: number
          reference_period: string
          status: string
          subscription_id: string
        }
        Insert: {
          amount: number
          client_id: string
          created_at?: string
          id?: string
          partner_id: string
          payment_date?: string | null
          payment_notes?: string | null
          percentage: number
          reference_period: string
          status: string
          subscription_id: string
        }
        Update: {
          amount?: number
          client_id?: string
          created_at?: string
          id?: string
          partner_id?: string
          payment_date?: string | null
          payment_notes?: string | null
          percentage?: number
          reference_period?: string
          status?: string
          subscription_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "partner_commissions_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
        ]
      }
      partner_leads: {
        Row: {
          client_id: string | null
          company_name: string | null
          converted_to_client: boolean | null
          created_at: string | null
          email: string
          id: string
          name: string
          notes: string | null
          partner_id: string
          phone: string | null
          source: string
          status: string
          updated_at: string | null
        }
        Insert: {
          client_id?: string | null
          company_name?: string | null
          converted_to_client?: boolean | null
          created_at?: string | null
          email: string
          id?: string
          name: string
          notes?: string | null
          partner_id: string
          phone?: string | null
          source?: string
          status?: string
          updated_at?: string | null
        }
        Update: {
          client_id?: string | null
          company_name?: string | null
          converted_to_client?: boolean | null
          created_at?: string | null
          email?: string
          id?: string
          name?: string
          notes?: string | null
          partner_id?: string
          phone?: string | null
          source?: string
          status?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "partner_leads_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
        ]
      }
      partners: {
        Row: {
          active: boolean
          bank_info: Json | null
          commission_rate: number
          company_name: string | null
          created_at: string
          document: string | null
          email: string
          id: string
          name: string
          phone: string | null
        }
        Insert: {
          active?: boolean
          bank_info?: Json | null
          commission_rate?: number
          company_name?: string | null
          created_at?: string
          document?: string | null
          email: string
          id?: string
          name: string
          phone?: string | null
        }
        Update: {
          active?: boolean
          bank_info?: Json | null
          commission_rate?: number
          company_name?: string | null
          created_at?: string
          document?: string | null
          email?: string
          id?: string
          name?: string
          phone?: string | null
        }
        Relationships: []
      }
      process_approval_workflow: {
        Row: {
          approval_date: string | null
          approval_status: string | null
          approver_id: string | null
          approver_role: string
          comments: string | null
          created_at: string | null
          id: string
          process_id: string
          updated_at: string | null
          workflow_step: number
        }
        Insert: {
          approval_date?: string | null
          approval_status?: string | null
          approver_id?: string | null
          approver_role: string
          comments?: string | null
          created_at?: string | null
          id?: string
          process_id: string
          updated_at?: string | null
          workflow_step: number
        }
        Update: {
          approval_date?: string | null
          approval_status?: string | null
          approver_id?: string | null
          approver_role?: string
          comments?: string | null
          created_at?: string | null
          id?: string
          process_id?: string
          updated_at?: string | null
          workflow_step?: number
        }
        Relationships: [
          {
            foreignKeyName: "process_approval_workflow_approver_id_fkey"
            columns: ["approver_id"]
            isOneToOne: false
            referencedRelation: "users_auth"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "process_approval_workflow_process_id_fkey"
            columns: ["process_id"]
            isOneToOne: false
            referencedRelation: "operational_processes"
            referencedColumns: ["id"]
          },
        ]
      }
      process_competency_matrix: {
        Row: {
          applicable_standards: string[] | null
          certification_required: boolean | null
          competency_name: string
          competency_type: string | null
          created_at: string | null
          id: string
          process_id: string
          renewal_period: number | null
          required_level: string | null
          training_hours: number | null
          updated_at: string | null
        }
        Insert: {
          applicable_standards?: string[] | null
          certification_required?: boolean | null
          competency_name: string
          competency_type?: string | null
          created_at?: string | null
          id?: string
          process_id: string
          renewal_period?: number | null
          required_level?: string | null
          training_hours?: number | null
          updated_at?: string | null
        }
        Update: {
          applicable_standards?: string[] | null
          certification_required?: boolean | null
          competency_name?: string
          competency_type?: string | null
          created_at?: string | null
          id?: string
          process_id?: string
          renewal_period?: number | null
          required_level?: string | null
          training_hours?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "process_competency_matrix_process_id_fkey"
            columns: ["process_id"]
            isOneToOne: false
            referencedRelation: "operational_processes"
            referencedColumns: ["id"]
          },
        ]
      }
      process_environmental_aspects: {
        Row: {
          aspect_name: string
          control_measures: string | null
          created_at: string | null
          environmental_impact: string
          id: string
          legal_requirement: string | null
          monitoring_method: string | null
          process_id: string
          responsible_id: string | null
          significance_level: string | null
          updated_at: string | null
        }
        Insert: {
          aspect_name: string
          control_measures?: string | null
          created_at?: string | null
          environmental_impact: string
          id?: string
          legal_requirement?: string | null
          monitoring_method?: string | null
          process_id: string
          responsible_id?: string | null
          significance_level?: string | null
          updated_at?: string | null
        }
        Update: {
          aspect_name?: string
          control_measures?: string | null
          created_at?: string | null
          environmental_impact?: string
          id?: string
          legal_requirement?: string | null
          monitoring_method?: string | null
          process_id?: string
          responsible_id?: string | null
          significance_level?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "process_environmental_aspects_process_id_fkey"
            columns: ["process_id"]
            isOneToOne: false
            referencedRelation: "operational_processes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "process_environmental_aspects_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "users_auth"
            referencedColumns: ["id"]
          },
        ]
      }
      process_executions: {
        Row: {
          created_at: string
          deviations: string | null
          end_date: string | null
          evidence_urls: Json | null
          executed_by: string
          id: string
          notes: string | null
          planned_end_date: string | null
          planned_start_date: string | null
          process_id: string
          responsible: string
          results: string | null
          start_date: string | null
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          deviations?: string | null
          end_date?: string | null
          evidence_urls?: Json | null
          executed_by: string
          id?: string
          notes?: string | null
          planned_end_date?: string | null
          planned_start_date?: string | null
          process_id: string
          responsible: string
          results?: string | null
          start_date?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          deviations?: string | null
          end_date?: string | null
          evidence_urls?: Json | null
          executed_by?: string
          id?: string
          notes?: string | null
          planned_end_date?: string | null
          planned_start_date?: string | null
          process_id?: string
          responsible?: string
          results?: string | null
          start_date?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_process_executions_executed_by"
            columns: ["executed_by"]
            isOneToOne: false
            referencedRelation: "users_auth"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "process_executions_process_id_fkey"
            columns: ["process_id"]
            isOneToOne: false
            referencedRelation: "operational_processes"
            referencedColumns: ["id"]
          },
        ]
      }
      process_improvements: {
        Row: {
          completed_at: string | null
          created_at: string
          description: string
          id: string
          process_id: string
          responsible: string
          results: string | null
          status: string
          title: string
          type: string
          verified_at: string | null
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          description: string
          id?: string
          process_id: string
          responsible: string
          results?: string | null
          status?: string
          title: string
          type: string
          verified_at?: string | null
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          description?: string
          id?: string
          process_id?: string
          responsible?: string
          results?: string | null
          status?: string
          title?: string
          type?: string
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "process_improvements_process_id_fkey"
            columns: ["process_id"]
            isOneToOne: false
            referencedRelation: "operational_processes"
            referencedColumns: ["id"]
          },
        ]
      }
      process_integration_points: {
        Row: {
          auto_sync: boolean | null
          created_at: string | null
          id: string
          integration_config: Json | null
          integration_type: string
          last_sync_at: string | null
          process_id: string
          sync_frequency: string | null
          updated_at: string | null
        }
        Insert: {
          auto_sync?: boolean | null
          created_at?: string | null
          id?: string
          integration_config?: Json | null
          integration_type: string
          last_sync_at?: string | null
          process_id: string
          sync_frequency?: string | null
          updated_at?: string | null
        }
        Update: {
          auto_sync?: boolean | null
          created_at?: string | null
          id?: string
          integration_config?: Json | null
          integration_type?: string
          last_sync_at?: string | null
          process_id?: string
          sync_frequency?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "process_integration_points_process_id_fkey"
            columns: ["process_id"]
            isOneToOne: false
            referencedRelation: "operational_processes"
            referencedColumns: ["id"]
          },
        ]
      }
      process_kpis: {
        Row: {
          created_at: string
          current_value: number | null
          description: string | null
          frequency: string
          id: string
          last_measured_at: string | null
          name: string
          process_id: string
          status: string | null
          target: number
          unit: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          current_value?: number | null
          description?: string | null
          frequency: string
          id?: string
          last_measured_at?: string | null
          name: string
          process_id: string
          status?: string | null
          target: number
          unit: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          current_value?: number | null
          description?: string | null
          frequency?: string
          id?: string
          last_measured_at?: string | null
          name?: string
          process_id?: string
          status?: string | null
          target?: number
          unit?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "process_kpis_process_id_fkey"
            columns: ["process_id"]
            isOneToOne: false
            referencedRelation: "operational_processes"
            referencedColumns: ["id"]
          },
        ]
      }
      process_risk_assessments: {
        Row: {
          control_measures: string | null
          created_at: string | null
          id: string
          impact: number | null
          probability: number | null
          process_id: string
          responsible_id: string | null
          review_date: string | null
          risk_description: string
          risk_level: string | null
          risk_type: string
          standard: string
          status: string | null
          updated_at: string | null
        }
        Insert: {
          control_measures?: string | null
          created_at?: string | null
          id?: string
          impact?: number | null
          probability?: number | null
          process_id: string
          responsible_id?: string | null
          review_date?: string | null
          risk_description: string
          risk_level?: string | null
          risk_type: string
          standard: string
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          control_measures?: string | null
          created_at?: string | null
          id?: string
          impact?: number | null
          probability?: number | null
          process_id?: string
          responsible_id?: string | null
          review_date?: string | null
          risk_description?: string
          risk_level?: string | null
          risk_type?: string
          standard?: string
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "process_risk_assessments_process_id_fkey"
            columns: ["process_id"]
            isOneToOne: false
            referencedRelation: "operational_processes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "process_risk_assessments_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "users_auth"
            referencedColumns: ["id"]
          },
        ]
      }
      process_safety_hazards: {
        Row: {
          control_measures: string | null
          created_at: string | null
          exposed_workers: string | null
          hazard_description: string
          hazard_type: string
          id: string
          likelihood: number | null
          ppe_required: string | null
          process_id: string
          responsible_id: string | null
          risk_rating: string | null
          severity: number | null
          training_required: boolean | null
          updated_at: string | null
        }
        Insert: {
          control_measures?: string | null
          created_at?: string | null
          exposed_workers?: string | null
          hazard_description: string
          hazard_type: string
          id?: string
          likelihood?: number | null
          ppe_required?: string | null
          process_id: string
          responsible_id?: string | null
          risk_rating?: string | null
          severity?: number | null
          training_required?: boolean | null
          updated_at?: string | null
        }
        Update: {
          control_measures?: string | null
          created_at?: string | null
          exposed_workers?: string | null
          hazard_description?: string
          hazard_type?: string
          id?: string
          likelihood?: number | null
          ppe_required?: string | null
          process_id?: string
          responsible_id?: string | null
          risk_rating?: string | null
          severity?: number | null
          training_required?: boolean | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "process_safety_hazards_process_id_fkey"
            columns: ["process_id"]
            isOneToOne: false
            referencedRelation: "operational_processes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "process_safety_hazards_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "users_auth"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          active: boolean
          created_at: string
          id: string
          name: string
          role: Database["public"]["Enums"]["user_role"]
          updated_at: string
        }
        Insert: {
          active?: boolean
          created_at?: string
          id: string
          name: string
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          id?: string
          name?: string
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
        }
        Relationships: []
      }
      required_skills: {
        Row: {
          created_at: string | null
          id: string
          level: Database["public"]["Enums"]["skill_level"]
          profile_id: string | null
          requires_external_certification: boolean | null
          skill_category: string | null
          skill_name: string
          standard_specific: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          level: Database["public"]["Enums"]["skill_level"]
          profile_id?: string | null
          requires_external_certification?: boolean | null
          skill_category?: string | null
          skill_name: string
          standard_specific?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          level?: Database["public"]["Enums"]["skill_level"]
          profile_id?: string | null
          requires_external_certification?: boolean | null
          skill_category?: string | null
          skill_name?: string
          standard_specific?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "required_skills_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "competence_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      requirement_changes: {
        Row: {
          approval_date: string | null
          approved_by: string | null
          change_request_date: string
          communicated_to: Json | null
          created_at: string | null
          id: string
          impact_analysis: string | null
          justification: string
          proposed_change: string
          requester_name: string
          requester_type: string
          requirement_id: string
          status: string
          updated_at: string | null
          version: string
        }
        Insert: {
          approval_date?: string | null
          approved_by?: string | null
          change_request_date?: string
          communicated_to?: Json | null
          created_at?: string | null
          id?: string
          impact_analysis?: string | null
          justification: string
          proposed_change: string
          requester_name: string
          requester_type: string
          requirement_id: string
          status?: string
          updated_at?: string | null
          version?: string
        }
        Update: {
          approval_date?: string | null
          approved_by?: string | null
          change_request_date?: string
          communicated_to?: Json | null
          created_at?: string | null
          id?: string
          impact_analysis?: string | null
          justification?: string
          proposed_change?: string
          requester_name?: string
          requester_type?: string
          requirement_id?: string
          status?: string
          updated_at?: string | null
          version?: string
        }
        Relationships: [
          {
            foreignKeyName: "requirement_changes_requirement_id_fkey"
            columns: ["requirement_id"]
            isOneToOne: false
            referencedRelation: "customer_requirements"
            referencedColumns: ["id"]
          },
        ]
      }
      requirement_critical_analysis: {
        Row: {
          actions_needed: string | null
          analysis_date: string
          client_confirmation: boolean | null
          client_confirmation_date: string | null
          created_at: string | null
          id: string
          observations: string | null
          requirement_id: string
          responsible_users: Json | null
          result: string
          updated_at: string | null
          verifications: Json | null
        }
        Insert: {
          actions_needed?: string | null
          analysis_date?: string
          client_confirmation?: boolean | null
          client_confirmation_date?: string | null
          created_at?: string | null
          id?: string
          observations?: string | null
          requirement_id: string
          responsible_users?: Json | null
          result: string
          updated_at?: string | null
          verifications?: Json | null
        }
        Update: {
          actions_needed?: string | null
          analysis_date?: string
          client_confirmation?: boolean | null
          client_confirmation_date?: string | null
          created_at?: string | null
          id?: string
          observations?: string | null
          requirement_id?: string
          responsible_users?: Json | null
          result?: string
          updated_at?: string | null
          verifications?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "requirement_critical_analysis_requirement_id_fkey"
            columns: ["requirement_id"]
            isOneToOne: false
            referencedRelation: "customer_requirements"
            referencedColumns: ["id"]
          },
        ]
      }
      risk_categories_by_standard: {
        Row: {
          category_name: string
          color: string | null
          created_at: string | null
          description: string | null
          id: string
          standard: string
        }
        Insert: {
          category_name: string
          color?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          standard: string
        }
        Update: {
          category_name?: string
          color?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          standard?: string
        }
        Relationships: []
      }
      risks_opportunities: {
        Row: {
          applicable_standards: string[] | null
          category_iso_14001: string | null
          category_iso_45001: string | null
          category_iso_9001: string | null
          context: string | null
          created_at: string
          deadline: string | null
          description: string
          document_ids: string[] | null
          id: string
          impact: number
          indicator_id: string | null
          non_conformity_id: string | null
          priority: string
          probability: number
          proposed_action: string | null
          responsible_id: string
          specific_fields: Json | null
          status: string
          system_type: string | null
          type: string
          updated_at: string
        }
        Insert: {
          applicable_standards?: string[] | null
          category_iso_14001?: string | null
          category_iso_45001?: string | null
          category_iso_9001?: string | null
          context?: string | null
          created_at?: string
          deadline?: string | null
          description: string
          document_ids?: string[] | null
          id?: string
          impact: number
          indicator_id?: string | null
          non_conformity_id?: string | null
          priority: string
          probability: number
          proposed_action?: string | null
          responsible_id: string
          specific_fields?: Json | null
          status?: string
          system_type?: string | null
          type: string
          updated_at?: string
        }
        Update: {
          applicable_standards?: string[] | null
          category_iso_14001?: string | null
          category_iso_45001?: string | null
          category_iso_9001?: string | null
          context?: string | null
          created_at?: string
          deadline?: string | null
          description?: string
          document_ids?: string[] | null
          id?: string
          impact?: number
          indicator_id?: string | null
          non_conformity_id?: string | null
          priority?: string
          probability?: number
          proposed_action?: string | null
          responsible_id?: string
          specific_fields?: Json | null
          status?: string
          system_type?: string | null
          type?: string
          updated_at?: string
        }
        Relationships: []
      }
      satisfaction_kpis: {
        Row: {
          calculation_method: string | null
          created_at: string | null
          current_value: number | null
          description: string | null
          id: string
          kpi_type: string
          last_calculated_at: string | null
          measurement_frequency: string | null
          name: string
          standard: string
          target_value: number | null
          updated_at: string | null
        }
        Insert: {
          calculation_method?: string | null
          created_at?: string | null
          current_value?: number | null
          description?: string | null
          id?: string
          kpi_type: string
          last_calculated_at?: string | null
          measurement_frequency?: string | null
          name: string
          standard: string
          target_value?: number | null
          updated_at?: string | null
        }
        Update: {
          calculation_method?: string | null
          created_at?: string | null
          current_value?: number | null
          description?: string | null
          id?: string
          kpi_type?: string
          last_calculated_at?: string | null
          measurement_frequency?: string | null
          name?: string
          standard?: string
          target_value?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      sessions: {
        Row: {
          created_at: string | null
          expires_at: string
          id: string
          ip_address: string | null
          token: string
          user_agent: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          expires_at: string
          id?: string
          ip_address?: string | null
          token: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          expires_at?: string
          id?: string
          ip_address?: string | null
          token?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sessions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_auth"
            referencedColumns: ["id"]
          },
        ]
      }
      specialized_approvers: {
        Row: {
          active: boolean | null
          applicable_standards: string[]
          created_at: string | null
          id: string
          specialization: string
          user_id: string
          user_name: string
        }
        Insert: {
          active?: boolean | null
          applicable_standards: string[]
          created_at?: string | null
          id?: string
          specialization: string
          user_id: string
          user_name: string
        }
        Update: {
          active?: boolean | null
          applicable_standards?: string[]
          created_at?: string | null
          id?: string
          specialization?: string
          user_id?: string
          user_name?: string
        }
        Relationships: []
      }
      specialized_document_approvers: {
        Row: {
          applicable_standards: string[]
          created_at: string | null
          department: string | null
          id: string
          is_active: boolean | null
          specialization: string
          user_id: string
          user_name: string
        }
        Insert: {
          applicable_standards: string[]
          created_at?: string | null
          department?: string | null
          id?: string
          is_active?: boolean | null
          specialization: string
          user_id: string
          user_name: string
        }
        Update: {
          applicable_standards?: string[]
          created_at?: string | null
          department?: string | null
          id?: string
          is_active?: boolean | null
          specialization?: string
          user_id?: string
          user_name?: string
        }
        Relationships: []
      }
      stakeholders: {
        Row: {
          applicable_standards: string[] | null
          category: string
          contact_info: Json | null
          created_at: string | null
          department: string | null
          geographic_location: string | null
          id: string
          is_active: boolean | null
          name: string
          position: string | null
          type: string
          updated_at: string | null
        }
        Insert: {
          applicable_standards?: string[] | null
          category: string
          contact_info?: Json | null
          created_at?: string | null
          department?: string | null
          geographic_location?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          position?: string | null
          type: string
          updated_at?: string | null
        }
        Update: {
          applicable_standards?: string[] | null
          category?: string
          contact_info?: Json | null
          created_at?: string | null
          department?: string | null
          geographic_location?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          position?: string | null
          type?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      subscription_plans: {
        Row: {
          ativo: boolean | null
          created_at: string | null
          descricao: string | null
          id: string
          nome: string
          preco_mensal: number | null
          usuarios_inclusos: number
        }
        Insert: {
          ativo?: boolean | null
          created_at?: string | null
          descricao?: string | null
          id?: string
          nome: string
          preco_mensal?: number | null
          usuarios_inclusos: number
        }
        Update: {
          ativo?: boolean | null
          created_at?: string | null
          descricao?: string | null
          id?: string
          nome?: string
          preco_mensal?: number | null
          usuarios_inclusos?: number
        }
        Relationships: []
      }
      supplier_alerts: {
        Row: {
          alert_type: string
          created_at: string | null
          due_date: string | null
          id: string
          message: string
          priority: string
          resolved: boolean | null
          resolved_at: string | null
          supplier_id: string | null
        }
        Insert: {
          alert_type: string
          created_at?: string | null
          due_date?: string | null
          id?: string
          message: string
          priority?: string
          resolved?: boolean | null
          resolved_at?: string | null
          supplier_id?: string | null
        }
        Update: {
          alert_type?: string
          created_at?: string | null
          due_date?: string | null
          id?: string
          message?: string
          priority?: string
          resolved?: boolean | null
          resolved_at?: string | null
          supplier_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "supplier_alerts_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      supplier_evaluation_criteria_by_standard: {
        Row: {
          created_at: string | null
          criterion_description: string | null
          criterion_name: string
          default_weight: number | null
          id: string
          is_mandatory: boolean | null
          legal_requirement_ref: string | null
          standard: string
          supplier_category: string
        }
        Insert: {
          created_at?: string | null
          criterion_description?: string | null
          criterion_name: string
          default_weight?: number | null
          id?: string
          is_mandatory?: boolean | null
          legal_requirement_ref?: string | null
          standard: string
          supplier_category: string
        }
        Update: {
          created_at?: string | null
          criterion_description?: string | null
          criterion_name?: string
          default_weight?: number | null
          id?: string
          is_mandatory?: boolean | null
          legal_requirement_ref?: string | null
          standard?: string
          supplier_category?: string
        }
        Relationships: []
      }
      supplier_evaluations: {
        Row: {
          certification_verification: Json | null
          created_at: string | null
          date: string | null
          environmental_assessment: Json | null
          evidence_urls: string[] | null
          final_score: number | null
          id: string
          improvement_recommendations: string[] | null
          legal_compliance_check: Json | null
          method: Database["public"]["Enums"]["evaluation_method"]
          responsible_id: string | null
          safety_assessment: Json | null
          scores: Json | null
          status: Database["public"]["Enums"]["evaluation_status"]
          supplier_id: string
          updated_at: string | null
        }
        Insert: {
          certification_verification?: Json | null
          created_at?: string | null
          date?: string | null
          environmental_assessment?: Json | null
          evidence_urls?: string[] | null
          final_score?: number | null
          id?: string
          improvement_recommendations?: string[] | null
          legal_compliance_check?: Json | null
          method: Database["public"]["Enums"]["evaluation_method"]
          responsible_id?: string | null
          safety_assessment?: Json | null
          scores?: Json | null
          status: Database["public"]["Enums"]["evaluation_status"]
          supplier_id: string
          updated_at?: string | null
        }
        Update: {
          certification_verification?: Json | null
          created_at?: string | null
          date?: string | null
          environmental_assessment?: Json | null
          evidence_urls?: string[] | null
          final_score?: number | null
          id?: string
          improvement_recommendations?: string[] | null
          legal_compliance_check?: Json | null
          method?: Database["public"]["Enums"]["evaluation_method"]
          responsible_id?: string | null
          safety_assessment?: Json | null
          scores?: Json | null
          status?: Database["public"]["Enums"]["evaluation_status"]
          supplier_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "supplier_evaluations_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      supplier_performance: {
        Row: {
          comments: string | null
          compliant: boolean | null
          created_at: string | null
          created_by: string | null
          delivery_date: string | null
          id: string
          non_conformity_id: string | null
          product_service: string
          quantity: number | null
          supplier_id: string
        }
        Insert: {
          comments?: string | null
          compliant?: boolean | null
          created_at?: string | null
          created_by?: string | null
          delivery_date?: string | null
          id?: string
          non_conformity_id?: string | null
          product_service: string
          quantity?: number | null
          supplier_id: string
        }
        Update: {
          comments?: string | null
          compliant?: boolean | null
          created_at?: string | null
          created_by?: string | null
          delivery_date?: string | null
          id?: string
          non_conformity_id?: string | null
          product_service?: string
          quantity?: number | null
          supplier_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "supplier_performance_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      supplier_required_documents: {
        Row: {
          applicable_standard: string
          created_at: string | null
          document_name: string
          document_type: string
          id: string
          is_mandatory: boolean | null
          legal_requirement_ref: string | null
          supplier_category: string
          validity_period_months: number | null
          verification_frequency_days: number | null
        }
        Insert: {
          applicable_standard: string
          created_at?: string | null
          document_name: string
          document_type: string
          id?: string
          is_mandatory?: boolean | null
          legal_requirement_ref?: string | null
          supplier_category: string
          validity_period_months?: number | null
          verification_frequency_days?: number | null
        }
        Update: {
          applicable_standard?: string
          created_at?: string | null
          document_name?: string
          document_type?: string
          id?: string
          is_mandatory?: boolean | null
          legal_requirement_ref?: string | null
          supplier_category?: string
          validity_period_months?: number | null
          verification_frequency_days?: number | null
        }
        Relationships: []
      }
      suppliers: {
        Row: {
          applicable_standards: string[] | null
          certifications: Json | null
          created_at: string | null
          created_by: string | null
          criticality_level: string | null
          document_urls: string[] | null
          email: string | null
          environmental_licenses: Json | null
          evaluation_criteria: Json | null
          evaluation_frequency: number | null
          id: string
          last_evaluation_date: string | null
          legal_requirements: Json | null
          location: string | null
          monitoring_frequency: number | null
          name: string
          next_evaluation_date: string | null
          phone: string | null
          responsible: string | null
          safety_certifications: Json | null
          status: Database["public"]["Enums"]["supplier_status"] | null
          supplier_category: string | null
          tax_id: string
          type: Database["public"]["Enums"]["supplier_type"]
          updated_at: string | null
        }
        Insert: {
          applicable_standards?: string[] | null
          certifications?: Json | null
          created_at?: string | null
          created_by?: string | null
          criticality_level?: string | null
          document_urls?: string[] | null
          email?: string | null
          environmental_licenses?: Json | null
          evaluation_criteria?: Json | null
          evaluation_frequency?: number | null
          id?: string
          last_evaluation_date?: string | null
          legal_requirements?: Json | null
          location?: string | null
          monitoring_frequency?: number | null
          name: string
          next_evaluation_date?: string | null
          phone?: string | null
          responsible?: string | null
          safety_certifications?: Json | null
          status?: Database["public"]["Enums"]["supplier_status"] | null
          supplier_category?: string | null
          tax_id: string
          type: Database["public"]["Enums"]["supplier_type"]
          updated_at?: string | null
        }
        Update: {
          applicable_standards?: string[] | null
          certifications?: Json | null
          created_at?: string | null
          created_by?: string | null
          criticality_level?: string | null
          document_urls?: string[] | null
          email?: string | null
          environmental_licenses?: Json | null
          evaluation_criteria?: Json | null
          evaluation_frequency?: number | null
          id?: string
          last_evaluation_date?: string | null
          legal_requirements?: Json | null
          location?: string | null
          monitoring_frequency?: number | null
          name?: string
          next_evaluation_date?: string | null
          phone?: string | null
          responsible?: string | null
          safety_certifications?: Json | null
          status?: Database["public"]["Enums"]["supplier_status"] | null
          supplier_category?: string | null
          tax_id?: string
          type?: Database["public"]["Enums"]["supplier_type"]
          updated_at?: string | null
        }
        Relationships: []
      }
      support_tickets: {
        Row: {
          created_at: string
          description: string
          email: string
          id: string
          last_response_at: string | null
          priority: string
          status: string
          subject: string
          updated_at: string
          user_id: string
          user_name: string
        }
        Insert: {
          created_at?: string
          description: string
          email: string
          id?: string
          last_response_at?: string | null
          priority?: string
          status?: string
          subject: string
          updated_at?: string
          user_id: string
          user_name: string
        }
        Update: {
          created_at?: string
          description?: string
          email?: string
          id?: string
          last_response_at?: string | null
          priority?: string
          status?: string
          subject?: string
          updated_at?: string
          user_id?: string
          user_name?: string
        }
        Relationships: []
      }
      survey_question_templates: {
        Row: {
          category: string
          created_at: string | null
          id: string
          is_mandatory: boolean | null
          options: Json | null
          order_index: number | null
          question_text: string
          question_type: string | null
          standard: string
          survey_type: string
          weight: number | null
        }
        Insert: {
          category: string
          created_at?: string | null
          id?: string
          is_mandatory?: boolean | null
          options?: Json | null
          order_index?: number | null
          question_text: string
          question_type?: string | null
          standard: string
          survey_type: string
          weight?: number | null
        }
        Update: {
          category?: string
          created_at?: string | null
          id?: string
          is_mandatory?: boolean | null
          options?: Json | null
          order_index?: number | null
          question_text?: string
          question_type?: string | null
          standard?: string
          survey_type?: string
          weight?: number | null
        }
        Relationships: []
      }
      training_participants: {
        Row: {
          created_at: string | null
          employee_id: string | null
          id: string
          training_plan_id: string | null
        }
        Insert: {
          created_at?: string | null
          employee_id?: string | null
          id?: string
          training_plan_id?: string | null
        }
        Update: {
          created_at?: string | null
          employee_id?: string | null
          id?: string
          training_plan_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "training_participants_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "training_participants_training_plan_id_fkey"
            columns: ["training_plan_id"]
            isOneToOne: false
            referencedRelation: "training_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      training_plans: {
        Row: {
          action_type: Database["public"]["Enums"]["training_action_type"]
          applicable_standard: string | null
          closure_date: string | null
          created_at: string | null
          duration: number | null
          evaluation_method:
            | Database["public"]["Enums"]["evaluation_method"]
            | null
          evaluation_result:
            | Database["public"]["Enums"]["evaluation_result"]
            | null
          evidence_urls: string[] | null
          execution_date: string | null
          id: string
          indicator_id: string | null
          is_awareness_training: boolean | null
          legal_requirement_id: string | null
          materials_urls: string[] | null
          origin: Database["public"]["Enums"]["training_origin"]
          origin_id: string | null
          planned_date: string | null
          responsible_id: string | null
          status: Database["public"]["Enums"]["training_status"] | null
          target_skill: string
          training_category: string | null
          updated_at: string | null
          validation_responsible_id: string | null
        }
        Insert: {
          action_type: Database["public"]["Enums"]["training_action_type"]
          applicable_standard?: string | null
          closure_date?: string | null
          created_at?: string | null
          duration?: number | null
          evaluation_method?:
            | Database["public"]["Enums"]["evaluation_method"]
            | null
          evaluation_result?:
            | Database["public"]["Enums"]["evaluation_result"]
            | null
          evidence_urls?: string[] | null
          execution_date?: string | null
          id?: string
          indicator_id?: string | null
          is_awareness_training?: boolean | null
          legal_requirement_id?: string | null
          materials_urls?: string[] | null
          origin: Database["public"]["Enums"]["training_origin"]
          origin_id?: string | null
          planned_date?: string | null
          responsible_id?: string | null
          status?: Database["public"]["Enums"]["training_status"] | null
          target_skill: string
          training_category?: string | null
          updated_at?: string | null
          validation_responsible_id?: string | null
        }
        Update: {
          action_type?: Database["public"]["Enums"]["training_action_type"]
          applicable_standard?: string | null
          closure_date?: string | null
          created_at?: string | null
          duration?: number | null
          evaluation_method?:
            | Database["public"]["Enums"]["evaluation_method"]
            | null
          evaluation_result?:
            | Database["public"]["Enums"]["evaluation_result"]
            | null
          evidence_urls?: string[] | null
          execution_date?: string | null
          id?: string
          indicator_id?: string | null
          is_awareness_training?: boolean | null
          legal_requirement_id?: string | null
          materials_urls?: string[] | null
          origin?: Database["public"]["Enums"]["training_origin"]
          origin_id?: string | null
          planned_date?: string | null
          responsible_id?: string | null
          status?: Database["public"]["Enums"]["training_status"] | null
          target_skill?: string
          training_category?: string | null
          updated_at?: string | null
          validation_responsible_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "training_plans_legal_requirement_id_fkey"
            columns: ["legal_requirement_id"]
            isOneToOne: false
            referencedRelation: "legal_training_requirements"
            referencedColumns: ["id"]
          },
        ]
      }
      user_organization_access: {
        Row: {
          access_level: string
          created_at: string
          expires_at: string | null
          granted_at: string
          granted_by: string | null
          id: string
          is_active: boolean
          organization_id: string
          regions: string[] | null
          specific_companies: string[] | null
          updated_at: string
          user_id: string
        }
        Insert: {
          access_level?: string
          created_at?: string
          expires_at?: string | null
          granted_at?: string
          granted_by?: string | null
          id?: string
          is_active?: boolean
          organization_id: string
          regions?: string[] | null
          specific_companies?: string[] | null
          updated_at?: string
          user_id: string
        }
        Update: {
          access_level?: string
          created_at?: string
          expires_at?: string | null
          granted_at?: string
          granted_by?: string | null
          id?: string
          is_active?: boolean
          organization_id?: string
          regions?: string[] | null
          specific_companies?: string[] | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_organization_access_granted_by_fkey"
            columns: ["granted_by"]
            isOneToOne: false
            referencedRelation: "users_auth"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_organization_access_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_organization_access_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_auth"
            referencedColumns: ["id"]
          },
        ]
      }
      user_permissions: {
        Row: {
          access: string
          aprovador: boolean
          created_at: string | null
          elaborador: boolean
          id: string
          module_key: string
          revisor: boolean
          updated_at: string | null
          user_id: string
        }
        Insert: {
          access: string
          aprovador?: boolean
          created_at?: string | null
          elaborador?: boolean
          id?: string
          module_key: string
          revisor?: boolean
          updated_at?: string | null
          user_id: string
        }
        Update: {
          access?: string
          aprovador?: boolean
          created_at?: string | null
          elaborador?: boolean
          id?: string
          module_key?: string
          revisor?: boolean
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_permissions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_auth"
            referencedColumns: ["id"]
          },
        ]
      }
      users_auth: {
        Row: {
          active: boolean
          created_at: string | null
          email: string
          full_name: string | null
          id: string
          password_hash: string
          primary_organization_id: string | null
          role: string
          status_history: Json | null
          updated_at: string | null
          username: string
        }
        Insert: {
          active?: boolean
          created_at?: string | null
          email: string
          full_name?: string | null
          id?: string
          password_hash: string
          primary_organization_id?: string | null
          role: string
          status_history?: Json | null
          updated_at?: string | null
          username: string
        }
        Update: {
          active?: boolean
          created_at?: string | null
          email?: string
          full_name?: string | null
          id?: string
          password_hash?: string
          primary_organization_id?: string | null
          role?: string
          status_history?: Json | null
          updated_at?: string | null
          username?: string
        }
        Relationships: [
          {
            foreignKeyName: "users_auth_primary_organization_id_fkey"
            columns: ["primary_organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      corrective_preventive_actions_stats: {
        Row: {
          avg_days_to_complete: number | null
          completed_actions: number | null
          completed_on_time: number | null
          on_time_completion_percentage: number | null
          open_actions: number | null
          overdue_actions: number | null
          total_completed: number | null
        }
        Relationships: []
      }
    }
    Functions: {
      calculate_next_maintenance_date: {
        Args: {
          equipment_type_param: string
          standard_param: string
          criticality_param: string
          last_maintenance_date: string
        }
        Returns: string
      }
      calculate_weighted_score_by_standard: {
        Args: {
          standard_param: string
          category_param: string
          scores_param: Json
        }
        Returns: number
      }
      check_login_attempts: {
        Args: { email_param: string; lockout_minutes: number }
        Returns: Json
      }
      create_master_user: {
        Args: {
          id_param: string
          username_param: string
          email_param: string
          password_hash_param: string
        }
        Returns: Json
      }
      create_non_conformity: {
        Args: {
          code: string
          title: string
          description: string
          type: string
          area: string
          origin: string
          origin_details: string
          status: string
          priority: string
          registration_date: string
          occurrence_date: string
          progress: number
          created_by: string
          responsible_for_analysis: string[]
          followers: string[]
          assigned_to: string[]
          root_cause_category?: string
          root_cause_description?: string
          action_plan_description?: string
        }
        Returns: Json
      }
      create_session: {
        Args: {
          user_id_param: string
          token_param: string
          expires_at_param: string
          ip_address_param: string
          user_agent_param: string
        }
        Returns: Json
      }
      create_user: {
        Args: {
          username_param: string
          email_param: string
          password_hash_param: string
          role_param: string
        }
        Returns: Json
      }
      delete_user_with_log: {
        Args: {
          user_id_param: string
          reason_param: string
          deleted_by_param: string
        }
        Returns: Json
      }
      generate_custom_url: {
        Args: { nome_fantasia: string }
        Returns: string
      }
      get_all_support_tickets: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          description: string
          email: string
          id: string
          last_response_at: string | null
          priority: string
          status: string
          subject: string
          updated_at: string
          user_id: string
          user_name: string
        }[]
      }
      get_company_hierarchy: {
        Args: { organization_id_param: string }
        Returns: {
          company_id: string
          company_name: string
          parent_id: string
          company_type: string
          region: string
          level: number
        }[]
      }
      get_deletion_logs: {
        Args: Record<PropertyKey, never>
        Returns: {
          id: string
          user_id: string
          table_name: string
          record_id: string
          record_data: Json
          reason: string
          created_at: string
          users_auth: Json
        }[]
      }
      get_partner_clients: {
        Args: { partner_id: string }
        Returns: {
          id: string
          name: string
          email: string
          company_name: string
          subscription_id: string
          subscription_status: string
          created_at: string
        }[]
      }
      get_partner_commissions: {
        Args: { partner_id: string }
        Returns: {
          amount: number
          client_id: string
          created_at: string
          id: string
          partner_id: string
          payment_date: string | null
          payment_notes: string | null
          percentage: number
          reference_period: string
          status: string
          subscription_id: string
        }[]
      }
      get_satisfaction_stats: {
        Args: Record<PropertyKey, never>
        Returns: {
          total_surveys: number
          active_surveys: number
          total_responses: number
          avg_satisfaction: number
          response_rate: number
        }[]
      }
      get_user_organizations: {
        Args: { user_id_param: string }
        Returns: {
          organization_id: string
          organization_name: string
          access_level: string
          companies: Json
        }[]
      }
      get_user_permissions: {
        Args: { user_id_param: string }
        Returns: {
          access: string
          aprovador: boolean
          created_at: string | null
          elaborador: boolean
          id: string
          module_key: string
          revisor: boolean
          updated_at: string | null
          user_id: string
        }[]
      }
      get_user_substitution_history: {
        Args: { user_id_param: string }
        Returns: {
          id: string
          email: string
          previous_user_id: string
          previous_username: string
          new_user_id: string
          new_username: string
          substituted_at: string
        }[]
      }
      get_users: {
        Args: Record<PropertyKey, never>
        Returns: {
          active: boolean
          created_at: string | null
          email: string
          full_name: string | null
          id: string
          password_hash: string
          primary_organization_id: string | null
          role: string
          status_history: Json | null
          updated_at: string | null
          username: string
        }[]
      }
      insert_non_conformity: {
        Args: { data_json: Json }
        Returns: Json
      }
      insert_non_conformity_v2: {
        Args: { data_json: Json }
        Returns: Json
      }
      log_login_attempt: {
        Args: {
          email_param: string
          successful_param: boolean
          ip_address_param: string
          user_agent_param: string
        }
        Returns: undefined
      }
      register_complete_client: {
        Args: {
          p_name: string
          p_nome_fantasia: string
          p_cnpj: string
          p_company_name?: string
          p_endereco_logradouro?: string
          p_endereco_numero?: string
          p_endereco_complemento?: string
          p_endereco_bairro?: string
          p_endereco_cidade?: string
          p_endereco_estado?: string
          p_endereco_cep?: string
          p_plano?: string
          p_data_vencimento?: string
          p_contacts?: Json
        }
        Returns: Json
      }
      search_users: {
        Args: {
          search_term?: string
          status_filter?: string
          role_filter?: string
        }
        Returns: {
          active: boolean
          created_at: string | null
          email: string
          full_name: string | null
          id: string
          password_hash: string
          primary_organization_id: string | null
          role: string
          status_history: Json | null
          updated_at: string | null
          username: string
        }[]
      }
      substitute_user: {
        Args: {
          email_param: string
          new_username_param: string
          new_full_name_param: string
          new_password_hash_param: string
          role_param: string
          substituted_by_param: string
        }
        Returns: Json
      }
      substitute_user_v2: {
        Args: {
          email_param: string
          new_username_param: string
          new_full_name_param: string
          new_password_hash_param: string
          role_param: string
          substituted_by_param: string
        }
        Returns: Json
      }
      toggle_user_status: {
        Args: { user_id_param: string; changed_by_param: string }
        Returns: Json
      }
      unaccent: {
        Args: { "": string }
        Returns: string
      }
      unaccent_init: {
        Args: { "": unknown }
        Returns: unknown
      }
      update_ticket_status: {
        Args: { ticket_id: string; new_status: string }
        Returns: boolean
      }
      update_user_permission: {
        Args: {
          user_id_param: string
          module_key_param: string
          access_param: string
          elaborador_param: boolean
          revisor_param: boolean
          aprovador_param: boolean
        }
        Returns: Json
      }
      verify_session_token: {
        Args: { token_param: string }
        Returns: Json
      }
      verify_user_credentials: {
        Args: { email_param: string; password_hash_param: string }
        Returns: Json
      }
    }
    Enums: {
      competence_status: "Competent" | "Partial" | "NotCompetent"
      document_type:
        | "procedimento"
        | "instrucao_trabalho"
        | "formulario"
        | "manual"
      evaluation_method: "Test" | "Practical" | "Indicator"
      evaluation_result: "Approved" | "Rejected" | "Retry"
      evaluation_status: "Approved" | "Conditional" | "Rejected"
      skill_level: "Basic" | "Intermediate" | "Advanced"
      supplier_status:
        | "UnderEvaluation"
        | "Approved"
        | "Conditional"
        | "Rejected"
        | "Suspended"
      supplier_type: "RawMaterial" | "Service" | "FinishedProduct" | "Other"
      training_action_type:
        | "InternalTraining"
        | "ExternalTraining"
        | "OnTheJob"
        | "Certification"
      training_origin:
        | "NonConformity"
        | "Audit"
        | "Risks"
        | "Indicators"
        | "Calibration"
        | "NewProfile"
        | "Other"
      training_status: "Pending" | "InProgress" | "Completed"
      user_role:
        | "admin"
        | "registrador"
        | "responsavel"
        | "seguidor"
        | "visualizador"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      competence_status: ["Competent", "Partial", "NotCompetent"],
      document_type: [
        "procedimento",
        "instrucao_trabalho",
        "formulario",
        "manual",
      ],
      evaluation_method: ["Test", "Practical", "Indicator"],
      evaluation_result: ["Approved", "Rejected", "Retry"],
      evaluation_status: ["Approved", "Conditional", "Rejected"],
      skill_level: ["Basic", "Intermediate", "Advanced"],
      supplier_status: [
        "UnderEvaluation",
        "Approved",
        "Conditional",
        "Rejected",
        "Suspended",
      ],
      supplier_type: ["RawMaterial", "Service", "FinishedProduct", "Other"],
      training_action_type: [
        "InternalTraining",
        "ExternalTraining",
        "OnTheJob",
        "Certification",
      ],
      training_origin: [
        "NonConformity",
        "Audit",
        "Risks",
        "Indicators",
        "Calibration",
        "NewProfile",
        "Other",
      ],
      training_status: ["Pending", "InProgress", "Completed"],
      user_role: [
        "admin",
        "registrador",
        "responsavel",
        "seguidor",
        "visualizador",
      ],
    },
  },
} as const
