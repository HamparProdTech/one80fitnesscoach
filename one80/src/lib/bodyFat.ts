/**
 * Projects a target body-fat range from a current estimate ("anchor").
 *
 * The drop scales with how far the anchor sits above a lean baseline, so a
 * higher starting body-fat % produces a proportionally bigger drop instead of
 * a flat point offset. This keeps the projection realistic across a wide
 * range of starting points instead of over- or under-shooting at the
 * extremes.
 *
 * `aggressiveness` (1-10, default 5) is the admin-tunable dial from
 * /admin/settings — it scales how ambitious the projection is. 5 reproduces
 * the original hardcoded calibration:
 *   30% anchor -> goal ~25% (5 pt drop),   future ~15-18% (13.5 pt drop)
 *   22% anchor -> goal ~19% (3 pt drop),   future ~13-15% (8 pt drop)
 */
const LEAN_BASELINE = 10;
const BF_MIN = 6;
const DEFAULT_AGGRESSIVENESS = 5;

export interface BodyFatProjection {
  low: number;
  high: number;
  goalPct: number;
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

/** Maps a 1-10 dial to a value between min and max (5 lands roughly in the middle). */
function scale(aggressiveness: number, min: number, max: number): number {
  const clamped = Math.min(10, Math.max(1, aggressiveness));
  return min + ((clamped - 1) / 9) * (max - min);
}

export function projectBodyFatLoss(
  anchor: number,
  isFuture: boolean,
  aggressiveness: number = DEFAULT_AGGRESSIVENESS,
): BodyFatProjection {
  const distanceToLean = Math.max(0, anchor - LEAN_BASELINE);
  const dropFraction = isFuture ? scale(aggressiveness, 0.5, 0.85) : scale(aggressiveness, 0.15, 0.35);
  const spread = isFuture ? 1.5 : 1;
  const minDrop = isFuture ? 8 : 3;
  const maxDrop = isFuture ? 16 : 8;
  const drop = Math.min(maxDrop, Math.max(minDrop, dropFraction * distanceToLean));
  const center = anchor - drop;
  const low = Math.max(BF_MIN, center - spread / 2);
  const high = Math.max(low + 0.5, center + spread / 2);
  return { low: round1(low), high: round1(high), goalPct: Math.round(center) };
}

export function projectBodyFatGain(
  anchor: number,
  isFuture: boolean,
  aggressiveness: number = DEFAULT_AGGRESSIVENESS,
): BodyFatProjection {
  const addMin = isFuture ? scale(aggressiveness, 3, 9) : scale(aggressiveness, 1, 3);
  const addMax = isFuture ? scale(aggressiveness, 6, 14) : scale(aggressiveness, 2, 6);
  const low = Math.max(3, anchor + addMin);
  const high = Math.max(low + 0.5, anchor + addMax);
  return { low: round1(low), high: round1(high), goalPct: Math.round((low + high) / 2) };
}
