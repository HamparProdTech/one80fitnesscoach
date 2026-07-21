"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAssessment } from "./state";

const STEPS = [
  "Analyzing current body composition",
  "Estimating body-fat range",
  "Reviewing muscle distribution",
  "Matching your goal profile",
  "Generating transformation preview",
];

const MIN_DURATION_MS = 6000;

export function ProcessingScreen({ onDone }: { onDone: () => void }) {
  const { data, update } = useAssessment();
  const [progress, setProgress] = useState(0);
  const [activeStep, setActiveStep] = useState(0);
  const [aiDone, setAiDone] = useState(false);
  const startedRef = useRef(false);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    if (!data.frontPhoto) {
      setAiDone(true);
      return;
    }

    (async () => {
      const estimateP = fetch("/api/assessment/estimate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          frontPhoto: data.frontPhoto,
          sidePhoto: data.sidePhoto,
          heightCm: data.heightCm,
          weightKg: data.weightKg,
          goalWeightKg: data.goalWeightKg,
          age: data.age,
          primaryGoal: data.primaryGoal,
        }),
      })
        .then(async (res) => {
          if (!res.ok) throw new Error(await res.text());
          return res.json();
        })
        .then((bc) => update({ bodyComposition: bc }))
        .catch(() => {
          /* soft-fail; reveal just hides the strip */
        });

      const generateP = fetch("/api/assessment/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          frontPhoto: data.frontPhoto,
          primaryGoal: data.primaryGoal,
          goals: data.goals,
          heightCm: data.heightCm,
          weightKg: data.weightKg,
          goalWeightKg: data.goalWeightKg,
          variant: "goal",
        }),
      })
        .then(async (res) => {
          if (!res.ok) throw new Error(await res.text());
          return res.json();
        })
        .then((res) => update({ goalImageDataUrl: res.image }))
        .catch((e: unknown) =>
          update({ generationError: e instanceof Error ? e.message : "Generation failed" }),
        );

      const generateFutureP = fetch("/api/assessment/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          frontPhoto: data.frontPhoto,
          primaryGoal: data.primaryGoal,
          goals: data.goals,
          heightCm: data.heightCm,
          weightKg: data.weightKg,
          goalWeightKg: data.goalWeightKg,
          variant: "future",
        }),
      })
        .then(async (res) => {
          if (!res.ok) throw new Error(await res.text());
          return res.json();
        })
        .then((res) => update({ futureImageDataUrl: res.image }))
        .catch(() => {
          /* soft-fail; reveal just omits the future card */
        });

      await Promise.allSettled([estimateP, generateP, generateFutureP]);
      setAiDone(true);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const start = Date.now();
    const int = setInterval(() => {
      const elapsed = Date.now() - start;
      const capped = aiDone ? 100 : Math.min(92, (elapsed / MIN_DURATION_MS) * 92);
      setProgress(capped);
      setActiveStep(Math.min(STEPS.length - 1, Math.floor((capped / 100) * STEPS.length)));
      if (capped >= 100) {
        clearInterval(int);
        setTimeout(onDone, 500);
      }
    }, 100);
    return () => clearInterval(int);
  }, [aiDone, onDone]);

  return (
    <div className="fade-in-up">
      <div className="text-center">
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">Creating Your Transformation</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Our AI is analyzing your photos and generating your goal physique preview.
        </p>
      </div>

      <div className="mt-8">
        <div className="flex items-baseline justify-between text-sm">
          <span className="text-muted-foreground">Progress</span>
          <span className="font-semibold text-primary tabular-nums">{Math.round(progress)}%</span>
        </div>
        <div className="mt-2 h-2 w-full rounded-full bg-muted overflow-hidden">
          <div className="h-full bg-primary transition-all duration-200 ease-out" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <ul className="mt-8 space-y-3">
        {STEPS.map((s, i) => {
          const done = i < activeStep || progress >= 100;
          const active = i === activeStep && progress < 100;
          return (
            <li
              key={s}
              className={cn(
                "flex items-center gap-3 rounded-xl border px-4 py-3 transition-all",
                done && "border-primary/30 bg-primary-soft",
                active && "border-primary bg-primary-soft",
                !done && !active && "border-border bg-card opacity-60",
              )}
            >
              <span
                className={cn(
                  "flex h-6 w-6 items-center justify-center rounded-full",
                  done && "bg-primary text-primary-foreground",
                  active && "bg-primary/20 text-primary",
                  !done && !active && "bg-muted text-muted-foreground",
                )}
              >
                {done ? (
                  <Check className="h-3.5 w-3.5" strokeWidth={3} />
                ) : active ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <span className="text-[10px] font-semibold">{i + 1}</span>
                )}
              </span>
              <span className={cn("text-sm", done || active ? "text-foreground font-medium" : "text-muted-foreground")}>
                {s}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
