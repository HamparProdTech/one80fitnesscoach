"use client";

import { useState } from "react";
import { QuestionLayout } from "./QuestionLayout";
import { ChoiceCard } from "./ChoiceCard";
import { PhotoUploader } from "./PhotoUploader";
import { ProcessingScreen } from "./ProcessingScreen";
import { TransformationReveal } from "./TransformationReveal";
import { HeightStep, WeightStep, GoalWeightStep } from "./BiometricSteps";
import { SchedulerPlaceholder, ConfirmationScreen } from "./SchedulerPlaceholder";
import { useAssessment, type AgeRange, type PrimaryGoal } from "./state";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Sparkles, ShieldCheck, Timer } from "lucide-react";

const AGE_OPTIONS: AgeRange[] = ["18-24", "25-34", "35-44", "45-54", "55-64", "65+"];
const GOAL_OPTIONS: PrimaryGoal[] = ["Lose fat", "Build muscle", "Lose fat + gain muscle", "Improve overall health"];

export function AssessmentModal({ onClose }: { onClose: () => void }) {
  const { step, data, update, next, goTo } = useAssessment();
  const [emailError, setEmailError] = useState<string | null>(null);

  // As soon as we have name + email + primary goal, capture the lead — well
  // before photos/AI generation/booking. Fire-and-forget: never blocks the
  // flow, and /api/leads/finalize falls back to a fresh insert later if this
  // never lands (e.g. offline). update({ leadId }) lets finalize UPDATE this
  // same row instead of creating a duplicate.
  const handlePrimaryGoalContinue = () => {
    fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        age: data.age,
        primaryGoal: data.primaryGoal,
      }),
    })
      .then(async (res) => {
        if (!res.ok) throw new Error(await res.text());
        return res.json();
      })
      .then((res: { id: string }) => update({ leadId: res.id }))
      .catch((e: unknown) => console.error("early lead save failed", e));
    next();
  };

  switch (step) {
    case 1:
      return (
        <QuestionLayout
          title="What's your name?"
          onContinue={next}
          continueDisabled={!data.firstName.trim() || !data.lastName.trim()}
          onClose={onClose}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="first">First name</Label>
              <Input id="first" value={data.firstName} onChange={(e) => update({ firstName: e.target.value })} className="mt-1.5 h-12" autoFocus />
            </div>
            <div>
              <Label htmlFor="last">Last name</Label>
              <Input id="last" value={data.lastName} onChange={(e) => update({ lastName: e.target.value })} className="mt-1.5 h-12" />
            </div>
          </div>
        </QuestionLayout>
      );

    case 2: {
      const validate = () => {
        const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email);
        if (!ok) return setEmailError("Please enter a valid email address.");
        if (!data.emailConsent) return setEmailError("Please confirm consent to continue.");
        setEmailError(null);
        next();
      };
      return (
        <QuestionLayout
          title="What's your best email?"
          helper="We'll send your transformation preview and next steps here."
          onContinue={validate}
          continueDisabled={!data.email || !data.emailConsent}
          onClose={onClose}
        >
          <Input
            type="email"
            value={data.email}
            onChange={(e) => update({ email: e.target.value })}
            placeholder="you@example.com"
            className="h-12 text-base"
            autoFocus
          />
          {emailError && <p className="mt-2 text-xs text-destructive">{emailError}</p>}
          <label className="mt-5 flex items-start gap-3 cursor-pointer">
            <Checkbox checked={data.emailConsent} onCheckedChange={(v) => update({ emailConsent: v })} className="mt-0.5" />
            <span className="text-sm text-muted-foreground">
              I agree to receive my transformation preview and coaching emails. Unsubscribe anytime.
            </span>
          </label>
        </QuestionLayout>
      );
    }

    case 3:
      return (
        <QuestionLayout title="What best describes your age?" onContinue={next} continueDisabled={!data.age} onClose={onClose}>
          <div className="grid gap-3">
            {AGE_OPTIONS.map((a) => (
              <ChoiceCard key={a} label={a} selected={data.age === a} onClick={() => update({ age: a })} />
            ))}
          </div>
        </QuestionLayout>
      );

    case 4:
      return (
        <QuestionLayout
          title="What is your primary goal?"
          onContinue={handlePrimaryGoalContinue}
          continueDisabled={!data.primaryGoal}
          onClose={onClose}
        >
          <div className="grid gap-3">
            {GOAL_OPTIONS.map((g) => (
              <ChoiceCard key={g} label={g} selected={data.primaryGoal === g} onClick={() => update({ primaryGoal: g })} />
            ))}
          </div>
        </QuestionLayout>
      );

    case 5:
      return <HeightStep onContinue={next} onClose={onClose} />;
    case 6:
      return <WeightStep onContinue={next} onClose={onClose} />;
    case 7:
      return <GoalWeightStep onContinue={next} onClose={onClose} />;

    case 8:
      return (
        <QuestionLayout
          title="What are your biggest fitness or health goals currently?"
          helper="Be specific. This helps us customize your plan."
          onContinue={next}
          continueDisabled={data.goals.trim().length < 5}
          onClose={onClose}
        >
          <Textarea
            value={data.goals}
            onChange={(e) => update({ goals: e.target.value })}
            placeholder="e.g. I want to drop 20 lbs before summer and feel confident again."
            className="min-h-40 text-base"
            autoFocus
          />
        </QuestionLayout>
      );

    case 9:
      return (
        <QuestionLayout
          title="What's been getting in the way of reaching those goals?"
          helper="The more honest you are, the more personalized your plan will be."
          onContinue={next}
          continueDisabled={data.challenges.trim().length < 5}
          onClose={onClose}
        >
          <Textarea
            value={data.challenges}
            onChange={(e) => update({ challenges: e.target.value })}
            placeholder="e.g. Long work hours, inconsistent meals, low energy, hard to stay motivated alone."
            className="min-h-40 text-base"
            autoFocus
          />
        </QuestionLayout>
      );

    case 10:
      return (
        <QuestionLayout
          eyebrow="Next Step"
          title="Unlock Your Personalized Transformation"
          helper="Our AI will analyze your current physique and generate a realistic preview based on the goals you shared."
          onContinue={next}
          continueLabel="Create My Transformation"
          onClose={onClose}
        >
          <div className="grid gap-3 sm:grid-cols-3">
            <TrustPoint icon={<Sparkles className="h-4 w-4" />} title="Personalized" desc="Tailored to your goals" />
            <TrustPoint icon={<ShieldCheck className="h-4 w-4" />} title="Private" desc="Photos never shared" />
            <TrustPoint icon={<Timer className="h-4 w-4" />} title="Under 30 sec" desc="Fast and painless" />
          </div>
        </QuestionLayout>
      );

    case 11:
      return (
        <QuestionLayout
          title="Upload Your Photos"
          helper="Upload a front-facing and side-profile photo. Use good lighting, stand naturally, and wear fitted clothing."
          onContinue={next}
          continueDisabled={!data.frontPhoto || !data.sidePhoto || !data.consent}
          continueLabel="Analyze My Body Fat"
          onClose={onClose}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <PhotoUploader label="Front-facing photo" value={data.frontPhoto} onChange={(v) => update({ frontPhoto: v })} />
            <PhotoUploader label="Side-profile photo" value={data.sidePhoto} onChange={(v) => update({ sidePhoto: v })} />
          </div>
          <label className="mt-6 flex items-start gap-3 cursor-pointer rounded-xl border border-border bg-surface p-4">
            <Checkbox checked={data.consent} onCheckedChange={(v) => update({ consent: v })} className="mt-0.5" />
            <span className="text-sm text-foreground">
              I confirm these are photos of me, I am 18 or older, and I consent to their use for generating my
              private transformation preview.
            </span>
          </label>
          <p className="mt-3 text-xs text-muted-foreground">
            Your photos are used only to create your personalized preview. They are not shared, sold, or used to
            train models.
          </p>
        </QuestionLayout>
      );

    case 12:
      return (
        <QuestionLayout title="" hideBack hideContinue onClose={onClose}>
          <ProcessingScreen onDone={next} />
        </QuestionLayout>
      );

    case 13:
      return (
        <QuestionLayout title="" hideContinue onClose={onClose}>
          <TransformationReveal onContinue={next} />
        </QuestionLayout>
      );

    case 14:
      return (
        <QuestionLayout title="" hideContinue onClose={onClose}>
          <SchedulerPlaceholder onBooked={next} />
        </QuestionLayout>
      );

    default:
      return (
        <QuestionLayout title="" hideContinue hideBack onClose={onClose}>
          <ConfirmationScreen
            onDone={() => {
              goTo(1);
              onClose();
            }}
          />
        </QuestionLayout>
      );
  }
}

function TrustPoint({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground">{icon}</div>
      <div className="mt-3 text-sm font-semibold text-foreground">{title}</div>
      <div className="text-xs text-muted-foreground">{desc}</div>
    </div>
  );
}
