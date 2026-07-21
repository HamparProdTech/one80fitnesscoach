/**
 * Turns the 1-10 admin dials (from app_settings) into the descriptive phrases
 * fed into the Gemini image-editing prompt. Keeping this graduated (instead
 * of a hardcoded pair of "goal" / "future" presets) is what lets a coach
 * dial the AI's leanness and muscle-growth intensity up or down from
 * /admin/settings without touching code.
 */

export function leanIntensityLabel(intensity: number): string {
  if (intensity <= 2) return "very subtle, barely-noticeable";
  if (intensity <= 4) return "subtle, realistic";
  if (intensity <= 6) return "clear, visibly noticeable";
  if (intensity <= 8) return "dramatic but natural";
  return "extreme, maximally dramatic";
}

export function definitionLabel(intensity: number): string {
  if (intensity <= 3) return "NOT shredded, NO visible six-pack, only a hint of muscle tone";
  if (intensity <= 5) return "some early muscle definition, waist visibly tighter, abs not fully visible";
  if (intensity <= 7) return "clearly visible abs, sharp muscle separation, tight defined waist, dry lean look";
  return "very tight waist, clearly visible six-pack abs, sharp muscle separation, dry conditioned look";
}

/** Used when the goal is muscle gain: how much bigger the muscles get. */
export function muscleGrowthLabel(intensity: number): string {
  if (intensity <= 2) return "very slightly fuller muscles, minimal size change";
  if (intensity <= 4) return "slightly larger chest and shoulders, modest size increase";
  if (intensity <= 6) return "noticeably larger chest, shoulders, arms and legs; V-taper more pronounced";
  if (intensity <= 8) return "significantly larger, fuller muscle mass across chest, shoulders, arms and legs; strong V-taper";
  return "dramatically larger, highly muscular build with maximum size and a sharp V-taper";
}

/** Used when the goal is fat loss: how much visible muscle tone shows through as the body leans out. */
export function muscleToneLabel(intensity: number): string {
  if (intensity <= 2) return "leaner torso with minimal added muscle tone";
  if (intensity <= 4) return "leaner torso, flatter stomach, slightly more visible waist and shoulder proportions";
  if (intensity <= 6) return "leaner torso, flatter stomach, more visible waist and shoulder proportions, some added muscle tone";
  if (intensity <= 8) return "leaner torso with visibly built shoulders, arms and back, athletic V-taper";
  return "leaner torso with a highly built, athletic frame — broad shoulders, defined arms and back, strong V-taper";
}
