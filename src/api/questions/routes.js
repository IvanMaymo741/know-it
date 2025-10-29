import { NextResponse } from "next/server";
import { normalizeQuestions } from "@/lib/normalize";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category") || ""; // ej: "science", "geography"
    const limit = searchParams.get("limit") || "10";     // opcional

    const base = process.env.QUESTIONS_API_BASE;
    if (!base) {
      return NextResponse.json(
        { error: "Falta QUESTIONS_API_BASE en .env.local" },
        { status: 500 }
      );
    }

    // 👇 Ajustá este path según tu API real:
    // Ejemplos:
    //  - `${base}/questions?category=${encodeURIComponent(category)}&limit=${limit}`
    //  - `${base}/api/v1/trivia/${category}?n=${limit}`
    const url = `${base}/questions?category=${encodeURIComponent(category)}&limit=${encodeURIComponent(limit)}`;

    const headers = {};
    if (process.env.QUESTIONS_API_KEY) {
      // Ajustá el esquema de auth según tu API (Bearer, query param, etc.)
      headers.Authorization = `Bearer ${process.env.QUESTIONS_API_KEY}`;
    }

    const res = await fetch(url, { headers, cache: "no-store" });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      return NextResponse.json(
        { error: "Error al pedir preguntas a API externa", status: res.status, body: text.slice(0, 500) },
        { status: 502 }
      );
    }

    const json = await res.json();
    const data = normalizeQuestions(json);

    return NextResponse.json({ category, count: data.length, data }, { status: 200 });
  } catch (err) {
    return NextResponse.json(
      { error: "Fallo interno", message: String(err?.message || err) },
      { status: 500 }
    );
  }
}
