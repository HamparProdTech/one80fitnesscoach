"use client";

import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

interface Props {
  label: string;
  selected: boolean;
  onClick: () => void;
}

export function ChoiceCard({ label, selected, onClick }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        "group w-full flex items-center justify-between text-left px-5 py-4 rounded-xl border transition-all",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        selected
          ? "border-primary bg-primary-soft ring-1 ring-primary/40"
          : "border-border bg-card hover:border-primary/40 hover:bg-primary-soft/40",
      )}
    >
      <span className={cn("text-base font-medium", selected ? "text-primary" : "text-foreground")}>
        {label}
      </span>
      <span
        className={cn(
          "flex h-6 w-6 items-center justify-center rounded-full border transition-all",
          selected
            ? "border-primary bg-primary text-primary-foreground"
            : "border-border bg-transparent text-transparent group-hover:border-primary/40",
        )}
      >
        <Check className="h-3.5 w-3.5" strokeWidth={3} />
      </span>
    </button>
  );
}
