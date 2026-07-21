import { NextResponse } from "next/server";
import { z } from "zod";
import { supabaseAdmin } from "@/lib/supabase/server";
import { getSettings } from "@/lib/settings";

export const runtime = "nodejs";
export const maxDuration = 30;

const dataUrl = z.string().regex(/^data:image\/(png|jpeg|jpg|webp);base64,/);

const Input = z.object({
  leadId: z.string().uuid().optional(),
  firstName: z.string().trim().min(1).max(100),
  lastName: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(255),
  age: z.string().optional(),
  primaryGoal: z.string().optional(),
  heightCm: z.number().optional(),
  weightKg: z.number().optional(),
  goalWeightKg: z.number().optional(),
  goals: z.string().optional(),
  challenges: z.string().optional(),
  frontPhoto: dataUrl.optional(),
  sidePhoto: dataUrl.optional(),
  goalImageDataUrl: dataUrl.optional(),
  futureImageDataUrl: dataUrl.optional(),
  bodyComposition: z
    .object({
      low: z.number(),
      high: z.number(),
      confidence: z.string(),
      leanMassKg: z.number(),
      goalBfPct: z.number().optional(),
      futureBfPct: z.number().optional(),
    })
    .optional(),
});

async function uploadPhoto(
  supabase: ReturnType<typeof supabaseAdmin>,
  leadId: string,
  label: string,
  dataUrlStr: string,
): Promise<string | null> {
  const match = dataUrlStr.match(/^data:([^;]+);base64,(.*)$/s);
  if (!match) return null;
  const [, mime, b64] = match;
  const ext = mime.split("/")[1] || "jpg";
  const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  const path = `${leadId}/${label}.${ext}`;
  const { error } = await supabase.storage.from("transformation-photos").upload(path, bytes, {
    contentType: mime,
    upsert: true,
  });
  if (error) {
    console.error(`upload ${label} failed`, error.message);
    return null;
  }
  const { data: signed } = await supabase.storage
    .from("transformation-photos")
    .createSignedUrl(path, 60 * 60 * 24 * 365);
  return signed?.signedUrl ?? null;
}

/**
 * Finalizes a lead at the end of the assessment flow (the "Choose a Time"
 * click): fills in biometrics/goals/photos/body-composition and marks
 * booked_call = true.
 *
 * If `leadId` is present (the common case — set by the early /api/leads
 * create right after the primary-goal step), this UPDATEs that existing
 * row. If it's missing — e.g. the early save failed, or someone's session
 * predates this change — it falls back to a fresh INSERT so a lead is never
 * lost outright.
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const data = Input.parse(body);
    const supabase = supabaseAdmin();

    const fields = {
      first_name: data.firstName,
      last_name: data.lastName,
      email: data.email,
      age_range: data.age ?? null,
      primary_goal: data.primaryGoal ?? null,
      height_cm: data.heightCm ?? null,
      weight_kg: data.weightKg ?? null,
      goal_weight_kg: data.goalWeightKg ?? null,
      goals: data.goals ?? null,
      challenges: data.challenges ?? null,
      body_fat_low: data.bodyComposition?.low ?? null,
      body_fat_high: data.bodyComposition?.high ?? null,
      body_fat_confidence: data.bodyComposition?.confidence ?? null,
      lean_mass_kg: data.bodyComposition?.leanMassKg ?? null,
      goal_body_fat_pct: data.bodyComposition?.goalBfPct ?? null,
      future_body_fat_pct: data.bodyComposition?.futureBfPct ?? null,
      booked_call: true,
    };

    let leadId = data.leadId;

    if (leadId) {
      const { error: updErr } = await supabase.from("leads").update(fields).eq("id", leadId);
      if (updErr) throw new Error(updErr.message);
    } else {
      const { data: inserted, error: insErr } = await supabase
        .from("leads")
        .insert(fields)
        .select("id")
        .single();
      if (insErr || !inserted) throw new Error(insErr?.message || "Insert failed");
      leadId = inserted.id;
    }

    const [frontUrl, sideUrl, goalUrl, futureUrl] = await Promise.all([
      data.frontPhoto ? uploadPhoto(supabase, leadId, "front", data.frontPhoto) : null,
      data.sidePhoto ? uploadPhoto(supabase, leadId, "side", data.sidePhoto) : null,
      data.goalImageDataUrl ? uploadPhoto(supabase, leadId, "goal", data.goalImageDataUrl) : null,
      data.futureImageDataUrl ? uploadPhoto(supabase, leadId, "future", data.futureImageDataUrl) : null,
    ]);

    await supabase
      .from("leads")
      .update({
        front_photo_url: frontUrl,
        side_photo_url: sideUrl,
        goal_image_url: goalUrl,
        future_image_url: futureUrl,
      })
      .eq("id", leadId);

    // Best-effort email notifications — skipped gracefully if Resend isn't configured yet.
    void getSettings()
      .then((settings) =>
        sendLeadEmails({
          to: data.email,
          firstName: data.firstName,
          coachEmail: settings.coachNotificationEmail || process.env.COACH_NOTIFICATION_EMAIL,
        }),
      )
      .catch((e) => console.error("email send failed", e));

    return NextResponse.json({ id: leadId });
  } catch (e) {
    console.error("lead finalize error", e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Could not save lead" },
      { status: 400 },
    );
  }
}

async function sendLeadEmails(args: { to: string; firstName: string; coachEmail?: string }) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return; // email optional — leads are still captured in Supabase either way
  const { Resend } = await import("resend");
  const resend = new Resend(apiKey);
  const from = process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev";

  await resend.emails.send({
    from,
    to: args.to,
    subject: "Your transformation preview + next steps",
    html: `<p>Hi ${args.firstName},</p><p>Thanks for completing your transformation assessment. Your coach will reach out shortly to confirm your strategy call.</p>`,
  });

  if (args.coachEmail) {
    await resend.emails.send({
      from,
      to: args.coachEmail,
      subject: `New lead: ${args.firstName}`,
      html: `<p>New transformation assessment lead: ${args.firstName} (${args.to}). View it in the admin dashboard.</p>`,
    });
  }
}
