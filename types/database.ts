export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never;
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      graphql: {
        Args: { extensions?: Json; operationName?: string; query?: string; variables?: Json };
        Returns: Json;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
  public: {
    Tables: {
      character_sheet_sections: {
        Row: {
          body: string[];
          character_id: string;
          scenario_id: string;
          sort_order: number;
          title: string;
        };
        ComputedFields: never;
        Insert: {
          body: string[];
          character_id: string;
          scenario_id: string;
          sort_order: number;
          title: string;
        };
        Update: {
          body?: string[];
          character_id?: string;
          scenario_id?: string;
          sort_order?: number;
          title?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'character_sheet_sections_scenario_id_character_id_fkey';
            columns: ['scenario_id', 'character_id'];
            isOneToOne: false;
            referencedRelation: 'scenario_characters';
            referencedColumns: ['scenario_id', 'id'];
          },
        ];
      };
      dashboard_items: {
        Row: {
          clue_id: string | null;
          created_at: string;
          id: string;
          is_public: boolean;
          note: string | null;
          room_id: string;
          user_id: string;
          x: number;
          y: number;
        };
        ComputedFields: never;
        Insert: {
          clue_id?: string | null;
          created_at?: string;
          id?: string;
          is_public?: boolean;
          note?: string | null;
          room_id: string;
          user_id?: string;
          x: number;
          y: number;
        };
        Update: {
          clue_id?: string | null;
          created_at?: string;
          id?: string;
          is_public?: boolean;
          note?: string | null;
          room_id?: string;
          user_id?: string;
          x?: number;
          y?: number;
        };
        Relationships: [];
      };
      dashboard_links: {
        Row: {
          from_id: string;
          room_id: string;
          to_id: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          from_id: string;
          room_id: string;
          to_id: string;
          user_id?: string;
        };
        Update: {
          from_id?: string;
          room_id?: string;
          to_id?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      player_notes: {
        Row: {
          about_user_id: string | null;
          body: string;
          created_at: string;
          id: string;
          is_suspicious: boolean;
          phase: string;
          room_id: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          about_user_id?: string | null;
          body: string;
          created_at?: string;
          id?: string;
          is_suspicious?: boolean;
          phase: string;
          room_id: string;
          user_id?: string;
        };
        Update: {
          about_user_id?: string | null;
          body?: string;
          created_at?: string;
          id?: string;
          is_suspicious?: boolean;
          phase?: string;
          room_id?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      room_messages: {
        Row: {
          body: string;
          created_at: string;
          id: number;
          nickname: string;
          room_id: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          body: string;
          created_at?: string;
          id?: never;
          nickname: string;
          room_id: string;
          user_id: string;
        };
        Update: {
          body?: string;
          created_at?: string;
          id?: never;
          nickname?: string;
          room_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'room_messages_room_id_fkey';
            columns: ['room_id'];
            isOneToOne: false;
            referencedRelation: 'rooms';
            referencedColumns: ['id'];
          },
        ];
      };
      room_players: {
        Row: {
          character_id: string | null;
          is_host: boolean;
          joined_at: string;
          nickname: string;
          room_id: string;
          user_id: string;
          voted_at: string | null;
        };
        ComputedFields: never;
        Insert: {
          character_id?: string | null;
          is_host?: boolean;
          joined_at?: string;
          nickname: string;
          room_id: string;
          user_id: string;
          voted_at?: string | null;
        };
        Update: {
          character_id?: string | null;
          is_host?: boolean;
          joined_at?: string;
          nickname?: string;
          room_id?: string;
          user_id?: string;
          voted_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'room_players_room_id_fkey';
            columns: ['room_id'];
            isOneToOne: false;
            referencedRelation: 'rooms';
            referencedColumns: ['id'];
          },
        ];
      };
      rooms: {
        Row: {
          code: string;
          created_at: string;
          host_id: string;
          id: string;
          scenario_id: string;
          status: string;
        };
        ComputedFields: never;
        Insert: {
          code: string;
          created_at?: string;
          host_id: string;
          id?: string;
          scenario_id: string;
          status?: string;
        };
        Update: {
          code?: string;
          created_at?: string;
          host_id?: string;
          id?: string;
          scenario_id?: string;
          status?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'rooms_scenario_id_fkey';
            columns: ['scenario_id'];
            isOneToOne: false;
            referencedRelation: 'scenarios';
            referencedColumns: ['id'];
          },
        ];
      };
      scenario_characters: {
        Row: {
          id: string;
          intro: string;
          is_playable: boolean;
          name: string;
          portrait_path: string | null;
          role: string;
          scenario_id: string;
          sort_order: number;
        };
        ComputedFields: never;
        Insert: {
          id: string;
          intro: string;
          is_playable?: boolean;
          name: string;
          portrait_path?: string | null;
          role: string;
          scenario_id: string;
          sort_order: number;
        };
        Update: {
          id?: string;
          intro?: string;
          is_playable?: boolean;
          name?: string;
          portrait_path?: string | null;
          role?: string;
          scenario_id?: string;
          sort_order?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'scenario_characters_scenario_id_fkey';
            columns: ['scenario_id'];
            isOneToOne: false;
            referencedRelation: 'scenarios';
            referencedColumns: ['id'];
          },
        ];
      };
      scenario_solutions: {
        Row: {
          culprit_character_id: string;
          scenario_id: string;
          truth: string[];
        };
        ComputedFields: never;
        Insert: {
          culprit_character_id: string;
          scenario_id: string;
          truth: string[];
        };
        Update: {
          culprit_character_id?: string;
          scenario_id?: string;
          truth?: string[];
        };
        Relationships: [
          {
            foreignKeyName: 'scenario_solutions_scenario_id_culprit_character_id_fkey';
            columns: ['scenario_id', 'culprit_character_id'];
            isOneToOne: false;
            referencedRelation: 'scenario_characters';
            referencedColumns: ['scenario_id', 'id'];
          },
          {
            foreignKeyName: 'scenario_solutions_scenario_id_fkey';
            columns: ['scenario_id'];
            isOneToOne: true;
            referencedRelation: 'scenarios';
            referencedColumns: ['id'];
          },
        ];
      };
      scenarios: {
        Row: {
          id: string;
          max_players: number;
          title: string;
        };
        ComputedFields: never;
        Insert: {
          id: string;
          max_players: number;
          title: string;
        };
        Update: {
          id?: string;
          max_players?: number;
          title?: string;
        };
        Relationships: [];
      };
      votes: {
        Row: {
          character_id: string;
          created_at: string;
          room_id: string;
          voter_id: string;
        };
        ComputedFields: never;
        Insert: {
          character_id: string;
          created_at?: string;
          room_id: string;
          voter_id: string;
        };
        Update: {
          character_id?: string;
          created_at?: string;
          room_id?: string;
          voter_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'votes_room_id_fkey';
            columns: ['room_id'];
            isOneToOne: false;
            referencedRelation: 'rooms';
            referencedColumns: ['id'];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      answer_trade: {
        Args: { p_accept: boolean; p_code: string; p_trade_id: string };
        Returns: undefined;
      };
      create_room: { Args: { p_scenario_id: string }; Returns: string };
      draw_clue: { Args: { p_clue_id: string; p_code: string }; Returns: undefined };
      get_investigation: { Args: { p_code: string }; Returns: Json };
      end_my_turn: { Args: { p_code: string }; Returns: undefined };
      stay_in_discussion: { Args: { p_code: string }; Returns: undefined };
      get_dashboard: { Args: { p_code: string; p_user_id: string }; Returns: Json };
      get_discussion: { Args: { p_code: string }; Returns: Json };
      get_player_album: { Args: { p_code: string; p_user_id: string }; Returns: Json };
      get_room_result: { Args: { p_code: string }; Returns: Json };
      is_room_member: { Args: { p_room_id: string }; Returns: boolean };
      join_room: { Args: { p_code: string; p_nickname: string }; Returns: string };
      leave_room: { Args: { p_code: string }; Returns: undefined };
      lock_place: { Args: { p_code: string }; Returns: undefined };
      move_to_place: { Args: { p_code: string; p_place_id: string }; Returns: undefined };
      plays_character: {
        Args: { p_character_id: string; p_scenario_id: string };
        Returns: boolean;
      };
      propose_trade: {
        Args: {
          p_code: string;
          p_give_clue_ids?: string[];
          p_give_tokens?: number;
          p_take_clue_ids?: string[];
          p_take_tokens?: number;
          p_to_user_id: string;
        };
        Returns: string;
      };
      show_clue: {
        Args: { p_clue_id: string; p_code: string; p_to_user_id: string };
        Returns: undefined;
      };
      take_shared_clue: { Args: { p_clue_id: string; p_code: string }; Returns: undefined };
      unlock_place: { Args: { p_code: string }; Returns: undefined };
      vote_more_discussion: { Args: { p_agree: boolean; p_code: string }; Returns: undefined };
      vote_skip_speaker: {
        Args: { p_agree: boolean; p_code: string; p_speaker_id: string };
        Returns: undefined;
      };
      select_character: { Args: { p_character_id?: string; p_code: string }; Returns: undefined };
      send_message: {
        Args: { p_body: string; p_code: string };
        Returns: {
          body: string;
          created_at: string;
          id: number;
          nickname: string;
          room_id: string;
          user_id: string;
        };
        SetofOptions: {
          from: '*';
          to: 'room_messages';
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      submit_vote: { Args: { p_character_id: string; p_code: string }; Returns: undefined };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, 'public'>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    ? (DefaultSchema['Tables'] & DefaultSchema['Views'])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema['Enums'] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums']
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums'][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums']
    ? DefaultSchema['Enums'][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema['CompositeTypes'] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes']
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes'][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema['CompositeTypes']
    ? DefaultSchema['CompositeTypes'][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {},
  },
} as const;
