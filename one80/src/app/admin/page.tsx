import Link from "next/link";
import { supabaseAdmin } from "@/lib/supabase/server";
import { ArrowRight } from "lucide-react";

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

export default async function AdminLeadsPage() {
  let leads: Array<{
    id: string;
    created_at: string;
    first_name: string;
    last_name: string;
    email: string;
    primary_goal: string | null;
    booked_call: boolean;
  }> = [];
  let loadError: string | null = null;

  try {
    const supabase = supabaseAdmin();
    const { data, error } = await supabase
      .from("leads")
      .select("id, created_at, first_name, last_name, email, primary_goal, booked_call")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) throw new Error(error.message);
    leads = data ?? [];
  } catch (e) {
    loadError = e instanceof Error ? e.message : "Could not load leads.";
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Leads</h1>
        <span className="text-sm text-muted-foreground">{leads.length} total</span>
      </div>

      {loadError && (
        <div className="mt-6 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          {loadError}
        </div>
      )}

      {!loadError && leads.length === 0 && (
        <div className="mt-6 rounded-xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
          No leads yet.
        </div>
      )}

      {!loadError && leads.length > 0 && (
        <div className="mt-6 overflow-hidden rounded-xl border border-border bg-card">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-surface text-left text-xs uppercase tracking-wider text-muted-foreground">
                <th className="px-4 py-3 font-semibold">Name</th>
                <th className="px-4 py-3 font-semibold">Email</th>
                <th className="px-4 py-3 font-semibold">Goal</th>
                <th className="px-4 py-3 font-semibold">Submitted</th>
                <th className="px-4 py-3 font-semibold">Call</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {leads.map((lead) => (
                <tr key={lead.id} className="border-b border-border last:border-0 hover:bg-surface/60">
                  <td className="px-4 py-3 font-medium text-foreground">
                    {lead.first_name} {lead.last_name}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{lead.email}</td>
                  <td className="px-4 py-3 text-muted-foreground">{lead.primary_goal || "—"}</td>
                  <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">{formatDate(lead.created_at)}</td>
                  <td className="px-4 py-3">
                    {lead.booked_call ? (
                      <span className="inline-flex rounded-full bg-primary-soft px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-primary">
                        Booked
                      </span>
                    ) : (
                      <span className="text-xs text-muted-foreground">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/admin/leads/${lead.id}`}
                      className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                    >
                      View <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
