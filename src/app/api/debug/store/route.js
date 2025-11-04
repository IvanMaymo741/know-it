import { NextResponse } from "next/server";
import { listGames } from "@/lib/memStore";

export async function GET() {
  const store = globalThis.__knowitStore;
  return NextResponse.json({
    seq: store.seq,
    gamesLen: store.games.length,
    sessionsLen: store.sessions.length,
    gameIds: store.games.map(g => g.id),
  });
}
