import { NextResponse } from "next/server";
import { normalizeQuestions } from "@/lib/normalize";

export async function GET(request) {
  try {
    console.log("➡️ Endpoint /api/questions llamado");

    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category") || "10";
    const limit = searchParams.get("limit") || "10";

    const base = process.env.QUESTIONS_API_BASE;
    if (!base) {
      return NextResponse.json(
        { error: "Falta QUESTIONS_API_BASE en .env.local" },
        { status: 500 }
      );
    }

    // 🧩 Construís la URL completa de la API externa
    const url = `${base}?category=${encodeURIComponent(category)}&amount=${encodeURIComponent(limit)}&type=multiple&difficulty=medium`;
    console.log("🔗 URL externa:", url);

    // 🟢 Sin headers personalizados
    const res = await fetch(url, { cache: "no-store" });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      console.error("❌ Error al pedir preguntas a API externa:", res.status, text);
      return NextResponse.json(
        { error: "Error al pedir preguntas a API externa", status: res.status },
        { status: 502 }
      );
    }

    const json = await res.json();
    console.log("📦 JSON recibido:", json);

    const data = normalizeQuestions(json);
    console.log("✅ Data normalizada:", data);

    return NextResponse.json({ category, count: data.length, data }, { status: 200 });
  } catch (err) {
    console.error("💥 Error interno:", err);
    return NextResponse.json(
      { error: "Fallo interno", message: String(err?.message || err) },
      { status: 500 }
    );
  }
}
