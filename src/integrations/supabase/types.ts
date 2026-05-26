export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      ai_actions_log: {
        Row: {
          after_state: Json | null
          before_state: Json | null
          decided_at: string
          decided_by: string
          decision: Database["public"]["Enums"]["ai_action_decision"]
          effect_record_id: string | null
          effect_table: string | null
          id: string
          suggestion_id: string
          tenant_id: string | null
        }
        Insert: {
          after_state?: Json | null
          before_state?: Json | null
          decided_at?: string
          decided_by: string
          decision: Database["public"]["Enums"]["ai_action_decision"]
          effect_record_id?: string | null
          effect_table?: string | null
          id?: string
          suggestion_id: string
          tenant_id?: string | null
        }
        Update: {
          after_state?: Json | null
          before_state?: Json | null
          decided_at?: string
          decided_by?: string
          decision?: Database["public"]["Enums"]["ai_action_decision"]
          effect_record_id?: string | null
          effect_table?: string | null
          id?: string
          suggestion_id?: string
          tenant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_actions_log_suggestion_id_fkey"
            columns: ["suggestion_id"]
            isOneToOne: false
            referencedRelation: "ai_suggestions"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_agent_config: {
        Row: {
          agent: Database["public"]["Enums"]["ai_agent_kind"]
          enabled: boolean
          max_tokens_out: number
          model: string
          notes: string | null
          rate_limit_per_min: number
          system_prompt_version: string
          temperature: number
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          agent: Database["public"]["Enums"]["ai_agent_kind"]
          enabled?: boolean
          max_tokens_out?: number
          model?: string
          notes?: string | null
          rate_limit_per_min?: number
          system_prompt_version?: string
          temperature?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          agent?: Database["public"]["Enums"]["ai_agent_kind"]
          enabled?: boolean
          max_tokens_out?: number
          model?: string
          notes?: string | null
          rate_limit_per_min?: number
          system_prompt_version?: string
          temperature?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      ai_alerts: {
        Row: {
          acknowledged_at: string | null
          acknowledged_by: string | null
          body: string | null
          context: Json | null
          created_at: string
          id: string
          kind: Database["public"]["Enums"]["ai_alert_kind"]
          severity: Database["public"]["Enums"]["ai_alert_severity"]
          status: Database["public"]["Enums"]["ai_alert_status"]
          tenant_id: string | null
          title: string
        }
        Insert: {
          acknowledged_at?: string | null
          acknowledged_by?: string | null
          body?: string | null
          context?: Json | null
          created_at?: string
          id?: string
          kind: Database["public"]["Enums"]["ai_alert_kind"]
          severity: Database["public"]["Enums"]["ai_alert_severity"]
          status?: Database["public"]["Enums"]["ai_alert_status"]
          tenant_id?: string | null
          title: string
        }
        Update: {
          acknowledged_at?: string | null
          acknowledged_by?: string | null
          body?: string | null
          context?: Json | null
          created_at?: string
          id?: string
          kind?: Database["public"]["Enums"]["ai_alert_kind"]
          severity?: Database["public"]["Enums"]["ai_alert_severity"]
          status?: Database["public"]["Enums"]["ai_alert_status"]
          tenant_id?: string | null
          title?: string
        }
        Relationships: []
      }
      ai_chat_ui_events: {
        Row: {
          agent: string
          created_at: string
          cta_href: string | null
          duration_ms: number | null
          error_key: string | null
          event_type: string
          id: string
          lang: string
          message_count: number | null
          page_path: string
          session_id: string
        }
        Insert: {
          agent?: string
          created_at?: string
          cta_href?: string | null
          duration_ms?: number | null
          error_key?: string | null
          event_type: string
          id?: string
          lang: string
          message_count?: number | null
          page_path: string
          session_id: string
        }
        Update: {
          agent?: string
          created_at?: string
          cta_href?: string | null
          duration_ms?: number | null
          error_key?: string | null
          event_type?: string
          id?: string
          lang?: string
          message_count?: number | null
          page_path?: string
          session_id?: string
        }
        Relationships: []
      }
      ai_interactions: {
        Row: {
          agent: Database["public"]["Enums"]["ai_agent_kind"]
          created_at: string
          error_code: string | null
          id: string
          lang: Database["public"]["Enums"]["ai_lang"] | null
          latency_ms: number | null
          model: string
          prompt_user_excerpt: string | null
          response_excerpt: string | null
          session_id: string | null
          status: Database["public"]["Enums"]["ai_interaction_status"]
          tenant_id: string | null
          tokens_in: number | null
          tokens_out: number | null
          user_id: string | null
        }
        Insert: {
          agent: Database["public"]["Enums"]["ai_agent_kind"]
          created_at?: string
          error_code?: string | null
          id?: string
          lang?: Database["public"]["Enums"]["ai_lang"] | null
          latency_ms?: number | null
          model: string
          prompt_user_excerpt?: string | null
          response_excerpt?: string | null
          session_id?: string | null
          status: Database["public"]["Enums"]["ai_interaction_status"]
          tenant_id?: string | null
          tokens_in?: number | null
          tokens_out?: number | null
          user_id?: string | null
        }
        Update: {
          agent?: Database["public"]["Enums"]["ai_agent_kind"]
          created_at?: string
          error_code?: string | null
          id?: string
          lang?: Database["public"]["Enums"]["ai_lang"] | null
          latency_ms?: number | null
          model?: string
          prompt_user_excerpt?: string | null
          response_excerpt?: string | null
          session_id?: string | null
          status?: Database["public"]["Enums"]["ai_interaction_status"]
          tenant_id?: string | null
          tokens_in?: number | null
          tokens_out?: number | null
          user_id?: string | null
        }
        Relationships: []
      }
      ai_suggestions: {
        Row: {
          agent: Database["public"]["Enums"]["ai_agent_kind"]
          confidence: number | null
          created_at: string
          created_by_interaction_id: string | null
          final_payload: Json | null
          id: string
          payload: Json
          prospect_key: string
          rationale: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: Database["public"]["Enums"]["ai_suggestion_status"]
          suggestion_type: Database["public"]["Enums"]["ai_suggestion_type"]
          tenant_id: string | null
        }
        Insert: {
          agent: Database["public"]["Enums"]["ai_agent_kind"]
          confidence?: number | null
          created_at?: string
          created_by_interaction_id?: string | null
          final_payload?: Json | null
          id?: string
          payload: Json
          prospect_key: string
          rationale?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["ai_suggestion_status"]
          suggestion_type: Database["public"]["Enums"]["ai_suggestion_type"]
          tenant_id?: string | null
        }
        Update: {
          agent?: Database["public"]["Enums"]["ai_agent_kind"]
          confidence?: number | null
          created_at?: string
          created_by_interaction_id?: string | null
          final_payload?: Json | null
          id?: string
          payload?: Json
          prospect_key?: string
          rationale?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["ai_suggestion_status"]
          suggestion_type?: Database["public"]["Enums"]["ai_suggestion_type"]
          tenant_id?: string | null
        }
        Relationships: []
      }
      audit_requests: {
        Row: {
          company: string | null
          context: string | null
          country: string | null
          created_at: string
          email: string
          fleet_size: string | null
          full_name: string
          id: string
          phone: string | null
          position: string | null
          sector: string | null
          selected_pack: string
          status: string
        }
        Insert: {
          company?: string | null
          context?: string | null
          country?: string | null
          created_at?: string
          email: string
          fleet_size?: string | null
          full_name: string
          id?: string
          phone?: string | null
          position?: string | null
          sector?: string | null
          selected_pack?: string
          status?: string
        }
        Update: {
          company?: string | null
          context?: string | null
          country?: string | null
          created_at?: string
          email?: string
          fleet_size?: string | null
          full_name?: string
          id?: string
          phone?: string | null
          position?: string | null
          sector?: string | null
          selected_pack?: string
          status?: string
        }
        Relationships: []
      }
      certified_auditors: {
        Row: {
          bio: string | null
          certification_id: string
          created_at: string
          first_name: string
          id: string
          is_active: boolean
          last_name: string
          photo_url: string | null
          region: string
          specialization: string
          status: string
          updated_at: string
          validity_date: string
        }
        Insert: {
          bio?: string | null
          certification_id: string
          created_at?: string
          first_name: string
          id?: string
          is_active?: boolean
          last_name: string
          photo_url?: string | null
          region: string
          specialization: string
          status?: string
          updated_at?: string
          validity_date: string
        }
        Update: {
          bio?: string | null
          certification_id?: string
          created_at?: string
          first_name?: string
          id?: string
          is_active?: boolean
          last_name?: string
          photo_url?: string | null
          region?: string
          specialization?: string
          status?: string
          updated_at?: string
          validity_date?: string
        }
        Relationships: []
      }
      contact_submissions: {
        Row: {
          company: string | null
          created_at: string
          email: string
          first_name: string
          id: string
          last_name: string
          message: string
          phone: string | null
          reason: string
          status: string
        }
        Insert: {
          company?: string | null
          created_at?: string
          email: string
          first_name: string
          id?: string
          last_name: string
          message: string
          phone?: string | null
          reason: string
          status?: string
        }
        Update: {
          company?: string | null
          created_at?: string
          email?: string
          first_name?: string
          id?: string
          last_name?: string
          message?: string
          phone?: string | null
          reason?: string
          status?: string
        }
        Relationships: []
      }
      demo_requests: {
        Row: {
          company: string | null
          created_at: string
          email: string
          first_name: string
          fleet_size: string | null
          id: string
          last_name: string
          needs: string | null
          phone: string | null
          sector: string | null
          status: string
        }
        Insert: {
          company?: string | null
          created_at?: string
          email: string
          first_name: string
          fleet_size?: string | null
          id?: string
          last_name: string
          needs?: string | null
          phone?: string | null
          sector?: string | null
          status?: string
        }
        Update: {
          company?: string | null
          created_at?: string
          email?: string
          first_name?: string
          fleet_size?: string | null
          id?: string
          last_name?: string
          needs?: string | null
          phone?: string | null
          sector?: string | null
          status?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string
          first_name: string | null
          id: string
          last_name: string | null
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email: string
          first_name?: string | null
          id: string
          last_name?: string | null
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string
          first_name?: string | null
          id?: string
          last_name?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      prospect_annotations: {
        Row: {
          assigned_to: string | null
          created_at: string
          created_by: string | null
          crm_status: string
          id: string
          internal_note: string | null
          prospect_key: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          assigned_to?: string | null
          created_at?: string
          created_by?: string | null
          crm_status?: string
          id?: string
          internal_note?: string | null
          prospect_key: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          assigned_to?: string | null
          created_at?: string
          created_by?: string | null
          crm_status?: string
          id?: string
          internal_note?: string | null
          prospect_key?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      prospects_unified: {
        Row: {
          company: string | null
          country: string | null
          created_at: string | null
          email: string | null
          first_name: string | null
          fleet_size: string | null
          full_name: string | null
          id: string | null
          last_name: string | null
          phone: string | null
          prospect_key: string | null
          sector: string | null
          selected_pack: string | null
          source: string | null
          status: string | null
          topic: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      ai_action_decision: "accepted" | "modified" | "rejected"
      ai_agent_kind: "relation_clients" | "commercial" | "superviseur"
      ai_alert_kind:
        | "prospect_orphan"
        | "suspicious_prompt"
        | "bypass_attempt"
        | "quality_drop"
        | "cost_spike"
        | "config_change"
      ai_alert_severity: "info" | "warn" | "critical"
      ai_alert_status: "open" | "ack" | "closed"
      ai_interaction_status: "ok" | "error" | "blocked"
      ai_lang: "fr" | "en"
      ai_suggestion_status:
        | "pending"
        | "accepted"
        | "modified"
        | "rejected"
        | "expired"
      ai_suggestion_type:
        | "crm_status"
        | "assignment"
        | "internal_note"
        | "relance_draft"
        | "briefing"
        | "priority"
      app_role: "admin" | "supervisor" | "commercial" | "viewer"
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
      ai_action_decision: ["accepted", "modified", "rejected"],
      ai_agent_kind: ["relation_clients", "commercial", "superviseur"],
      ai_alert_kind: [
        "prospect_orphan",
        "suspicious_prompt",
        "bypass_attempt",
        "quality_drop",
        "cost_spike",
        "config_change",
      ],
      ai_alert_severity: ["info", "warn", "critical"],
      ai_alert_status: ["open", "ack", "closed"],
      ai_interaction_status: ["ok", "error", "blocked"],
      ai_lang: ["fr", "en"],
      ai_suggestion_status: [
        "pending",
        "accepted",
        "modified",
        "rejected",
        "expired",
      ],
      ai_suggestion_type: [
        "crm_status",
        "assignment",
        "internal_note",
        "relance_draft",
        "briefing",
        "priority",
      ],
      app_role: ["admin", "supervisor", "commercial", "viewer"],
    },
  },
} as const
