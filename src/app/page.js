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

  const category = spObj.category ?? "10";
  const limit = spObj.limit ?? "10";
  const difficulty = spObj.difficulty ?? "medium";

  const categories = [
    { id: "9", name: "Conocimiento General" },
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
    <main>
      <div style={{ textAlign: "center", marginTop: 8 }}>
        <h1 style={{ margin: 0 }}>Preguntas</h1>
        <p style={{ color: "var(--muted)", marginTop: 8 }}>Usa los filtros para consultar preguntas por categoría, cantidad y dificultad. Puedes explorar los datos devueltos abajo.</p>
      </div>

      <div style={{ display: "flex", justifyContent: "center", marginTop: 18 }}>
        <form action="/" method="GET" className="card kahoot-form kahoot-font" style={{ display: "grid", gap: 12, maxWidth: 640 }}>
          <label>
            Categoría:
            <select name="category" defaultValue={category} className="kahoot-select">
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </label>

          <label>
            Cantidad:
            <input name="limit" defaultValue={limit} type="number" />
          </label>

          <label>
            Dificultad:
            <select name="difficulty" defaultValue={difficulty} className="kahoot-select">
              {difficulties.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </label>

          <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
            <button type="submit">Consultar</button>
          </div>
        </form>
      </div>

      <div style={{ display: "flex", justifyContent: "center" }}>
        <div style={{ maxWidth: 900, width: "100%" }}>
          <div className="json-fun-header"><span style={{ fontSize: 20 }}>🧸</span><strong>Datos</strong><span style={{ color: "var(--muted)" }}> — ¡diviértete explorando!</span></div>
          <div className="json-box">{JSON.stringify(data, null, 2)}</div>
        </div>
      </div>
    </main>
  );
}
