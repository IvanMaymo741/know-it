import { NextResponse } from "next/server";
import { createGame, makeQuestion, listGames } from "@/lib/memStore";
import { headers } from "next/headers";

async function fetchAuto({ category, difficulty, amount }) {
  const hdrs = await headers();
  const host = hdrs.get("host");
  const protocol = host?.includes("localhost") ? "http" : "https";
  const base = `${protocol}://${host}`;

  const qs = new URLSearchParams({
    category: String(category ?? "10"),
    difficulty: String(difficulty ?? "medium"),
    limit: String(amount ?? "5"),
    lang: "es",
  });

  const res = await fetch(`${base}/api/questions?${qs.toString()}`, { cache: "no-store" });
  if (!res.ok) throw new Error("Error auto-generando preguntas");
  const json = await res.json();

  return json.data.map(q => makeQuestion({
    text: q.pregunta,
    options: q.opciones,
    correctIndex: q.correctIndex,
    category,
    difficulty,
    points: 100,
    lang: "es",
    source: "auto"
  }));
}

export async function POST(request) {
  try {
    const body = await request.json();
    const {
      title = "Juego",
      description = "",
      auto = { category: "10", difficulty: "medium", amount: 5 },
      manual = [],
      defaultPoints = 100,
    } = body || {};

    const autoQs = auto?.amount ? await fetchAuto(auto) : [];

    const manualQs = (manual || []).map(m => makeQuestion({
      text: m.text,
      options: m.options,
      correctIndex: m.correctIndex,
      category: m.category ?? auto.category,
      difficulty: m.difficulty ?? auto.difficulty,
      points: m.points ?? defaultPoints,
      lang: "es",
      source: "manual",
    }));

    const allQs = [...autoQs, ...manualQs];
    const items = allQs.map((q, idx) => ({
      id: `${q.id}-item`,
      order: idx + 1,
      points: q.points ?? defaultPoints,
      question: q,
    }));

    const game = createGame({ title, description, items });
    return NextResponse.json({ ok: true, game }, { status: 201 });
  } catch (e) {
    return NextResponse.json({ ok: false, error: String(e?.message || e) }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({ ok: true, games: listGames() }, { status: 200 });
}
