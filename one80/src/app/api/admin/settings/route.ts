import { NextResponse } from "next/server";
import { z } from "zod";
import { getSettings, updateSettings } from "@/lib/settings";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const Patch = z.object({
  goalLeanIntensity: z.number().min(1).max(10).optional(),
  futureLeanIntensity: z.number().min(1).max(10).optional(),
  goalMuscleIntensity: z.number().min(1).max(10).optional(),
  futureMuscleIntensity: z.number().min(1).max(10).optional(),
  goalBfAggressiveness: z.number().min(1).max(10).optional(),
  futureBfAggressiveness: z.number().min(1).max(10).optional(),
  bookingLink: z.string().trim().max(500).nullable().optional(),
  coachNotificationEmail: z.string().trim().max(255).nullable().optional(),
});

export async function GET() {
  try {
    const settings = await getSettings();
    return NextResponse.json(settings);
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Could not load settings" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const patch = Patch.parse(body);
    const settings = await updateSettings(patch);
    return NextResponse.json(settings);
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Could not save settings" }, { status: 400 });
  }
}
