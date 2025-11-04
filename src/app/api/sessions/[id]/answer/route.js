import { NextResponse } from "next/server";
import { answerQuestion, getGame, getSession } from "@/lib/memStore";

export async function GET(_req, context) {
  const ctx = await context;
  const p = await ctx?.params;
  const id = Array.isArray(p?.id) ? p.id[0] : p?.id;
  return NextResponse.json({ ok: true, where: `/api/sessions/${id}/answer` });
}

export async function POST(req, context) {
  try {
    const ctx = await context;
    const p = await ctx?.params;
    const sessionId = String(Array.isArray(p?.id) ? p.id[0] : p?.id);

    const body = await req.json().catch(() => ({}));
    if (body?.answerIndex === undefined) {
      return NextResponse.json({ ok: false, error: "Missing answerIndex" }, { status: 400 });
    }

    const res = answerQuestion(sessionId, body.answerIndex);

    const s = res.session;
    const game = getGame(s.gameId);
    const nextItem = !res.finished ? game.items[s.currentIndex] : null;

    return NextResponse.json({
      ok: true,
      finished: res.finished,
      isCorrect: !!res.isCorrect,
      pointsAwarded: res.pointsAwarded ?? 0,
      scoreTotal: s.scoreTotal,
      next: nextItem
        ? { order: nextItem.order, points: nextItem.points, question: nextItem.question }
        : null,
    });
  } catch (e) {
    return NextResponse.json({ ok: false, error: String(e?.message || e) }, { status: 500 });
  }
}
