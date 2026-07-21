"use client";

import { useMemo, useState } from "react";
import { QuestionLayout } from "./QuestionLayout";
import { Input } from "@/components/ui/input";
import { useAssessment } from "./state";
import { cn } from "@/lib/utils";

function UnitToggle<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: readonly T[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="inline-flex rounded-full bg-muted p-1 text-xs font-semibold">
      {options.map((o) => (
        <button
          key={o}
          type="button"
          onClick={() => onChange(o)}
          className={cn(
            "px-3 py-1.5 rounded-full transition-colors",
            value === o ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
          )}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

export function HeightStep({ onContinue, onClose }: { onContinue: () => void; onClose?: () => void }) {
  const { data, update } = useAssessment();
  const [unit, setUnit] = useState<"cm" | "ft/in">("ft/in");
  const [cm, setCm] = useState<string>(data.heightCm ? String(Math.round(data.heightCm)) : "");
  const [ft, setFt] = useState<string>(data.heightCm ? String(Math.floor(data.heightCm / 2.54 / 12)) : "");
  const [inch, setInch] = useState<string>(
    data.heightCm ? String(Math.round((data.heightCm / 2.54) % 12)) : "",
  );

  const heightCm = useMemo(() => {
    if (unit === "cm") {
      const n = Number(cm);
      return Number.isFinite(n) && n >= 120 && n <= 230 ? n : null;
    }
    const f = Number(ft);
    const i = Number(inch || 0);
    if (!Number.isFinite(f) || f < 4 || f > 7) return null;
    if (!Number.isFinite(i) || i < 0 || i > 11) return null;
    return Math.round((f * 12 + i) * 2.54);
  }, [unit, cm, ft, inch]);

  const commit = () => {
    if (heightCm) {
      update({ heightCm });
      onContinue();
    }
  };

  return (
    <QuestionLayout
      title="How tall are you?"
      helper="This helps us tailor your body composition estimate."
      onContinue={commit}
      onClose={onClose}
      continueDisabled={!heightCm}
    >
      <div className="flex justify-end mb-3">
        <UnitToggle value={unit} options={["cm", "ft/in"] as const} onChange={setUnit} />
      </div>
      {unit === "cm" ? (
        <div className="relative">
          <Input
            type="number"
            inputMode="numeric"
            value={cm}
            onChange={(e) => setCm(e.target.value)}
            placeholder="175"
            className="h-14 text-lg pr-14"
            autoFocus
          />
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">cm</span>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <div className="relative">
            <Input
              type="number"
              inputMode="numeric"
              value={ft}
              onChange={(e) => setFt(e.target.value)}
              placeholder="5"
              className="h-14 text-lg pr-10"
              autoFocus
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">ft</span>
          </div>
          <div className="relative">
            <Input
              type="number"
              inputMode="numeric"
              value={inch}
              onChange={(e) => setInch(e.target.value)}
              placeholder="9"
              className="h-14 text-lg pr-10"
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">in</span>
          </div>
        </div>
      )}
    </QuestionLayout>
  );
}

function WeightInput({
  value,
  onChange,
  autoFocus,
}: {
  value: number | null;
  onChange: (kg: number | null) => void;
  autoFocus?: boolean;
}) {
  const [unit, setUnit] = useState<"kg" | "lb">("lb");
  const [text, setText] = useState<string>(value ? String(Math.round(value * 2.20462)) : "");

  const commit = (raw: string) => {
    setText(raw);
    const n = Number(raw);
    if (!Number.isFinite(n) || n <= 0) return onChange(null);
    const kg = unit === "kg" ? n : n / 2.20462;
    if (kg < 35 || kg > 250) return onChange(null);
    onChange(Math.round(kg * 10) / 10);
  };

  const switchUnit = (u: "kg" | "lb") => {
    if (u === unit) return;
    const n = Number(text);
    if (Number.isFinite(n) && n > 0) {
      const kg = unit === "kg" ? n : n / 2.20462;
      const next = u === "kg" ? kg : kg * 2.20462;
      setText(String(Math.round(next)));
    }
    setUnit(u);
  };

  return (
    <div>
      <div className="flex justify-end mb-3">
        <UnitToggle value={unit} options={["kg", "lb"] as const} onChange={switchUnit} />
      </div>
      <div className="relative">
        <Input
          type="number"
          inputMode="decimal"
          value={text}
          onChange={(e) => commit(e.target.value)}
          placeholder={unit === "kg" ? "80" : "180"}
          className="h-14 text-lg pr-14"
          autoFocus={autoFocus}
        />
        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">{unit}</span>
      </div>
    </div>
  );
}

export function WeightStep({ onContinue, onClose }: { onContinue: () => void; onClose?: () => void }) {
  const { data, update } = useAssessment();
  const [kg, setKg] = useState<number | null>(data.weightKg ?? null);

  const commit = () => {
    if (kg) {
      update({ weightKg: kg });
      onContinue();
    }
  };

  return (
    <QuestionLayout
      title="What's your current weight?"
      helper="We'll use this with your photos to estimate body composition."
      onContinue={commit}
      onClose={onClose}
      continueDisabled={!kg}
    >
      <WeightInput value={kg} onChange={setKg} autoFocus />
    </QuestionLayout>
  );
}

export function GoalWeightStep({ onContinue, onClose }: { onContinue: () => void; onClose?: () => void }) {
  const { data, update } = useAssessment();
  const [kg, setKg] = useState<number | null>(data.goalWeightKg ?? null);

  const commit = () => {
    if (kg) {
      update({ goalWeightKg: kg });
      onContinue();
    }
  };

  const aggressive = kg && data.weightKg ? Math.abs(kg - data.weightKg) / data.weightKg > 0.15 : false;

  return (
    <QuestionLayout
      title="What's your goal weight?"
      helper="A realistic target we can work toward together."
      onContinue={commit}
      onClose={onClose}
      continueDisabled={!kg}
    >
      <WeightInput value={kg} onChange={setKg} autoFocus />
      {aggressive && (
        <p className="mt-3 text-xs text-muted-foreground">
          That's an ambitious target — your coach will map out a realistic timeline on the call.
        </p>
      )}
    </QuestionLayout>
  );
}
