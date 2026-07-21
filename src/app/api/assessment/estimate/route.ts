import { NextResponse } from "next/server";
import { z } from "zod";
import { analyzeBodyFat } from "@/lib/gemini";
import { projectBodyFatGain, projectBodyFatLoss } from "@/lib/bodyFat";
import { getSettings } from "@/lib/settings";

export const runtime = "nodejs";
export const maxDuration = 60;

const dataUrl = z.string().regex(/^data:image\/(png|jpeg|jpg|webp);base64,/, "Invalid image");

const Input = z.object({
  frontPhoto: dataUrl,
  sidePhoto: dataUrl.optional(),
  heightCm: z.number().min(120).max(230).optional(),
  weightKg: z.number().min(35).max(250).optional(),
  goalWeightKg: z.number().min(35).max(250).optional(),
  age: z.string().optional(),
  primaryGoal: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const data = Input.parse(body);

    const [analysis, settings] = await Promise.all([analyzeBodyFat(data.frontPhoto, "person"), getSettings()]);

    const bf = analysis.bfPercent ?? 22;
    const low = Math.max(5, bf - 2);
    const high = Math.min(55, bf + 2);
    const mid = (low + high) / 2;
    const leanMassKg = data.weightKg ? Math.round(data.weightKg * (1 - mid / 100) * 10) / 10 : 0;

    const gain = (data.primaryGoal ?? "").toLowerCase().includes("muscle") && !(data.primaryGoal ?? "").toLowerCase().includes("fat");
    const goalProjection = gain
      ? projectBodyFatGain(mid, false, settings.goalBfAggressiveness)
      : projectBodyFatLoss(mid, false, settings.goalBfAggressiveness);
    const futureProjection = gain
      ? projectBodyFatGain(mid, true, settings.futureBfAggressiveness)
      : projectBodyFatLoss(mid, true, settings.futureBfAggressiveness);

    return NextResponse.json({
      low,
      high,
      confidence: analysis.confidence,
      leanMassKg,
      notes: analysis.notes,
      goalBfPct: goalProjection.goalPct,
      futureBfPct: futureProjection.goalPct,
    });
  } catch (e) {
    console.error("estimate error", e);
    return NextResponse.json({ error: e instanceof Error ? e.message : "Estimation failed" }, { status: 400 });
  }
}
