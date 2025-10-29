import { NextResponse } from "next/server";
import { normalizeQuestions } from "@/lib/normalize";
import { translateText, translateArray } from "@/lib/translate";

// Shuffle simple para no dejar siempre la última como correcta
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category") || "10";
    const limit    = searchParams.get("limit") || "10";
    const difficulty = searchParams.get("difficulty") || "medium"; //easy medium hard
    const lang     = (searchParams.get("lang") || "es").toLowerCase(); // permitir ?lang=es/en

    const base = process.env.QUESTIONS_API_BASE;
    if (!base) {
      return NextResponse.json(
        { error: "Falta QUESTIONS_API_BASE en .env.local" },
        { status: 500 }
      );
    }

    // OpenTDB ej: https://opentdb.com/api.php?category=10&amount=10&type=multiple&difficulty=medium
    const url = `${base}?category=${encodeURIComponent(category)}&amount=${encodeURIComponent(limit)}&type=multiple&difficulty=${encodeURIComponent(difficulty)}`;
    const res = await fetch(url, { cache: "no-store" });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      return NextResponse.json(
        { error: "Error al pedir preguntas a API externa", status: res.status, body: text.slice(0, 500) },
        { status: 502 }
      );
    }

    const json = await res.json();
    const normalized = normalizeQuestions(json);

    // Si pedís en ES, traducimos pregunta y opciones
    const translated = lang === "es"
      ? await Promise.all(
          normalized.map(async (q) => {
            const preguntaEs = await translateText(q.pregunta, "en", "es");
            const opcionesEs = await translateArray(q.opciones, "en", "es");
            // Shuffle post-traducción
            const opcionesShuffled = shuffle(opcionesEs);

            // Si más tarde querés saber cuál es la correcta en ES, la recalculamos
            const correctaEs = await translateText(q.correcta, "en", "es");
            const correctIndex = opcionesShuffled.findIndex((o) => o === correctaEs);

            return {
              ...q,
              pregunta: preguntaEs,
              opciones: opcionesShuffled,
              correctIndex: correctIndex >= 0 ? correctIndex : null,
              correcta: correctaEs,
            };
          })
        )
      : normalized;

    return NextResponse.json({
      category,
      lang,
      count: translated.length,
      data: translated
    }, { status: 200 });

  } catch (err) {
    return NextResponse.json(
      { error: "Fallo interno", message: String(err?.message || err) },
      { status: 500 }
    );
  }
}
