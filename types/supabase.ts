export type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[];

export type Database = {
    // Allows to automatically instantiate createClient with right options
    // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
    __InternalSupabase: {
        PostgrestVersion: "13.0.5";
    };
    public: {
        Tables: {
            category: {
                Row: {
                    first_depth: string | null;
                    id: number;
                    second_depth: string | null;
                    third_depth: string | null;
                };
                Insert: {
                    first_depth?: string | null;
                    id?: number;
                    second_depth?: string | null;
                    third_depth?: string | null;
                };
                Update: {
                    first_depth?: string | null;
                    id?: number;
                    second_depth?: string | null;
                    third_depth?: string | null;
                };
                Relationships: [];
            };
            member: {
                Row: {
                    birth_date: string;
                    created_at: string;
                    file_url: Json;
                    gender: string;
                    id: number;
                    introduction: string | null;
                    meeting_atmosphere: string;
                    meeting_form: string;
                    meeting_frequency: string;
                    nickname: string;
                    uuid: string;
                };
                Insert: {
                    birth_date: string;
                    created_at?: string;
                    file_url: Json;
                    gender?: string;
                    id?: number;
                    introduction?: string | null;
                    meeting_atmosphere?: string;
                    meeting_form?: string;
                    meeting_frequency?: string;
                    nickname?: string;
                    uuid?: string;
                };
                Update: {
                    birth_date?: string;
                    created_at?: string;
                    file_url?: Json;
                    gender?: string;
                    id?: number;
                    introduction?: string | null;
                    meeting_atmosphere?: string;
                    meeting_form?: string;
                    meeting_frequency?: string;
                    nickname?: string;
                    uuid?: string;
                };
                Relationships: [];
            };
            "member_ region_code": {
                Row: {
                    id: number;
                    member_id: number | null;
                    region_code: string | null;
                };
                Insert: {
                    id?: number;
                    member_id?: number | null;
                    region_code?: string | null;
                };
                Update: {
                    id?: number;
                    member_id?: number | null;
                    region_code?: string | null;
                };
                Relationships: [
                    {
                        foreignKeyName: "member_ region_code_member_id_fkey";
                        columns: ["member_id"];
                        isOneToOne: false;
                        referencedRelation: "member";
                        referencedColumns: ["id"];
                    }
                ];
            };
            member_category: {
                Row: {
                    category_id: number | null;
                    id: number;
                    member_id: number | null;
                };
                Insert: {
                    category_id?: number | null;
                    id?: number;
                    member_id?: number | null;
                };
                Update: {
                    category_id?: number | null;
                    id?: number;
                    member_id?: number | null;
                };
                Relationships: [
                    {
                        foreignKeyName: "member_category_category_id_fkey";
                        columns: ["category_id"];
                        isOneToOne: false;
                        referencedRelation: "category";
                        referencedColumns: ["id"];
                    },
                    {
                        foreignKeyName: "member_category_member_id_fkey";
                        columns: ["member_id"];
                        isOneToOne: false;
                        referencedRelation: "member";
                        referencedColumns: ["id"];
                    }
                ];
            };
            post_likey: {
                Row: {
                    created_at: string | null;
                    id: number;
                    member_id: number;
                    ref_id: number;
                };
                Insert: {
                    created_at?: string | null;
                    id?: number;
                    member_id: number;
                    ref_id: number;
                };
                Update: {
                    created_at?: string | null;
                    id?: number;
                    member_id?: number;
                    ref_id?: number;
                };
                Relationships: [
                    {
                        foreignKeyName: "board_likey_member_id_fkey";
                        columns: ["member_id"];
                        isOneToOne: false;
                        referencedRelation: "member";
                        referencedColumns: ["id"];
                    },
                    {
                        foreignKeyName: "post_likey_ref_id_fkey";
                        columns: ["ref_id"];
                        isOneToOne: false;
                        referencedRelation: "room_post";
                        referencedColumns: ["id"];
                    }
                ];
            };
            reply: {
                Row: {
                    content: string | null;
                    created_at: string;
                    deleted_at: string | null;
                    file_url: string | null;
                    id: number;
                    member_id: number | null;
                    post_id: number;
                    updated_at: string | null;
                };
                Insert: {
                    content?: string | null;
                    created_at?: string;
                    deleted_at?: string | null;
                    file_url?: string | null;
                    id?: number;
                    member_id?: number | null;
                    post_id: number;
                    updated_at?: string | null;
                };
                Update: {
                    content?: string | null;
                    created_at?: string;
                    deleted_at?: string | null;
                    file_url?: string | null;
                    id?: number;
                    member_id?: number | null;
                    post_id?: number;
                    updated_at?: string | null;
                };
                Relationships: [
                    {
                        foreignKeyName: "REPLY_member_id_fkey";
                        columns: ["member_id"];
                        isOneToOne: false;
                        referencedRelation: "member";
                        referencedColumns: ["id"];
                    },
                    {
                        foreignKeyName: "REPLY_post_id_fkey";
                        columns: ["post_id"];
                        isOneToOne: false;
                        referencedRelation: "room_post";
                        referencedColumns: ["id"];
                    }
                ];
            };
            reply_likey: {
                Row: {
                    created_at: string | null;
                    id: number;
                    member_id: number;
                    reply_id: number;
                };
                Insert: {
                    created_at?: string | null;
                    id?: number;
                    member_id: number;
                    reply_id: number;
                };
                Update: {
                    created_at?: string | null;
                    id?: number;
                    member_id?: number;
                    reply_id?: number;
                };
                Relationships: [
                    {
                        foreignKeyName: "LIKEY_member_id_fkey";
                        columns: ["member_id"];
                        isOneToOne: false;
                        referencedRelation: "member";
                        referencedColumns: ["id"];
                    },
                    {
                        foreignKeyName: "reply_likey_reply_id_fkey";
                        columns: ["reply_id"];
                        isOneToOne: false;
                        referencedRelation: "reply";
                        referencedColumns: ["id"];
                    }
                ];
            };
            room: {
                Row: {
                    approval_type: string | null;
                    category_code: string;
                    created_at: string;
                    deleted_at: string | null;
                    description: string | null;
                    file_url: Json | null;
                    id: number;
                    link_url: string | null;
                    main_file_url: string;
                    max_members: number;
                    member_id: number;
                    name: string;
                    region_code: string | null;
                    updated_at: string | null;
                };
                Insert: {
                    approval_type?: string | null;
                    category_code: string;
                    created_at?: string;
                    deleted_at?: string | null;
                    description?: string | null;
                    file_url?: Json | null;
                    id?: number;
                    link_url?: string | null;
                    main_file_url: string;
                    max_members?: number;
                    member_id: number;
                    name: string;
                    region_code?: string | null;
                    updated_at?: string | null;
                };
                Update: {
                    approval_type?: string | null;
                    category_code?: string;
                    created_at?: string;
                    deleted_at?: string | null;
                    description?: string | null;
                    file_url?: Json | null;
                    id?: number;
                    link_url?: string | null;
                    main_file_url?: string;
                    max_members?: number;
                    member_id?: number;
                    name?: string;
                    region_code?: string | null;
                    updated_at?: string | null;
                };
                Relationships: [
                    {
                        foreignKeyName: "JJOIN_member_id_fkey";
                        columns: ["member_id"];
                        isOneToOne: false;
                        referencedRelation: "member";
                        referencedColumns: ["id"];
                    }
                ];
            };
            room_member: {
                Row: {
                    approval_at: string | null;
                    created_at: string;
                    id: number;
                    member_id: number | null;
                    reason: string | null;
                    room_id: number | null;
                    terminated_at: string | null;
                    treat_member_id: number | null;
                    treated_at: string | null;
                    type: string;
                    updated_at: string | null;
                };
                Insert: {
                    approval_at?: string | null;
                    created_at?: string;
                    id?: number;
                    member_id?: number | null;
                    reason?: string | null;
                    room_id?: number | null;
                    terminated_at?: string | null;
                    treat_member_id?: number | null;
                    treated_at?: string | null;
                    type: string;
                    updated_at?: string | null;
                };
                Update: {
                    approval_at?: string | null;
                    created_at?: string;
                    id?: number;
                    member_id?: number | null;
                    reason?: string | null;
                    room_id?: number | null;
                    terminated_at?: string | null;
                    treat_member_id?: number | null;
                    treated_at?: string | null;
                    type?: string;
                    updated_at?: string | null;
                };
                Relationships: [
                    {
                        foreignKeyName: "JJOIN_MEMBER_member_id_fkey1";
                        columns: ["member_id"];
                        isOneToOne: false;
                        referencedRelation: "member";
                        referencedColumns: ["id"];
                    },
                    {
                        foreignKeyName: "JJOIN_MEMBER_treat_member_id_fkey";
                        columns: ["treat_member_id"];
                        isOneToOne: false;
                        referencedRelation: "member";
                        referencedColumns: ["id"];
                    },
                    {
                        foreignKeyName: "room_member_room_id_fkey";
                        columns: ["room_id"];
                        isOneToOne: false;
                        referencedRelation: "room";
                        referencedColumns: ["id"];
                    }
                ];
            };
            room_post: {
                Row: {
                    content: string | null;
                    created_at: string;
                    deleted_at: string | null;
                    file_url: Json | null;
                    id: number;
                    member_id: number;
                    room_id: number;
                    summary: string | null;
                    title: string;
                    updated_at: string | null;
                };
                Insert: {
                    content?: string | null;
                    created_at?: string;
                    deleted_at?: string | null;
                    file_url?: Json | null;
                    id?: number;
                    member_id: number;
                    room_id: number;
                    summary?: string | null;
                    title: string;
                    updated_at?: string | null;
                };
                Update: {
                    content?: string | null;
                    created_at?: string;
                    deleted_at?: string | null;
                    file_url?: Json | null;
                    id?: number;
                    member_id?: number;
                    room_id?: number;
                    summary?: string | null;
                    title?: string;
                    updated_at?: string | null;
                };
                Relationships: [
                    {
                        foreignKeyName: "JJOIN_MEMBER_member_id_fkey";
                        columns: ["member_id"];
                        isOneToOne: false;
                        referencedRelation: "member";
                        referencedColumns: ["id"];
                    },
                    {
                        foreignKeyName: "room_post_room_id_fkey";
                        columns: ["room_id"];
                        isOneToOne: false;
                        referencedRelation: "room";
                        referencedColumns: ["id"];
                    }
                ];
            };
        };
        Views: {
            [_ in never]: never;
        };
        Functions: {
            [_ in never]: never;
        };
        Enums: {
            [_ in never]: never;
        };
        CompositeTypes: {
            [_ in never]: never;
        };
    };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<
    keyof Database,
    "public"
>];

export type Tables<
    DefaultSchemaTableNameOrOptions extends
        | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
        | { schema: keyof DatabaseWithoutInternals },
    TableName extends DefaultSchemaTableNameOrOptions extends {
        schema: keyof DatabaseWithoutInternals;
    }
        ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
              DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
        : never = never
> = DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
}
    ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
          DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
          Row: infer R;
      }
        ? R
        : never
    : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
          DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
          DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
          Row: infer R;
      }
        ? R
        : never
    : never;

export type TablesInsert<
    DefaultSchemaTableNameOrOptions extends
        | keyof DefaultSchema["Tables"]
        | { schema: keyof DatabaseWithoutInternals },
    TableName extends DefaultSchemaTableNameOrOptions extends {
        schema: keyof DatabaseWithoutInternals;
    }
        ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
        : never = never
> = DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
}
    ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
          Insert: infer I;
      }
        ? I
        : never
    : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
          Insert: infer I;
      }
        ? I
        : never
    : never;

export type TablesUpdate<
    DefaultSchemaTableNameOrOptions extends
        | keyof DefaultSchema["Tables"]
        | { schema: keyof DatabaseWithoutInternals },
    TableName extends DefaultSchemaTableNameOrOptions extends {
        schema: keyof DatabaseWithoutInternals;
    }
        ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
        : never = never
> = DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
}
    ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
          Update: infer U;
      }
        ? U
        : never
    : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
          Update: infer U;
      }
        ? U
        : never
    : never;

export type Enums<
    DefaultSchemaEnumNameOrOptions extends
        | keyof DefaultSchema["Enums"]
        | { schema: keyof DatabaseWithoutInternals },
    EnumName extends DefaultSchemaEnumNameOrOptions extends {
        schema: keyof DatabaseWithoutInternals;
    }
        ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
        : never = never
> = DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
}
    ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
    : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
    PublicCompositeTypeNameOrOptions extends
        | keyof DefaultSchema["CompositeTypes"]
        | { schema: keyof DatabaseWithoutInternals },
    CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
        schema: keyof DatabaseWithoutInternals;
    }
        ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
        : never = never
> = PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
}
    ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
    : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
    public: {
        Enums: {},
    },
} as const;
