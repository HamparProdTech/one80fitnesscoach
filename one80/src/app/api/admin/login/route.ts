import { NextResponse } from "next/server";
import { z } from "zod";
import { ADMIN_SESSION_COOKIE } from "@/lib/adminAuth";

export const runtime = "nodejs";

const Input = z.object({ password: z.string().min(1) });

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { password } = Input.parse(body);
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminPassword) {
      return NextResponse.json(
        { error: "ADMIN_PASSWORD isn't configured on the server yet." },
        { status: 500 },
      );
    }
    if (password !== adminPassword) {
      return NextResponse.json({ error: "Incorrect password." }, { status: 401 });
    }

    const res = NextResponse.json({ ok: true });
    res.cookies.set(ADMIN_SESSION_COOKIE, adminPassword, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });
    return res;
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Login failed" }, { status: 400 });
  }
}
