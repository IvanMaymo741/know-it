import { NextResponse } from "next/server";
import { createSession, getGame } from "@/lib/memStore";

export async function POST(_req, context) {
  const ctx = await context;
  const p = await ctx?.params;
  const id = Array.isArray(p?.id) ? p.id[0] : p?.id;

  if (!id) {
    return NextResponse.json({ ok: false, error: "Missing game id" }, { status: 400 });
  }

  const game = getGame(String(id));
  if (!game) {
    return NextResponse.json({ ok: false, error: "Game not found" }, { status: 404 });
  }

  const session = createSession(String(id), "Jugador");
  return NextResponse.json({ ok: true, session }, { status: 201 });
}

export async function GET(_req, context) {
  const ctx = await context;
  const p = await ctx?.params;
  return NextResponse.json({ ok: true, route: `/api/games/${p.id}/sessions` });
}
