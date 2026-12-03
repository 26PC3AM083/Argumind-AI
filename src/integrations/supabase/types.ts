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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      achievements: {
        Row: {
          code: string
          created_at: string
          criteria: NonNullable<Json>
          description: string
          icon: string
          title: string
          xp_reward: number
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          criteria?: NonNullable<Json>
          description: string
          icon?: string
          title: string
          xp_reward?: number
        }
        Update: {
          code?: string
          created_at?: string
          criteria?: NonNullable<Json>
          description?: string
          icon?: string
          title?: string
          xp_reward?: number
        }
        Relationships: []
      }
      arena_stats: {
        Row: {
          current_rank: string
          losses: number
          rank_points: number
          survival_best: number
          tournament_progress: NonNullable<Json>
          updated_at: string
          user_id: string
          wins: number
        }
        ComputedFields: never
        Insert: {
          current_rank?: string
          losses?: number
          rank_points?: number
          survival_best?: number
          tournament_progress?: NonNullable<Json>
          updated_at?: string
          user_id: string
          wins?: number
        }
        Update: {
          current_rank?: string
          losses?: number
          rank_points?: number
          survival_best?: number
          tournament_progress?: NonNullable<Json>
          updated_at?: string
          user_id?: string
          wins?: number
        }
        Relationships: []
      }
      daily_challenges: {
        Row: {
          category: string
          created_at: string
          date: string
          id: string
          prompt: string
          topic: string
          xp_bonus: number
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          date: string
          id?: string
          prompt: string
          topic: string
          xp_bonus?: number
        }
        Update: {
          category?: string
          created_at?: string
          date?: string
          id?: string
          prompt?: string
          topic?: string
          xp_bonus?: number
        }
        Relationships: []
      }
      debate_messages: {
        Row: {
          content: string
          created_at: string
          debate_id: string
          id: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          debate_id: string
          id?: string
          role: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          debate_id?: string
          id?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "debate_messages_debate_id_fkey"
            columns: ["debate_id"]
            isOneToOne: false
            referencedRelation: "debates"
            referencedColumns: ["id"]
          },
        ]
      }
      debates: {
        Row: {
          accuracy_score: number | null
          category: string
          communication_score: number | null
          created_at: string
          difficulty: string
          evaluation: Json | null
          id: string
          logic_score: number | null
          mode: string
          overall_score: number | null
          personality: string
          round: number | null
          status: string
          topic: string
          updated_at: string
          user_id: string
          won: boolean | null
        }
        ComputedFields: never
        Insert: {
          accuracy_score?: number | null
          category: string
          communication_score?: number | null
          created_at?: string
          difficulty: string
          evaluation?: Json | null
          id?: string
          logic_score?: number | null
          mode?: string
          overall_score?: number | null
          personality: string
          round?: number | null
          status?: string
          topic: string
          updated_at?: string
          user_id: string
          won?: boolean | null
        }
        Update: {
          accuracy_score?: number | null
          category?: string
          communication_score?: number | null
          created_at?: string
          difficulty?: string
          evaluation?: Json | null
          id?: string
          logic_score?: number | null
          mode?: string
          overall_score?: number | null
          personality?: string
          round?: number | null
          status?: string
          topic?: string
          updated_at?: string
          user_id?: string
          won?: boolean | null
        }
        Relationships: []
      }
      interview_sessions: {
        Row: {
          created_at: string
          feedback: Json | null
          id: string
          mode: string
          overall_score: number | null
          role_target: string | null
          scores: Json | null
          status: string
          transcript: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          feedback?: Json | null
          id?: string
          mode: string
          overall_score?: number | null
          role_target?: string | null
          scores?: Json | null
          status?: string
          transcript?: NonNullable<Json>
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          feedback?: Json | null
          id?: string
          mode?: string
          overall_score?: number | null
          role_target?: string | null
          scores?: Json | null
          status?: string
          transcript?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      learning_paths: {
        Row: {
          current_week: number
          generated_at: string
          updated_at: string
          user_id: string
          week_plan: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          current_week?: number
          generated_at?: string
          updated_at?: string
          user_id: string
          week_plan: NonNullable<Json>
        }
        Update: {
          current_week?: number
          generated_at?: string
          updated_at?: string
          user_id?: string
          week_plan?: NonNullable<Json>
        }
        Relationships: []
      }
      practice_sessions: {
        Row: {
          created_at: string
          duration_seconds: number | null
          feedback: Json | null
          id: string
          score: number | null
          skill: string
          topic: string | null
          user_id: string
          xp_earned: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          duration_seconds?: number | null
          feedback?: Json | null
          id?: string
          score?: number | null
          skill: string
          topic?: string | null
          user_id: string
          xp_earned?: number
        }
        Update: {
          created_at?: string
          duration_seconds?: number | null
          feedback?: Json | null
          id?: string
          score?: number | null
          skill?: string
          topic?: string | null
          user_id?: string
          xp_earned?: number
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          display_name: string | null
          id: string
          level: number
          streak: number
          updated_at: string
          xp: number
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          id: string
          level?: number
          streak?: number
          updated_at?: string
          xp?: number
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          level?: number
          streak?: number
          updated_at?: string
          xp?: number
        }
        Relationships: []
      }
      speech_sessions: {
        Row: {
          created_at: string
          feedback: Json | null
          id: string
          improved_speech: string | null
          overall_score: number | null
          scenario: string
          scores: Json | null
          transcript: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          feedback?: Json | null
          id?: string
          improved_speech?: string | null
          overall_score?: number | null
          scenario: string
          scores?: Json | null
          transcript: string
          user_id: string
        }
        Update: {
          created_at?: string
          feedback?: Json | null
          id?: string
          improved_speech?: string | null
          overall_score?: number | null
          scenario?: string
          scores?: Json | null
          transcript?: string
          user_id?: string
        }
        Relationships: []
      }
      streaks: {
        Row: {
          current: number
          last_active_date: string | null
          longest: number
          shields: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          current?: number
          last_active_date?: string | null
          longest?: number
          shields?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          current?: number
          last_active_date?: string | null
          longest?: number
          shields?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_achievements: {
        Row: {
          code: string
          id: string
          unlocked_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code: string
          id?: string
          unlocked_at?: string
          user_id: string
        }
        Update: {
          code?: string
          id?: string
          unlocked_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_achievements_code_fkey"
            columns: ["code"]
            isOneToOne: false
            referencedRelation: "achievements"
            referencedColumns: ["code"]
          },
        ]
      }
      user_daily_challenges: {
        Row: {
          challenge_id: string
          completed_at: string
          id: string
          score: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          challenge_id: string
          completed_at?: string
          id?: string
          score?: number | null
          user_id: string
        }
        Update: {
          challenge_id?: string
          completed_at?: string
          id?: string
          score?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_daily_challenges_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: false
            referencedRelation: "daily_challenges"
            referencedColumns: ["id"]
          },
        ]
      }
      user_preferences: {
        Row: {
          confidence_level: string | null
          created_at: string
          focus_skill: string | null
          onboarded: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          confidence_level?: string | null
          created_at?: string
          focus_skill?: string | null
          onboarded?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          confidence_level?: string | null
          created_at?: string
          focus_skill?: string | null
          onboarded?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      xp_events: {
        Row: {
          amount: number
          created_at: string
          id: string
          meta: NonNullable<Json>
          source: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          id?: string
          meta?: NonNullable<Json>
          source: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          meta?: NonNullable<Json>
          source?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      award_self_xp: {
        Args: { _amount: number; _meta?: Json; _source: string }
        Returns: {
          new_level: number
          new_xp: number
          streak_current: number
        }[]
      }
      award_xp: {
        Args: {
          _amount: number
          _meta?: Json
          _source: string
          _user_id: string
        }
        Returns: {
          new_level: number
          new_xp: number
          streak_current: number
        }[]
      }
    }
    Enums: {
      [_ in never]: never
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
