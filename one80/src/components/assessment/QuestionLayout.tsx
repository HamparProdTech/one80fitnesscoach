"use client";

import { type ReactNode } from "react";
import { ProgressBar } from "./ProgressBar";
import { Button } from "@/components/ui/button";
import { ArrowLeft, X } from "lucide-react";
import { useAssessment } from "./state";

interface Props {
  eyebrow?: string;
  title: string;
  helper?: string;
  children: ReactNode;
  onContinue?: () => void;
  continueLabel?: string;
  continueDisabled?: boolean;
  hideContinue?: boolean;
  hideBack?: boolean;
  onClose?: () => void;
}

export function QuestionLayout({
  eyebrow,
  title,
  helper,
  children,
  onContinue,
  continueLabel = "Continue",
  continueDisabled,
  hideContinue,
  hideBack,
  onClose,
}: Props) {
  const { step, totalSteps, back } = useAssessment();

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-foreground/40 backdrop-blur-sm p-4 sm:p-8">
      <div className="relative w-full max-w-2xl my-4 sm:my-10 bg-card rounded-2xl shadow-modal overflow-hidden">
        <ProgressBar current={step} total={totalSteps} />

        <div className="flex items-center justify-between px-6 sm:px-10 pt-5">
          <button
            onClick={back}
            disabled={step === 1 || hideBack}
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground disabled:opacity-0 disabled:pointer-events-none transition-colors"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
          <span className="text-xs font-medium tracking-wider uppercase text-muted-foreground">
            Step {step} of {totalSteps}
          </span>
          {onClose ? (
            <button
              onClick={onClose}
              aria-label="Close"
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          ) : (
            <span className="w-5" />
          )}
        </div>

        <div key={step} className="fade-in-up px-6 sm:px-10 py-8 sm:py-10">
          {eyebrow && (
            <div className="text-xs font-semibold tracking-widest uppercase text-primary mb-3">
              {eyebrow}
            </div>
          )}
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
            {title}
          </h1>
          {helper && (
            <p className="mt-2 text-sm sm:text-base text-muted-foreground">{helper}</p>
          )}

          <div className="mt-8">{children}</div>

          {!hideContinue && (
            <div className="mt-10 flex justify-end">
              <Button size="lg" onClick={onContinue} disabled={continueDisabled} className="min-w-40">
                {continueLabel}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
