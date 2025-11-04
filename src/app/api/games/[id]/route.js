import { NextResponse } from "next/server";
import { getGame } from "@/lib/memStore";

export async function GET(_req, context) {
  const ctx = await context;
  const p = await ctx?.params;
  const id = Array.isArray(p?.id) ? p.id[0] : p?.id;

  if (!id) {
    return NextResponse.json({ ok: false, error: "Missing id" }, { status: 400 });
  }

  const game = getGame(String(id));
  if (!game) {
    return NextResponse.json({ ok: false, error: "Game not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true, game }, { status: 200 });
}
