/**
 * Direct calls to Google's Gemini API — no third-party gateway.
 * Requires GEMINI_API_KEY (from https://aistudio.google.com/apikey).
 *
 * Models:
 *  - gemini-2.5-flash        → vision analysis (body-fat estimate)
 *  - gemini-3.1-flash-image  → photorealistic image editing (the transformation)
 */

const GEMINI_BASE = "https://generativelanguage.googleapis.com/v1beta/models";

function apiKey(): string {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY not configured");
  return key;
}

function dataUrlToInlineData(dataUrl: string): { mimeType: string; data: string } {
  const match = dataUrl.match(/^data:([^;]+);base64,(.*)$/s);
  if (!match) throw new Error("Expected a base64 data URL image");
  return { mimeType: match[1], data: match[2] };
}

export interface BodyFatEstimate {
  bfPercent: number | null;
  confidence: "low" | "medium" | "high";
  notes: string;
}

/**
 * Visual, non-medical body-fat bracket estimate from a single consented self-upload photo.
 */
export async function analyzeBodyFat(photoDataUrl: string, genderNoun: string): Promise<BodyFatEstimate> {
  const system =
    "You are a certified fitness coach reviewing a progress photo a client uploaded of themselves for a " +
    "private fitness assessment. Give a rough visual body-fat percentage estimate using the standard visual " +
    "body-fat reference chart used by personal trainers. This is a self-assessment tool for a consenting adult " +
    "client, not a medical diagnosis. Return STRICT JSON only, no markdown fences: " +
    '{"body_fat_percent": <integer 5-50>, "confidence": "low"|"medium"|"high", "notes": <short, non-medical string>}';

  const { mimeType, data } = dataUrlToInlineData(photoDataUrl);

  const res = await fetch(`${GEMINI_BASE}/gemini-3.5-flash:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey() },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [
        {
          role: "user",
          parts: [
            { text: `Subject appears to be a ${genderNoun}. Estimate current visual body-fat % from this photo and return the JSON.` },
            { inlineData: { mimeType, data } },
          ],
        },
      ],
      generationConfig: { responseMimeType: "application/json" },
    }),
  });

  if (!res.ok) {
    const t = await res.text().catch(() => "");
    console.error("Gemini vision error", res.status, t.slice(0, 300));
    return { bfPercent: null, confidence: "low", notes: `analyzer ${res.status}` };
  }

  const json = await res.json();
  const raw: string = json?.candidates?.[0]?.content?.parts?.[0]?.text ?? "{}";
  let parsed: Record<string, unknown> = {};
  try {
    parsed = JSON.parse(raw);
  } catch {
    const m = raw.match(/\{[\s\S]*\}/);
    if (m) {
      try {
        parsed = JSON.parse(m[0]);
      } catch {
        /* ignore */
      }
    }
  }

  const bfRaw = Number(parsed.body_fat_percent);
  const bfPercent = Number.isFinite(bfRaw) ? Math.max(5, Math.min(50, Math.round(bfRaw))) : null;
  const confRaw = String(parsed.confidence ?? "low").toLowerCase();
  const confidence = (["low", "medium", "high"] as const).includes(confRaw as never)
    ? (confRaw as "low" | "medium" | "high")
    : "low";
  const notes = typeof parsed.notes === "string" ? parsed.notes.slice(0, 400) : "";

  return { bfPercent, confidence, notes };
}

export interface TransformParams {
  photoDataUrl: string;
  genderNoun: string;
  targetLb: number;
  targetKg: number;
  bfLow: number;
  bfHigh: number;
  currentBf: number | null;
  currentBfConfidence: string;
  gain: boolean;
  intensityLabel: string;
  definitionLabel: string;
  gainDetail: string;
  timeframe: string;
}

/**
 * Photorealistic AFTER-photo edit: same person, transformed body, identity fully preserved.
 * Prompt structure adapted from a proven prior implementation of this exact use case.
 */
export async function generateTransformationImage(p: TransformParams): Promise<{ dataUrl: string }> {
  const startingBfClause =
    p.currentBf != null
      ? `The subject in the source photo is currently at approximately ${p.currentBf}% body fat (analyst confidence: ${p.currentBfConfidence}). Transform FROM that starting point TO the target below — do not ignore the current physique.`
      : `The subject's current body fat could not be reliably estimated from the photo; base the change on the visible starting physique.`;

  const physiqueDescription = `a ${p.intensityLabel} ${p.timeframe} transformation: ${p.gainDetail}, ${p.definitionLabel}, body fat around ${p.bfLow}-${p.bfHigh}%`;

  const prompt =
    `Create an AFTER body-transformation photo by editing the uploaded source image. The person must still be ` +
    `the SAME ${p.genderNoun}, but the body shape must visibly change from the source photo and must NOT be ` +
    `returned unchanged. ${startingBfClause} Target body: approximately ${p.targetLb} lbs (${p.targetKg} kg), ` +
    `${physiqueDescription}. Make the difference obvious at a glance: change the waist, abdomen, chest, ` +
    `shoulders, arms, legs and overall silhouette according to the target. Preserve identity exactly: same face, ` +
    `hair, skin tone, camera angle, framing, room/background and lighting. Do NOT add, remove, or alter tattoos, ` +
    `birthmarks, scars, moles, or any body markings — keep the skin exactly as it appears in the source photo. ` +
    `Keep the same pose and general outfit state when possible. No text overlays, graphics, extra people, glamour ` +
    `retouching, filters, or cartoon effects. Photorealistic phone mirror progress photo.`;

  const { mimeType, data } = dataUrlToInlineData(p.photoDataUrl);

  const res = await fetch(`${GEMINI_BASE}/gemini-3.1-flash-image:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey() },
    body: JSON.stringify({
      contents: [
        {
          role: "user",
          parts: [{ text: prompt }, { inlineData: { mimeType, data } }],
        },
      ],
      generationConfig: { responseModalities: ["IMAGE"] },
    }),
  });

  if (!res.ok) {
    const t = await res.text().catch(() => "");
    throw new Error(`Image generation failed ${res.status}: ${t.slice(0, 300)}`);
  }

  const json = await res.json();
  const part = json?.candidates?.[0]?.content?.parts?.find((pt: { inlineData?: { data?: string } }) => pt.inlineData?.data);
  const outData: string | undefined = part?.inlineData?.data;
  const outMime: string = part?.inlineData?.mimeType ?? "image/png";
  if (!outData) throw new Error("No image returned from Gemini");

  return { dataUrl: `data:${outMime};base64,${outData}` };
}
