import { NextResponse } from "next/server";
import { z } from "zod";
import { analyzeBodyFat, generateTransformationImage } from "@/lib/gemini";
import { projectBodyFatGain, projectBodyFatLoss } from "@/lib/bodyFat";
import { getSettings } from "@/lib/settings";
import { definitionLabel, leanIntensityLabel, muscleGrowthLabel, muscleToneLabel } from "@/lib/promptLabels";

export const runtime = "nodejs";
export const maxDuration = 60;

const dataUrl = z.string().regex(/^data:image\/(png|jpeg|jpg|webp);base64,/, "Invalid image");

const Input = z.object({
  frontPhoto: dataUrl,
  primaryGoal: z.string().optional(),
  goals: z.string().optional(),
  heightCm: z.number().optional(),
  weightKg: z.number().min(35).max(250).optional(),
  goalWeightKg: z.number().min(35).max(250).optional(),
  variant: z.enum(["goal", "future"]).default("goal"),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const data = Input.parse(body);
    const isFuture = data.variant === "future";
    const genderNoun = "person";
    const settings = await getSettings();

    const gain = (data.primaryGoal ?? "").toLowerCase().includes("muscle") && !(data.primaryGoal ?? "").toLowerCase().includes("fat");

    const weightKg = data.weightKg ?? 80;
    const goalKg = data.goalWeightKg ?? Math.round(gain ? weightKg * 1.05 : weightKg * 0.92);
    // "Future" stretch goal pushes ~50% further past the stated goal than the 30-60 day preview.
    const futureKg = Math.round(weightKg + (goalKg - weightKg) * 1.5);
    const targetKg = isFuture ? futureKg : goalKg;
    const targetLb = Math.round(targetKg / 0.453592);

    const analysis = await analyzeBodyFat(data.frontPhoto, genderNoun);
    const currentBf = analysis.bfPercent;
    const fallbackCurrent = 22;
    const anchor = currentBf != null && analysis.confidence !== "low" ? currentBf : fallbackCurrent;

    const bfAggressiveness = isFuture ? settings.futureBfAggressiveness : settings.goalBfAggressiveness;
    const projection = gain
      ? projectBodyFatGain(anchor, isFuture, bfAggressiveness)
      : projectBodyFatLoss(anchor, isFuture, bfAggressiveness);
    const bfLow = projection.low;
    const bfHigh = projection.high;

    // Admin-tunable dials (see /admin/settings): how lean/defined the AI edit
    // should look, and how much muscle size/tone to add.
    const leanIntensity = isFuture ? settings.futureLeanIntensity : settings.goalLeanIntensity;
    const muscleIntensity = isFuture ? settings.futureMuscleIntensity : settings.goalMuscleIntensity;
    const intensityLabel = leanIntensityLabel(leanIntensity);
    const defLabel = definitionLabel(leanIntensity);
    const gainDetail = gain ? muscleGrowthLabel(muscleIntensity) : muscleToneLabel(muscleIntensity);
    const timeframe = isFuture ? "6-month+" : "30-60 day";

    const { dataUrl: outUrl } = await generateTransformationImage({
      photoDataUrl: data.frontPhoto,
      genderNoun,
      targetLb,
      targetKg,
      bfLow,
      bfHigh,
      currentBf,
      currentBfConfidence: analysis.confidence,
      gain,
      intensityLabel,
      definitionLabel: defLabel,
      gainDetail,
      timeframe,
    });

    return NextResponse.json({ image: outUrl, variant: data.variant });
  } catch (e) {
    console.error("generate error", e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Generation failed" },
      { status: 400 },
    );
  }
}
