import { headers } from "next/headers";

async function fetchQuestions(category = "10", limit = "10", difficulty = "medium") {
  const qs = new URLSearchParams({ category, limit, difficulty });
  const hdrs = await headers();
  const host = hdrs.get("host");
  const protocol = host?.includes("localhost") ? "http" : "https";
  const base = `${protocol}://${host}`;
  const res = await fetch(`${base}/api/questions?${qs.toString()}`, { cache: "no-store" });
  if (!res.ok) return { error: true, status: res.status, text: await res.text() };
  return res.json();
}

export default async function Home({ searchParams }) {
  const spRaw = await searchParams;
  const spObj =
    spRaw && typeof spRaw.entries === "function"
      ? Object.fromEntries(spRaw)
      : (spRaw ?? {});

  const category   = spObj.category   ?? "10";
  const limit      = spObj.limit      ?? "10";
  const difficulty = spObj.difficulty ?? "medium";

  const categories = [
    {id: "9", name: "Conocimiento General"},
    { id: "10", name: "Libros" },
    { id: "11", name: "Peliculas" },
    { id: "12", name: "Musica" },
    { id: "13", name: "Arte" },
    { id: "14", name: "Television" },
    { id: "23", name: "Historia" },
    { id: "25", name: "Arte" },
  ];

  const difficulties = [
    { id: "easy", name: "Fácil" },
    { id: "medium", name: "Media" },
    { id: "hard", name: "Difícil" },
  ];

  const data = await fetchQuestions(category, limit, difficulty);

  return (
    <main style={{ padding: 16 }}>
      <h1 style={{ marginTop: 0 }}>Debug preguntas</h1>

      <form action="/" method="GET" style={{ display: "grid", gap: 8, maxWidth: 480, marginBottom: 16 }}>
        <label>
          Categoría:{" "}
          <select name="category" defaultValue={category}>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </label>

        <label>
          Cantidad:{" "}
          <input name="limit" defaultValue={limit} />
        </label>

        <label>
          Dificultad:{" "}
          <select name="difficulty" defaultValue={difficulty}>
            {difficulties.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
        </label>

        <button type="submit">Consultar</button>
      </form>

      <pre style={{ whiteSpace: "pre-wrap", wordBreak: "break-word", border: "1px solid #eee", padding: 12, borderRadius: 8 }}>
        {JSON.stringify(data, null, 2)}
      </pre>
    </main>
  );
}
