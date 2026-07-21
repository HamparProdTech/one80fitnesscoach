// Minimal hand-written types for our own tables.
// (Not using the Supabase CLI codegen since this project isn't wired to the Supabase CLI.)
export interface Database {
  public: {
    Tables: {
      leads: {
        Row: {
          id: string;
          created_at: string;
          first_name: string;
          last_name: string;
          email: string;
          age_range: string | null;
          primary_goal: string | null;
          height_cm: number | null;
          weight_kg: number | null;
          goal_weight_kg: number | null;
          goals: string | null;
          challenges: string | null;
          front_photo_url: string | null;
          side_photo_url: string | null;
          goal_image_url: string | null;
          future_image_url: string | null;
          body_fat_low: number | null;
          body_fat_high: number | null;
          body_fat_confidence: string | null;
          lean_mass_kg: number | null;
          goal_body_fat_pct: number | null;
          future_body_fat_pct: number | null;
          email_sent: boolean;
          booked_call: boolean;
        };
        Insert: Partial<Database["public"]["Tables"]["leads"]["Row"]> & {
          first_name: string;
          last_name: string;
          email: string;
        };
        Update: Partial<Database["public"]["Tables"]["leads"]["Row"]>;
        Relationships: [];
      };
      app_settings: {
        Row: {
          id: number;
          goal_lean_intensity: number;
          future_lean_intensity: number;
          goal_muscle_intensity: number;
          future_muscle_intensity: number;
          goal_bf_aggressiveness: number;
          future_bf_aggressiveness: number;
          booking_link: string | null;
          coach_notification_email: string | null;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["app_settings"]["Row"]>;
        Update: Partial<Database["public"]["Tables"]["app_settings"]["Row"]>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
