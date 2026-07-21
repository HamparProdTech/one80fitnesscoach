"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { CalendarCheck, PartyPopper } from "lucide-react";
import { useAssessment } from "./state";

const FALLBACK_BOOKING_LINK =
  process.env.NEXT_PUBLIC_BOOKING_LINK || "https://calendly.com/your-coach/strategy-call";

export function SchedulerPlaceholder({ onBooked }: { onBooked: () => void }) {
  const { data } = useAssessment();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [bookingLink, setBookingLink] = useState(FALLBACK_BOOKING_LINK);

  useEffect(() => {
    fetch("/api/public-settings")
      .then((r) => r.json())
      .then((s) => {
        if (s.bookingLink) setBookingLink(s.bookingLink);
      })
      .catch(() => {
        /* keep the fallback link */
      });
  }, []);

  const handleBook = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/leads/finalize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error(await res.text());
      window.open(bookingLink, "_blank", "noopener,noreferrer");
      onBooked();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong saving your info.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fade-in-up text-center">
      <div className="mx-auto h-14 w-14 rounded-full bg-primary-soft grid place-items-center text-primary">
        <CalendarCheck className="h-6 w-6" />
      </div>
      <h1 className="mt-4 text-2xl sm:text-3xl font-semibold tracking-tight">Book Your Free Strategy Call</h1>
      <p className="mt-2 text-sm text-muted-foreground max-w-md mx-auto">
        A coach will walk through your transformation preview, answer questions, and map out a plan tailored to
        your goals.
      </p>
      <div className="mt-8">
        <Button size="lg" onClick={handleBook} disabled={submitting} className="min-w-56">
          {submitting ? "Saving your info…" : "Choose a Time"}
        </Button>
      </div>
      {error && <p className="mt-3 text-xs text-destructive">{error}</p>}
    </div>
  );
}

export function ConfirmationScreen({ onDone }: { onDone: () => void }) {
  return (
    <div className="fade-in-up text-center py-6">
      <div className="mx-auto h-14 w-14 rounded-full bg-primary-soft grid place-items-center text-primary">
        <PartyPopper className="h-6 w-6" />
      </div>
      <h1 className="mt-4 text-2xl sm:text-3xl font-semibold tracking-tight">You&apos;re All Set</h1>
      <p className="mt-2 text-sm text-muted-foreground max-w-md mx-auto">
        Check your email for your transformation preview and call details. We&apos;ll see you soon.
      </p>
      <div className="mt-8">
        <Button size="lg" variant="outline" onClick={onDone} className="min-w-56">
          Done
        </Button>
      </div>
    </div>
  );
}
