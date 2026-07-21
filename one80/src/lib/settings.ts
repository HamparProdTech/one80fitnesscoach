import { supabaseAdmin } from "@/lib/supabase/server";

/**
 * Admin-tunable knobs that control the AI transformation logic.
 * Persisted as a single row (id = 1) in the `app_settings` table so a coach
 * can adjust them from /admin/settings without a redeploy.
 *
 * If Supabase isn't configured yet, or the row doesn't exist, callers fall
 * back to these defaults (which match the values the app originally shipped
 * with, hardcoded).
 */
export interface AppSettings {
  goalLeanIntensity: number;
  futureLeanIntensity: number;
  goalMuscleIntensity: number;
  futureMuscleIntensity: number;
  goalBfAggressiveness: number;
  futureBfAggressiveness: number;
  bookingLink: string | null;
  coachNotificationEmail: string | null;
}

export const DEFAULT_SETTINGS: AppSettings = {
  goalLeanIntensity: 5,
  futureLeanIntensity: 8,
  goalMuscleIntensity: 5,
  futureMuscleIntensity: 7,
  goalBfAggressiveness: 5,
  futureBfAggressiveness: 5,
  bookingLink: null,
  coachNotificationEmail: null,
};

function clamp1to10(n: number): number {
  return Math.min(10, Math.max(1, Math.round(n)));
}

export async function getSettings(): Promise<AppSettings> {
  try {
    const supabase = supabaseAdmin();
    const { data, error } = await supabase.from("app_settings").select("*").eq("id", 1).maybeSingle();
    if (error || !data) return DEFAULT_SETTINGS;
    return {
      goalLeanIntensity: data.goal_lean_intensity ?? DEFAULT_SETTINGS.goalLeanIntensity,
      futureLeanIntensity: data.future_lean_intensity ?? DEFAULT_SETTINGS.futureLeanIntensity,
      goalMuscleIntensity: data.goal_muscle_intensity ?? DEFAULT_SETTINGS.goalMuscleIntensity,
      futureMuscleIntensity: data.future_muscle_intensity ?? DEFAULT_SETTINGS.futureMuscleIntensity,
      goalBfAggressiveness: data.goal_bf_aggressiveness ?? DEFAULT_SETTINGS.goalBfAggressiveness,
      futureBfAggressiveness: data.future_bf_aggressiveness ?? DEFAULT_SETTINGS.futureBfAggressiveness,
      bookingLink: data.booking_link ?? null,
      coachNotificationEmail: data.coach_notification_email ?? null,
    };
  } catch {
    // Supabase not configured yet — fall back to shipped defaults so the
    // rest of the app keeps working.
    return DEFAULT_SETTINGS;
  }
}

export async function updateSettings(patch: Partial<AppSettings>): Promise<AppSettings> {
  const supabase = supabaseAdmin();
  const row: Record<string, unknown> = { id: 1, updated_at: new Date().toISOString() };

  if (patch.goalLeanIntensity != null) row.goal_lean_intensity = clamp1to10(patch.goalLeanIntensity);
  if (patch.futureLeanIntensity != null) row.future_lean_intensity = clamp1to10(patch.futureLeanIntensity);
  if (patch.goalMuscleIntensity != null) row.goal_muscle_intensity = clamp1to10(patch.goalMuscleIntensity);
  if (patch.futureMuscleIntensity != null) row.future_muscle_intensity = clamp1to10(patch.futureMuscleIntensity);
  if (patch.goalBfAggressiveness != null) row.goal_bf_aggressiveness = clamp1to10(patch.goalBfAggressiveness);
  if (patch.futureBfAggressiveness != null) row.future_bf_aggressiveness = clamp1to10(patch.futureBfAggressiveness);
  if (patch.bookingLink !== undefined) row.booking_link = patch.bookingLink || null;
  if (patch.coachNotificationEmail !== undefined) row.coach_notification_email = patch.coachNotificationEmail || null;

  const { data, error } = await supabase.from("app_settings").upsert(row).select().single();
  if (error || !data) throw new Error(error?.message || "Could not save settings");

  return {
    goalLeanIntensity: data.goal_lean_intensity,
    futureLeanIntensity: data.future_lean_intensity,
    goalMuscleIntensity: data.goal_muscle_intensity,
    futureMuscleIntensity: data.future_muscle_intensity,
    goalBfAggressiveness: data.goal_bf_aggressiveness,
    futureBfAggressiveness: data.future_bf_aggressiveness,
    bookingLink: data.booking_link ?? null,
    coachNotificationEmail: data.coach_notification_email ?? null,
  };
}
