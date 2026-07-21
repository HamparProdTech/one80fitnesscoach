"use client";

import { useState } from "react";
import { AssessmentProvider } from "@/components/assessment/state";
import { AssessmentModal } from "@/components/assessment/AssessmentModal";
import { Button } from "@/components/ui/button";
import { ArrowRight, ShieldCheck, Sparkles, Users } from "lucide-react";

export default function Landing() {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto max-w-6xl px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-primary grid place-items-center text-primary-foreground font-black text-sm">
            T
          </div>
          <span className="font-semibold tracking-tight text-foreground">Your Coaching Brand</span>
        </div>
        <nav className="hidden sm:flex items-center gap-8 text-sm text-muted-foreground">
          <a href="#how" className="hover:text-foreground">How it works</a>
          <a href="/admin" className="hover:text-foreground">Admin</a>
        </nav>
        <Button onClick={() => setOpen(true)} size="sm" className="h-10">
          Analyze My Body Fat
        </Button>
      </header>

      <main className="mx-auto max-w-6xl px-6 pt-10 pb-24 grid lg:grid-cols-2 gap-12 items-center">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft text-primary px-3 py-1 text-xs font-semibold tracking-wider uppercase">
            <Sparkles className="h-3.5 w-3.5" /> AI Transformation Preview
          </div>
          <h1 className="mt-5 text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight leading-[1.05] text-foreground">
            See the you that <span className="text-primary">90 days</span> from now could look like.
          </h1>
          <p className="mt-5 text-base sm:text-lg text-muted-foreground max-w-lg">
            Take our 2-minute assessment, upload two photos, and get a private, AI-generated preview of your
            goal physique — plus a free strategy call with a coach.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button onClick={() => setOpen(true)} size="lg" className="px-6">
              Analyze My Body Fat <ArrowRight className="ml-1 h-4 w-4" />
            </Button>
            <div className="flex items-center gap-2 text-xs text-muted-foreground px-3">
              <ShieldCheck className="h-4 w-4 text-primary" />
              Private · Under 30 seconds
            </div>
          </div>
          <div className="mt-10 flex items-center gap-6 text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              <span>Real client transformations</span>
            </div>
          </div>
        </div>

        <div className="relative">
          <div className="absolute -inset-6 bg-primary/10 rounded-[2rem] blur-2xl" />
          <div className="relative rounded-3xl w-full aspect-[4/5] shadow-modal bg-gradient-to-br from-primary/80 to-primary flex items-center justify-center text-primary-foreground/70 text-sm">
            Hero photo goes here
          </div>
        </div>
      </main>

      <section id="how" className="border-t border-border bg-surface">
        <div className="mx-auto max-w-6xl px-6 py-16 grid md:grid-cols-3 gap-8">
          {[
            { n: "01", t: "Answer a few questions", d: "About your age, goals, and current challenges." },
            { n: "02", t: "Upload two photos", d: "Front and side profile. Private and secure." },
            { n: "03", t: "See your preview", d: "AI-generated projection plus a free strategy call." },
          ].map((s) => (
            <div key={s.n}>
              <div className="text-primary font-mono text-sm">{s.n}</div>
              <div className="mt-2 text-lg font-semibold text-foreground">{s.t}</div>
              <p className="mt-1 text-sm text-muted-foreground">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-border">
        <div className="mx-auto max-w-6xl px-6 py-8 text-xs text-muted-foreground flex flex-wrap items-center justify-between gap-3">
          <span>&copy; {new Date().getFullYear()} Your Coaching Brand. All rights reserved.</span>
          <span>Results are AI-generated projections, not guarantees.</span>
        </div>
      </footer>

      {open && (
        <AssessmentProvider>
          <AssessmentModal onClose={() => setOpen(false)} />
        </AssessmentProvider>
      )}
    </div>
  );
}
