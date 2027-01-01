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
      clue_showings: {
        Row: {
          clue_id: string;
          room_id: string;
          round: number;
          shown_by: string;
          viewer_id: string;
        };
        ComputedFields: never;
        Insert: {
          clue_id: string;
          room_id: string;
          round: number;
          shown_by: string;
          viewer_id: string;
        };
        Update: {
          clue_id?: string;
          room_id?: string;
          round?: number;
          shown_by?: string;
          viewer_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'clue_showings_room_id_fkey';
            columns: ['room_id'];
            isOneToOne: false;
            referencedRelation: 'rooms';
            referencedColumns: ['id'];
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
        Relationships: [
          {
            foreignKeyName: 'dashboard_items_room_id_user_id_fkey';
            columns: ['room_id', 'user_id'];
            isOneToOne: false;
            referencedRelation: 'room_players';
            referencedColumns: ['room_id', 'user_id'];
          },
        ];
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
        Relationships: [
          {
            foreignKeyName: 'dashboard_links_from_id_room_id_user_id_fkey';
            columns: ['from_id', 'room_id', 'user_id'];
            isOneToOne: false;
            referencedRelation: 'dashboard_items';
            referencedColumns: ['id', 'room_id', 'user_id'];
          },
          {
            foreignKeyName: 'dashboard_links_to_id_room_id_user_id_fkey';
            columns: ['to_id', 'room_id', 'user_id'];
            isOneToOne: false;
            referencedRelation: 'dashboard_items';
            referencedColumns: ['id', 'room_id', 'user_id'];
          },
        ];
      };
      discussion_presence: {
        Row: {
          room_id: string;
          seen_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          room_id: string;
          seen_at?: string;
          user_id: string;
        };
        Update: {
          room_id?: string;
          seen_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'discussion_presence_room_id_fkey';
            columns: ['room_id'];
            isOneToOne: false;
            referencedRelation: 'discussions';
            referencedColumns: ['room_id'];
          },
          {
            foreignKeyName: 'discussion_presence_room_id_user_id_fkey';
            columns: ['room_id', 'user_id'];
            isOneToOne: true;
            referencedRelation: 'room_players';
            referencedColumns: ['room_id', 'user_id'];
          },
        ];
      };
      discussion_skip_votes: {
        Row: {
          lap: number;
          room_id: string;
          speaker_id: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          lap: number;
          room_id: string;
          speaker_id: string;
          user_id: string;
        };
        Update: {
          lap?: number;
          room_id?: string;
          speaker_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'discussion_skip_votes_room_id_fkey';
            columns: ['room_id'];
            isOneToOne: false;
            referencedRelation: 'discussions';
            referencedColumns: ['room_id'];
          },
          {
            foreignKeyName: 'discussion_skip_votes_room_id_user_id_fkey';
            columns: ['room_id', 'user_id'];
            isOneToOne: true;
            referencedRelation: 'room_players';
            referencedColumns: ['room_id', 'user_id'];
          },
        ];
      };
      discussion_votes: {
        Row: {
          agree: boolean;
          room_id: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          agree: boolean;
          room_id: string;
          user_id: string;
        };
        Update: {
          agree?: boolean;
          room_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'discussion_votes_room_id_fkey';
            columns: ['room_id'];
            isOneToOne: false;
            referencedRelation: 'discussions';
            referencedColumns: ['room_id'];
          },
          {
            foreignKeyName: 'discussion_votes_room_id_user_id_fkey';
            columns: ['room_id', 'user_id'];
            isOneToOne: true;
            referencedRelation: 'room_players';
            referencedColumns: ['room_id', 'user_id'];
          },
        ];
      };
      discussions: {
        Row: {
          lap: number;
          lap_started_at: string;
          room_id: string;
          round: number;
          speaker_ids: string[];
          turn_seconds: number;
          vote_seconds: number;
          discussion_stage: Record<string, unknown> | null;
        };
        ComputedFields: 'discussion_stage';
        Insert: {
          lap?: number;
          lap_started_at: string;
          room_id: string;
          round: number;
          speaker_ids: string[];
          turn_seconds: number;
          vote_seconds: number;
        };
        Update: {
          lap?: number;
          lap_started_at?: string;
          room_id?: string;
          round?: number;
          speaker_ids?: string[];
          turn_seconds?: number;
          vote_seconds?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'discussions_room_id_fkey';
            columns: ['room_id'];
            isOneToOne: true;
            referencedRelation: 'rooms';
            referencedColumns: ['id'];
          },
        ];
      };
      investigation_players: {
        Row: {
          place_id: string;
          room_id: string;
          tokens: number;
          trade_partner_id: string | null;
          trade_result: string | null;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          place_id: string;
          room_id: string;
          tokens: number;
          trade_partner_id?: string | null;
          trade_result?: string | null;
          user_id: string;
        };
        Update: {
          place_id?: string;
          room_id?: string;
          tokens?: number;
          trade_partner_id?: string | null;
          trade_result?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'investigation_players_room_id_user_id_fkey';
            columns: ['room_id', 'user_id'];
            isOneToOne: true;
            referencedRelation: 'room_players';
            referencedColumns: ['room_id', 'user_id'];
          },
        ];
      };
      investigations: {
        Row: {
          ends_at: string;
          room_id: string;
          round: number;
        };
        ComputedFields: never;
        Insert: {
          ends_at: string;
          room_id: string;
          round: number;
        };
        Update: {
          ends_at?: string;
          room_id?: string;
          round?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'investigations_room_id_fkey';
            columns: ['room_id'];
            isOneToOne: true;
            referencedRelation: 'rooms';
            referencedColumns: ['id'];
          },
        ];
      };
      phase_hands: {
        Row: {
          clue_ids: string[];
          phase: string;
          room_id: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          clue_ids: string[];
          phase: string;
          room_id: string;
          user_id: string;
        };
        Update: {
          clue_ids?: string[];
          phase?: string;
          room_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'phase_hands_room_id_user_id_fkey';
            columns: ['room_id', 'user_id'];
            isOneToOne: true;
            referencedRelation: 'room_players';
            referencedColumns: ['room_id', 'user_id'];
          },
        ];
      };
      place_locks: {
        Row: {
          locked_until: string;
          place_id: string;
          room_id: string;
        };
        ComputedFields: never;
        Insert: {
          locked_until: string;
          place_id: string;
          room_id: string;
        };
        Update: {
          locked_until?: string;
          place_id?: string;
          room_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'place_locks_room_id_fkey';
            columns: ['room_id'];
            isOneToOne: false;
            referencedRelation: 'rooms';
            referencedColumns: ['id'];
          },
        ];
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
        Relationships: [
          {
            foreignKeyName: 'player_notes_room_id_about_user_id_fkey';
            columns: ['room_id', 'about_user_id'];
            isOneToOne: false;
            referencedRelation: 'room_players';
            referencedColumns: ['room_id', 'user_id'];
          },
          {
            foreignKeyName: 'player_notes_room_id_user_id_fkey';
            columns: ['room_id', 'user_id'];
            isOneToOne: false;
            referencedRelation: 'room_players';
            referencedColumns: ['room_id', 'user_id'];
          },
        ];
      };
      room_clues: {
        Row: {
          clue_id: string;
          drawn_by: string;
          drawn_round: number;
          owner_id: string;
          room_id: string;
        };
        ComputedFields: never;
        Insert: {
          clue_id: string;
          drawn_by: string;
          drawn_round: number;
          owner_id: string;
          room_id: string;
        };
        Update: {
          clue_id?: string;
          drawn_by?: string;
          drawn_round?: number;
          owner_id?: string;
          room_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'room_clues_room_id_fkey';
            columns: ['room_id'];
            isOneToOne: false;
            referencedRelation: 'rooms';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'room_clues_room_id_owner_id_fkey';
            columns: ['room_id', 'owner_id'];
            isOneToOne: false;
            referencedRelation: 'room_players';
            referencedColumns: ['room_id', 'user_id'];
          },
        ];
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
          phase: string;
          phase_ends_at: string | null;
          scenario_id: string;
          status: string;
        };
        ComputedFields: never;
        Insert: {
          code: string;
          created_at?: string;
          host_id: string;
          id?: string;
          phase?: string;
          phase_ends_at?: string | null;
          scenario_id: string;
          status?: string;
        };
        Update: {
          code?: string;
          created_at?: string;
          host_id?: string;
          id?: string;
          phase?: string;
          phase_ends_at?: string | null;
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
      scenario_clues: {
        Row: {
          body: string;
          id: string;
          image_path: string | null;
          kind: string;
          place_id: string;
          round: number | null;
          scenario_id: string;
          sort_order: number;
          title: string;
          token_cost: number;
        };
        ComputedFields: never;
        Insert: {
          body: string;
          id: string;
          image_path?: string | null;
          kind: string;
          place_id: string;
          round?: number | null;
          scenario_id: string;
          sort_order: number;
          title: string;
          token_cost?: number;
        };
        Update: {
          body?: string;
          id?: string;
          image_path?: string | null;
          kind?: string;
          place_id?: string;
          round?: number | null;
          scenario_id?: string;
          sort_order?: number;
          title?: string;
          token_cost?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'scenario_clues_scenario_id_place_id_fkey';
            columns: ['scenario_id', 'place_id'];
            isOneToOne: false;
            referencedRelation: 'scenario_places';
            referencedColumns: ['scenario_id', 'id'];
          },
        ];
      };
      scenario_discussion_rules: {
        Row: {
          scenario_id: string;
          turn_seconds: number;
          vote_seconds: number;
        };
        ComputedFields: never;
        Insert: {
          scenario_id: string;
          turn_seconds?: number;
          vote_seconds?: number;
        };
        Update: {
          scenario_id?: string;
          turn_seconds?: number;
          vote_seconds?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'scenario_discussion_rules_scenario_id_fkey';
            columns: ['scenario_id'];
            isOneToOne: true;
            referencedRelation: 'scenarios';
            referencedColumns: ['id'];
          },
        ];
      };
      scenario_phase_rules: {
        Row: {
          briefing_seconds: number;
          scenario_id: string;
          vote_seconds: number;
        };
        ComputedFields: never;
        Insert: {
          briefing_seconds?: number;
          scenario_id: string;
          vote_seconds?: number;
        };
        Update: {
          briefing_seconds?: number;
          scenario_id?: string;
          vote_seconds?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'scenario_phase_rules_scenario_id_fkey';
            columns: ['scenario_id'];
            isOneToOne: true;
            referencedRelation: 'scenarios';
            referencedColumns: ['id'];
          },
        ];
      };
      scenario_places: {
        Row: {
          id: string;
          image_path: string | null;
          is_hall: boolean;
          name: string;
          plan_height: number;
          plan_width: number;
          plan_x: number;
          plan_y: number;
          scenario_id: string;
          sort_order: number;
        };
        ComputedFields: never;
        Insert: {
          id: string;
          image_path?: string | null;
          is_hall?: boolean;
          name: string;
          plan_height: number;
          plan_width: number;
          plan_x: number;
          plan_y: number;
          scenario_id: string;
          sort_order: number;
        };
        Update: {
          id?: string;
          image_path?: string | null;
          is_hall?: boolean;
          name?: string;
          plan_height?: number;
          plan_width?: number;
          plan_x?: number;
          plan_y?: number;
          scenario_id?: string;
          sort_order?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'scenario_places_scenario_id_fkey';
            columns: ['scenario_id'];
            isOneToOne: false;
            referencedRelation: 'scenarios';
            referencedColumns: ['id'];
          },
        ];
      };
      scenario_rules: {
        Row: {
          investigation_seconds: number[];
          lock_seconds: number;
          plan_image_path: string | null;
          scenario_id: string;
          token_clues_per_place: number;
          tokens_per_round: number;
        };
        ComputedFields: never;
        Insert: {
          investigation_seconds?: number[];
          lock_seconds?: number;
          plan_image_path?: string | null;
          scenario_id: string;
          token_clues_per_place?: number;
          tokens_per_round?: number;
        };
        Update: {
          investigation_seconds?: number[];
          lock_seconds?: number;
          plan_image_path?: string | null;
          scenario_id?: string;
          token_clues_per_place?: number;
          tokens_per_round?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'scenario_rules_scenario_id_fkey';
            columns: ['scenario_id'];
            isOneToOne: true;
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
      shared_clue_copies: {
        Row: {
          clue_id: string;
          room_id: string;
          taken_round: number;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          clue_id: string;
          room_id: string;
          taken_round: number;
          user_id: string;
        };
        Update: {
          clue_id?: string;
          room_id?: string;
          taken_round?: number;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'shared_clue_copies_room_id_user_id_fkey';
            columns: ['room_id', 'user_id'];
            isOneToOne: false;
            referencedRelation: 'room_players';
            referencedColumns: ['room_id', 'user_id'];
          },
        ];
      };
      trades: {
        Row: {
          from_user_id: string;
          give_clue_ids: string[];
          give_tokens: number;
          id: string;
          room_id: string;
          take_clue_ids: string[];
          take_tokens: number;
          to_user_id: string;
        };
        ComputedFields: never;
        Insert: {
          from_user_id: string;
          give_clue_ids?: string[];
          give_tokens?: number;
          id?: string;
          room_id: string;
          take_clue_ids?: string[];
          take_tokens?: number;
          to_user_id: string;
        };
        Update: {
          from_user_id?: string;
          give_clue_ids?: string[];
          give_tokens?: number;
          id?: string;
          room_id?: string;
          take_clue_ids?: string[];
          take_tokens?: number;
          to_user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'trades_room_id_fkey';
            columns: ['room_id'];
            isOneToOne: false;
            referencedRelation: 'rooms';
            referencedColumns: ['id'];
          },
        ];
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
      advance_phase: { Args: { p_code: string; p_from: string }; Returns: string };
      answer_trade: {
        Args: { p_accept: boolean; p_code: string; p_trade_id: string };
        Returns: undefined;
      };
      can_request_clue: {
        Args: { p_clue_id: string; p_owner_id: string; p_room_id: string; p_viewer_id: string };
        Returns: boolean;
      };
      create_room: { Args: { p_scenario_id: string }; Returns: string };
      discussion_stage: {
        Args: {
          p_discussion: Omit<
            Database['public']['Tables']['discussions']['Row'],
            Database['public']['Tables']['discussions']['ComputedFields']
          >;
        };
        Returns: Record<string, unknown>;
      };
      draw_clue: { Args: { p_clue_id: string; p_code: string }; Returns: undefined };
      end_my_turn: { Args: { p_code: string }; Returns: undefined };
      enter_phase: { Args: { p_phase: string; p_room_id: string }; Returns: undefined };
      finish_turn: { Args: { p_room_id: string; p_turn_ends_at: string }; Returns: undefined };
      get_dashboard: { Args: { p_code: string; p_user_id: string }; Returns: Json };
      get_discussion: { Args: { p_code: string }; Returns: Json };
      get_investigation: { Args: { p_code: string }; Returns: Json };
      get_player_album: { Args: { p_code: string; p_user_id: string }; Returns: Json };
      get_room_result: { Args: { p_code: string }; Returns: Json };
      is_away_from_discussion: { Args: { p_room_id: string; p_user_id: string }; Returns: boolean };
      is_room_member: { Args: { p_room_id: string }; Returns: boolean };
      join_room: { Args: { p_code: string; p_nickname: string }; Returns: string };
      leave_room: { Args: { p_code: string }; Returns: undefined };
      lock_cooldown: { Args: Record<PropertyKey, never>; Returns: string };
      lock_investigation: { Args: { p_code: string }; Returns: Record<string, unknown> };
      lock_place: { Args: { p_code: string }; Returns: undefined };
      move_to_place: { Args: { p_code: string; p_place_id: string }; Returns: undefined };
      my_room_id: { Args: { p_code: string }; Returns: string };
      notify_discussion_changed: { Args: { p_room_id: string }; Returns: undefined };
      notify_investigation_changed: { Args: { p_room_id: string }; Returns: undefined };
      player_clues: {
        Args: { p_room_id: string; p_user_id: string };
        Returns: {
          clue_id: string;
          taken_round: number;
        }[];
      };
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
      record_trade_result: {
        Args: { p_partner_id: string; p_result: string; p_room_id: string; p_user_id: string };
        Returns: undefined;
      };
      scenario_rules_of: {
        Args: { p_scenario_id: string };
        Returns: {
          investigation_seconds: number[];
          lock_seconds: number;
          plan_image_path: string | null;
          scenario_id: string;
          token_clues_per_place: number;
          tokens_per_round: number;
        };
        SetofOptions: {
          from: '*';
          to: 'scenario_rules';
          isOneToOne: true;
          isSetofReturn: false;
        };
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
      show_clue: {
        Args: { p_clue_id: string; p_code: string; p_to_user_id: string };
        Returns: undefined;
      };
      skip_vote_count: {
        Args: {
          p_discussion: Omit<
            Database['public']['Tables']['discussions']['Row'],
            Database['public']['Tables']['discussions']['ComputedFields']
          >;
          p_speaker_id: string;
        };
        Returns: Record<string, unknown>;
      };
      start_discussion: { Args: { p_room_id: string; p_round: number }; Returns: undefined };
      start_game: { Args: { p_code: string }; Returns: undefined };
      start_investigation: { Args: { p_room_id: string; p_round: number }; Returns: undefined };
      stay_in_discussion: { Args: { p_code: string }; Returns: undefined };
      submit_vote: { Args: { p_character_id: string; p_code: string }; Returns: undefined };
      take_shared_clue: { Args: { p_clue_id: string; p_code: string }; Returns: undefined };
      unlock_place: { Args: { p_code: string }; Returns: undefined };
      vote_more_discussion: { Args: { p_agree: boolean; p_code: string }; Returns: undefined };
      vote_skip_speaker: {
        Args: { p_agree: boolean; p_code: string; p_speaker_id: string };
        Returns: undefined;
      };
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
