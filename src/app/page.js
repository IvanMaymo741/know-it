import { headers } from "next/headers";

// Server-side fetch a tu API interna con URL absoluta construida desde el request
async function fetchQuestions(category = "10", limit = "10") {
  const qs = new URLSearchParams({ category, limit });

  const hdrs = await headers();
  const host = hdrs.get("host");
  const protocol = host?.includes("localhost") ? "http" : "https";
  const base = `${protocol}://${host}`;
  console.log(`${base}/api/questions?${qs.toString()}`)
  const res = await fetch(`${base}/api/questions?${qs.toString()}`, {
    cache: "no-store",
  });

  if (!res.ok) {
    return { error: true, status: res.status, text: await res.text() };
  }
  return res.json();
}

export default async function Home({ searchParams }) {
  // ⬇️ searchParams ahora es Promise<ReadonlyURLSearchParams>
  const sp = await searchParams;
  const category = sp?.get?.("category") ?? "10";
  const limit = sp?.get?.("limit") ?? "10";
  const difficulty = sp?.get?.("difficulty") ?? "medium";

  const data = await fetchQuestions(category, limit);

  return (
    <main style={{ padding: 16 }}>
      <h1 style={{ marginTop: 0 }}>Debug preguntas</h1>

      <form action="/" method="GET" style={{ display: "grid", gap: 8, maxWidth: 480, marginBottom: 16 }}>
        <label>
          Categoría:{" "}
          <input name="category" defaultValue={category} placeholder="ej: science" />
        </label>
        <label>
          Cantidad:{" "}
          <input name="limit" defaultValue={limit} />
        </label>
        <label>
          Dificultad:{" "}
          <input name="difficulty" defaultValue={difficulty} />
        </label>
        <button type="submit">Consultar</button>
      </form>

      <pre style={{ whiteSpace: "pre-wrap", wordBreak: "break-word", border: "1px solid #eee", padding: 12, borderRadius: 8 }}>
        {JSON.stringify(data, null, 2)}
      </pre>
    </main>
  );
}
