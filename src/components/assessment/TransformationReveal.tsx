"use client";

import { useState } from "react";
import { useAssessment } from "./state";
import { Button } from "@/components/ui/button";
import { Sparkles, Info, AlertTriangle, ArrowRight, ZoomIn, X } from "lucide-react";

const kgToLb = (kg: number) => Math.round(kg * 2.20462);

export function TransformationReveal({ onContinue }: { onContinue: () => void }) {
  const { data } = useAssessment();
  const before = data.frontPhoto;
  const goal = data.goalImageDataUrl;
  const future = data.futureImageDataUrl;
  const failed = !goal && data.generationError;
  const bc = data.bodyComposition;
  const [zoomed, setZoomed] = useState<{ src: string; label: string } | null>(null);

  const futureWeightKg =
    data.weightKg && data.goalWeightKg ? data.weightKg + (data.goalWeightKg - data.weightKg) * 1.5 : undefined;
  const futureBfPct = bc?.futureBfPct;

  return (
    <div className="fade-in-up">
      <div className="text-center">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold tracking-wider uppercase text-primary">
          <Sparkles className="h-3.5 w-3.5" /> Preview Ready
        </div>
        <h1 className="mt-3 text-2xl sm:text-3xl font-semibold tracking-tight">Your Transformation Preview</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          A projection based on your goals and current physique.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-3 gap-2 sm:gap-4">
        <ImageCard label="Before" src={before} onZoom={setZoomed} />
        <ImageCard label="Goal" src={goal ?? before} accent={!!goal} onZoom={setZoomed} />
        <ImageCard label="Future" src={future ?? goal ?? before} accent={!!future} onZoom={setZoomed} />
      </div>

      {zoomed && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-foreground/90 p-4 sm:p-8"
          onClick={() => setZoomed(null)}
        >
          <button
            type="button"
            onClick={() => setZoomed(null)}
            aria-label="Close"
            className="absolute top-4 right-4 sm:top-6 sm:right-6 h-10 w-10 rounded-full bg-card/20 text-white hover:bg-card/30 grid place-items-center transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
          <div className="pointer-events-none absolute top-4 left-4 sm:top-6 sm:left-6 rounded-full bg-card/95 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-foreground">
            {zoomed.label}
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={zoomed.src}
            alt={zoomed.label}
            onClick={(e) => e.stopPropagation()}
            className="max-h-full max-w-full rounded-2xl object-contain shadow-modal"
          />
        </div>
      )}

      {(bc || data.weightKg) && (
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {bc && (
            <HeroStat
              label="Body fat"
              now={`${bc.low}–${bc.high}%`}
              goal={bc.goalBfPct != null ? `~${bc.goalBfPct}%` : "—"}
              future={futureBfPct != null ? `~${futureBfPct}%` : "—"}
            />
          )}
          {data.weightKg && (
            <HeroStat
              label="Weight"
              now={`${kgToLb(data.weightKg)} lb`}
              goal={data.goalWeightKg ? `${kgToLb(data.goalWeightKg)} lb` : "—"}
              future={futureWeightKg ? `${kgToLb(futureWeightKg)} lb` : "—"}
            />
          )}
        </div>
      )}

      {failed && (
        <div className="mt-5 flex gap-2 rounded-xl border border-amber-500/30 bg-amber-50 p-3.5 text-xs text-amber-800">
          <AlertTriangle className="h-4 w-4 flex-shrink-0 mt-0.5" />
          <p>We couldn&apos;t generate your AI preview this time, but your submission was saved. A coach will review your photos on the call.</p>
        </div>
      )}

      {bc && (
        <div className="mt-6 rounded-xl border border-primary/20 bg-primary-soft p-4">
          <div className="text-[10px] font-semibold uppercase tracking-widest text-primary">Visual Estimate</div>
          <div className="mt-2 flex flex-wrap items-baseline gap-x-6 gap-y-2">
            <Stat label="Lean mass" value={`~${kgToLb(bc.leanMassKg)} lb`} />
            {bc.goalBfPct != null && <Stat label="Goal body fat" value={`~${bc.goalBfPct}%`} />}
          </div>
          <p className="mt-3 text-[11px] text-muted-foreground">
            Visual estimate from your photos — your coach will confirm on the call. Goal body-fat is a healthy, sustainable target, not a promise.
          </p>
        </div>
      )}

      <div className="mt-5 flex gap-2 rounded-xl bg-muted/60 p-3.5 text-xs text-muted-foreground">
        <Info className="h-4 w-4 flex-shrink-0 mt-0.5" />
        <p>
          This is an AI-generated projection, not a guaranteed result and not a medical assessment. Actual progress
          depends on consistency, nutrition, training, sleep, health, and other personal factors.
        </p>
      </div>

      <div className="mt-8 flex justify-center">
        <Button size="lg" onClick={onContinue} className="min-w-56">
          Get My Personalized Plan
        </Button>
      </div>
    </div>
  );
}

function HeroStat({ label, now, goal, future }: { label: string; now: string; goal: string; future?: string }) {
  return (
    <div className="rounded-2xl border border-primary/25 bg-primary-soft p-4">
      <div className="text-[10px] font-semibold uppercase tracking-widest text-primary">{label}</div>
      <div className="mt-2 flex items-center gap-2">
        <div className="flex-1">
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Now</div>
          <div className="text-lg font-bold text-foreground tabular-nums">{now}</div>
        </div>
        <ArrowRight className="h-4 w-4 text-primary flex-shrink-0" />
        <div className="flex-1">
          <div className="text-[10px] uppercase tracking-wider text-primary">Goal</div>
          <div className="text-lg font-bold text-primary tabular-nums">{goal}</div>
        </div>
        {future && (
          <>
            <ArrowRight className="h-4 w-4 text-primary flex-shrink-0" />
            <div className="flex-1 text-right">
              <div className="text-[10px] uppercase tracking-wider text-primary">Future</div>
              <div className="text-lg font-bold text-primary tabular-nums">{future}</div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function ImageCard({
  label,
  src,
  accent,
  onZoom,
}: {
  label: string;
  src?: string;
  accent?: boolean;
  onZoom?: (v: { src: string; label: string }) => void;
}) {
  return (
    <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-surface border border-border">
      {src ? (
        <button
          type="button"
          onClick={() => onZoom?.({ src, label })}
          aria-label={`Zoom ${label} photo`}
          className="group absolute inset-0 h-full w-full cursor-zoom-in"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt={label} className="h-full w-full object-cover" />
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-foreground/0 group-hover:bg-foreground/20 transition-colors">
            <span className="opacity-0 group-hover:opacity-100 transition-opacity h-9 w-9 rounded-full bg-card/95 grid place-items-center text-foreground">
              <ZoomIn className="h-4 w-4" />
            </span>
          </div>
        </button>
      ) : (
        <div className="h-full w-full grid place-items-center text-muted-foreground text-sm">No image</div>
      )}
      <div className="pointer-events-none absolute top-3 left-3 rounded-full bg-card/95 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-foreground">
        {label}
      </div>
      {accent && (
        <div className="pointer-events-none absolute top-3 right-3 rounded-full bg-primary px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-primary-foreground">
          AI
        </div>
      )}
    </div>
  );
}

function Stat({ label, value, capitalize }: { label: string; value: string; capitalize?: boolean }) {
  return (
    <div>
      <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className={`text-base font-semibold text-foreground ${capitalize ? "capitalize" : ""}`}>{value}</div>
    </div>
  );
}
