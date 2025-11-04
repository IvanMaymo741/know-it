import { NextResponse } from "next/server";
import { getSession, finishSession } from "@/lib/memStore";

export async function GET(_req, context) {
  const ctx = await context;
  const p = await ctx?.params;
  const id = String(Array.isArray(p?.id) ? p.id[0] : p?.id);

  const s = getSession(id);
  if (!s) return NextResponse.json({ ok: false, error: "Session not found" }, { status: 404 });
  return NextResponse.json({ ok: true, session: s }, { status: 200 });
}

export async function PATCH(_req, context) {
  const ctx = await context;
  const p = await ctx?.params;
  const id = String(Array.isArray(p?.id) ? p.id[0] : p?.id);

  const s = finishSession(id);
  return NextResponse.json({ ok: true, session: s }, { status: 200 });
}
