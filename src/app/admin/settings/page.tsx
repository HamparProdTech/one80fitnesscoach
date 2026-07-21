"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Check, Loader2 } from "lucide-react";

interface AppSettings {
  goalLeanIntensity: number;
  futureLeanIntensity: number;
  goalMuscleIntensity: number;
  futureMuscleIntensity: number;
  goalBfAggressiveness: number;
  futureBfAggressiveness: number;
  bookingLink: string | null;
  coachNotificationEmail: string | null;
}

const DEFAULTS: AppSettings = {
  goalLeanIntensity: 5,
  futureLeanIntensity: 8,
  goalMuscleIntensity: 5,
  futureMuscleIntensity: 7,
  goalBfAggressiveness: 5,
  futureBfAggressiveness: 5,
  bookingLink: "",
  coachNotificationEmail: "",
};

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<AppSettings>(DEFAULTS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((s) => setSettings({ ...DEFAULTS, ...s }))
      .catch(() => setError("Could not load settings."))
      .finally(() => setLoading(false));
  }, []);

  const save = async () => {
    setSaving(true);
    setSaved(false);
    setError(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Save failed");
      setSettings({ ...DEFAULTS, ...json });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="text-sm text-muted-foreground">Loading settings…</div>;
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">Settings</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Tune how aggressive the AI transformation preview looks, and where leads get routed.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <SettingsCard title="Goal preview (30–60 day)">
          <Dial
            label="Leanness / definition intensity"
            help="How dramatic the AI edit looks — higher shows more visible muscle definition and a tighter waist."
            value={settings.goalLeanIntensity}
            onChange={(v) => setSettings((s) => ({ ...s, goalLeanIntensity: v }))}
          />
          <Dial
            label="Muscle size intensity"
            help="How much bigger / more toned the muscles look in the edited photo."
            value={settings.goalMuscleIntensity}
            onChange={(v) => setSettings((s) => ({ ...s, goalMuscleIntensity: v }))}
          />
          <Dial
            label="Body-fat % aggressiveness"
            help="How ambitious the projected goal body-fat % is relative to the starting estimate."
            value={settings.goalBfAggressiveness}
            onChange={(v) => setSettings((s) => ({ ...s, goalBfAggressiveness: v }))}
          />
        </SettingsCard>

        <SettingsCard title="Future preview (6-month+)">
          <Dial
            label="Leanness / definition intensity"
            help="How dramatic the AI edit looks — higher shows more visible muscle definition and a tighter waist."
            value={settings.futureLeanIntensity}
            onChange={(v) => setSettings((s) => ({ ...s, futureLeanIntensity: v }))}
          />
          <Dial
            label="Muscle size intensity"
            help="How much bigger / more toned the muscles look in the edited photo."
            value={settings.futureMuscleIntensity}
            onChange={(v) => setSettings((s) => ({ ...s, futureMuscleIntensity: v }))}
          />
          <Dial
            label="Body-fat % aggressiveness"
            help="How ambitious the projected future body-fat % is relative to the starting estimate."
            value={settings.futureBfAggressiveness}
            onChange={(v) => setSettings((s) => ({ ...s, futureBfAggressiveness: v }))}
          />
        </SettingsCard>
      </div>

      <div className="mt-4 rounded-xl border border-border bg-card p-4">
        <div className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
          Booking & notifications
        </div>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="bookingLink">Booking link</Label>
            <Input
              id="bookingLink"
              value={settings.bookingLink ?? ""}
              onChange={(e) => setSettings((s) => ({ ...s, bookingLink: e.target.value }))}
              placeholder="https://calendly.com/your-coach/strategy-call"
              className="mt-1.5 h-11"
            />
          </div>
          <div>
            <Label htmlFor="coachEmail">Coach notification email</Label>
            <Input
              id="coachEmail"
              type="email"
              value={settings.coachNotificationEmail ?? ""}
              onChange={(e) => setSettings((s) => ({ ...s, coachNotificationEmail: e.target.value }))}
              placeholder="coach@yourbrand.com"
              className="mt-1.5 h-11"
            />
          </div>
        </div>
      </div>

      {error && <p className="mt-4 text-sm text-destructive">{error}</p>}

      <div className="mt-6 flex items-center gap-3">
        <Button onClick={save} disabled={saving} size="lg" className="min-w-40">
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Saving…
            </>
          ) : (
            "Save Settings"
          )}
        </Button>
        {saved && (
          <span className="inline-flex items-center gap-1.5 text-sm text-primary font-medium">
            <Check className="h-4 w-4" /> Saved
          </span>
        )}
      </div>
    </div>
  );
}

function SettingsCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">{title}</div>
      <div className="mt-3 grid gap-5">{children}</div>
    </div>
  );
}

function Dial({
  label,
  help,
  value,
  onChange,
}: {
  label: string;
  help: string;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <Label>{label}</Label>
        <span className="text-sm font-semibold text-primary tabular-nums">{value}/10</span>
      </div>
      <input
        type="range"
        min={1}
        max={10}
        step={1}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-2 w-full accent-primary"
      />
      <p className="mt-1 text-[11px] text-muted-foreground">{help}</p>
    </div>
  );
}
