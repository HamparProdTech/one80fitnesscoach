import Link from "next/link";
import { notFound } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase/server";
import { ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function kgToLb(kg: number | null): string {
  if (kg == null) return "—";
  return `${Math.round(kg * 2.20462)} lb`;
}

export default async function AdminLeadDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = supabaseAdmin();
  const { data: lead, error } = await supabase.from("leads").select("*").eq("id", id).maybeSingle();

  if (error || !lead) notFound();

  const photos = [
    { label: "Before (front)", url: lead.front_photo_url },
    { label: "Before (side)", url: lead.side_photo_url },
    { label: "AI Goal", url: lead.goal_image_url },
    { label: "AI Future", url: lead.future_image_url },
  ].filter((p) => p.url);

  return (
    <div>
      <Link href="/admin" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Back to leads
      </Link>

      <div className="mt-4 flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            {lead.first_name} {lead.last_name}
          </h1>
          <p className="text-sm text-muted-foreground">{lead.email}</p>
        </div>
        <div className="text-right text-sm text-muted-foreground">
          <div>{formatDate(lead.created_at)}</div>
          {lead.booked_call && (
            <span className="inline-flex mt-1 rounded-full bg-primary-soft px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-primary">
              Booked call
            </span>
          )}
        </div>
      </div>

      {photos.length > 0 && (
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {photos.map((p) => (
            <div key={p.label} className="rounded-xl overflow-hidden border border-border bg-surface aspect-[4/5]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.url!} alt={p.label} className="h-full w-full object-cover" />
              <div className="px-2 py-1.5 text-[11px] font-medium text-muted-foreground bg-card">{p.label}</div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Section title="Profile">
          <Field label="Age range" value={lead.age_range} />
          <Field label="Primary goal" value={lead.primary_goal} />
          <Field label="Height" value={lead.height_cm ? `${Math.round(lead.height_cm)} cm` : null} />
          <Field label="Weight" value={kgToLb(lead.weight_kg)} />
          <Field label="Goal weight" value={kgToLb(lead.goal_weight_kg)} />
        </Section>

        <Section title="Body composition">
          <Field
            label="Current body fat"
            value={lead.body_fat_low != null && lead.body_fat_high != null ? `${lead.body_fat_low}–${lead.body_fat_high}%` : null}
          />
          <Field label="Goal body fat" value={lead.goal_body_fat_pct != null ? `~${lead.goal_body_fat_pct}%` : null} />
          <Field label="Future body fat" value={lead.future_body_fat_pct != null ? `~${lead.future_body_fat_pct}%` : null} />
          <Field label="Lean mass" value={kgToLb(lead.lean_mass_kg)} />
          <Field label="Confidence" value={lead.body_fat_confidence} capitalize />
        </Section>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Section title="Goals">
          <p className="text-sm text-foreground whitespace-pre-wrap">{lead.goals || "—"}</p>
        </Section>
        <Section title="Challenges">
          <p className="text-sm text-foreground whitespace-pre-wrap">{lead.challenges || "—"}</p>
        </Section>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">{title}</div>
      <div className="mt-3 grid gap-2">{children}</div>
    </div>
  );
}

function Field({ label, value, capitalize }: { label: string; value?: string | null; capitalize?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-4 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className={`font-medium text-foreground ${capitalize ? "capitalize" : ""}`}>{value || "—"}</span>
    </div>
  );
}
