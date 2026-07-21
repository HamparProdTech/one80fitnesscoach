import { NextResponse } from "next/server";
import { z } from "zod";
import { supabaseAdmin } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const maxDuration = 20;

const Input = z.object({
  firstName: z.string().trim().min(1).max(100),
  lastName: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(255),
  age: z.string().optional(),
  primaryGoal: z.string().optional(),
});

/**
 * Early lead capture — fired as soon as someone has given us name + email +
 * primary goal (see AssessmentModal's handlePrimaryGoalContinue), well
 * before they reach the final booking step. This is the single biggest
 * lever for not losing leads who drop off partway through photos/AI
 * generation: we already have a row for them. `booked_call` stays false
 * here; /api/leads/finalize flips it to true and fills in the rest once
 * they complete the flow.
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const data = Input.parse(body);
    const supabase = supabaseAdmin();

    const { data: inserted, error } = await supabase
      .from("leads")
      .insert({
        first_name: data.firstName,
        last_name: data.lastName,
        email: data.email,
        age_range: data.age ?? null,
        primary_goal: data.primaryGoal ?? null,
        booked_call: false,
      })
      .select("id")
      .single();

    if (error || !inserted) throw new Error(error?.message || "Insert failed");

    return NextResponse.json({ id: inserted.id });
  } catch (e) {
    console.error("lead create error", e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Could not save lead" },
      { status: 400 },
    );
  }
}
