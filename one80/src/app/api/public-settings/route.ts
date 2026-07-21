import { NextResponse } from "next/server";
import { getSettings } from "@/lib/settings";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Public, read-only subset of admin settings that the assessment flow needs
 * client-side (just the booking link right now). No auth required — nothing
 * sensitive is exposed here.
 */
export async function GET() {
  const settings = await getSettings();
  const bookingLink = settings.bookingLink || process.env.NEXT_PUBLIC_BOOKING_LINK || null;
  return NextResponse.json({ bookingLink });
}
