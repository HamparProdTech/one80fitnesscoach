"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

export type AgeRange = "18-24" | "25-34" | "35-44" | "45-54" | "55-64" | "65+";
export type PrimaryGoal =
  | "Lose fat"
  | "Build muscle"
  | "Lose fat + gain muscle"
  | "Improve overall health";

export interface BodyComposition {
  low: number;
  high: number;
  confidence: "low" | "medium" | "high";
  leanMassKg: number;
  notes: string;
  goalBfPct?: number;
  futureBfPct?: number;
}

export interface AssessmentData {
  age?: AgeRange;
  primaryGoal?: PrimaryGoal;
  heightCm?: number;
  weightKg?: number;
  goalWeightKg?: number;
  goals: string;
  challenges: string;
  frontPhoto?: string; // data URL
  sidePhoto?: string; // data URL
  consent: boolean;
  firstName: string;
  lastName: string;
  email: string;
  emailConsent: boolean;
  leadId?: string;
  goalImageDataUrl?: string;
  futureImageDataUrl?: string;
  generationError?: string;
  bodyComposition?: BodyComposition;
}

const initial: AssessmentData = {
  goals: "",
  challenges: "",
  consent: false,
  firstName: "",
  lastName: "",
  email: "",
  emailConsent: false,
};

interface Ctx {
  step: number;
  totalSteps: number;
  data: AssessmentData;
  update: (patch: Partial<AssessmentData>) => void;
  next: () => void;
  back: () => void;
  goTo: (n: number) => void;
  reset: () => void;
}

const AssessmentContext = createContext<Ctx | null>(null);

export const TOTAL_STEPS = 14;

export function AssessmentProvider({ children }: { children: ReactNode }) {
  const [step, setStep] = useState(1);
  const [data, setData] = useState<AssessmentData>(initial);

  const update = (patch: Partial<AssessmentData>) =>
    setData((d) => ({ ...d, ...patch }));
  const next = () => setStep((s) => Math.min(TOTAL_STEPS, s + 1));
  const back = () => setStep((s) => Math.max(1, s - 1));
  const goTo = (n: number) => setStep(Math.min(TOTAL_STEPS, Math.max(1, n)));
  const reset = () => {
    setData(initial);
    setStep(1);
  };

  return (
    <AssessmentContext.Provider
      value={{ step, totalSteps: TOTAL_STEPS, data, update, next, back, goTo, reset }}
    >
      {children}
    </AssessmentContext.Provider>
  );
}

export function useAssessment() {
  const ctx = useContext(AssessmentContext);
  if (!ctx) throw new Error("useAssessment must be used within AssessmentProvider");
  return ctx;
}
