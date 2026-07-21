import type { ReactNode } from "react";
import { headers } from "next/headers";
import { AdminNav } from "./AdminNav";

export const dynamic = "force-dynamic";

export default function AdminLayout({ children }: { children: ReactNode }) {
  // Reading headers() opts this layout out of static generation, which is
  // required since every page below it depends on the auth cookie checked
  // in middleware.ts.
  headers();
  return (
    <div className="min-h-screen bg-background">
      <AdminNav />
      <main className="mx-auto max-w-5xl px-6 py-8">{children}</main>
    </div>
  );
}
