import Link from "next/link";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";

async function createGameQuick(data) {
  "use server";

  const title      = data.get("title") || "Mi juego";
  const category   = data.get("category") || "10";
  const difficulty = data.get("difficulty") || "medium";
  const amount     = data.get("amount") || "5";
  // Construir base absoluto usando headers para evitar `undefined`
  const hdrs = await headers();
  const host = hdrs.get("host");
  const protocol = host?.includes("localhost") ? "http" : "https";
  const base = `${protocol}://${host}`;

  const res = await fetch(`${base}/api/games`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      title,
      auto: { category, difficulty, amount: Number(amount) },
      manual: []
    }),
  });

  if (!res.ok) throw new Error("No se pudo crear el juego");

  // 👇 fuerza que /games se vuelva a renderizar con datos frescos
  revalidatePath("/games");
}


async function fetchGames() {
  // ✅ también absoluto acá
  const hdrs = await headers();
  const host = hdrs.get("host");
  const protocol = host?.includes("localhost") ? "http" : "https";
  const base = `${protocol}://${host}`;

  const res = await fetch(`${base}/api/games`, { cache: "no-store" });
  if (!res.ok) return [];
  const json = await res.json();
  return json.games || [];
}

export default async function GamesPage() {
  const games = await fetchGames();

  return (
    <main>
      <div className="container">
        <div style={{ textAlign: 'center', marginTop: 8 }}>
          <h1 style={{ margin: 0 }}>Juegos</h1>
          <p style={{ color: 'var(--muted)', marginTop: 8 }}>Crea juegos rápidos con preguntas automáticas o explora los existentes.</p>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <div className="card" style={{ maxWidth: 640, marginTop: 12 }}>
            <form action={createGameQuick} className="grid">
            <input name="title" placeholder="Título" defaultValue="Know-It Demo" />
            <div style={{ display: 'flex', gap: 8 }}>
              <select name="category" defaultValue="10">
                <option value="10">Ciencia</option>
                <option value="11">Historia</option>
                <option value="12">Deportes</option>
                <option value="13">Arte</option>
                <option value="14">Entretenimiento</option>
              </select>
              <select name="difficulty" defaultValue="medium">
                <option value="easy">Fácil</option>
                <option value="medium">Media</option>
                <option value="hard">Difícil</option>
              </select>
              <input name="amount" type="number" min="1" max="20" defaultValue="5" style={{ width: 96 }} />
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="submit">Crear juego (auto)</button>
              <Link href="/">Ir a preguntas</Link>
            </div>
          </form>
          </div>
        </div>

        <h2 style={{ marginTop: 24 }}>Listado</h2>
        <ul className="game-list">
          {games.map(g => (
            <li key={g.id} className="game-card">
              <div>
                <strong>{g.title}</strong>
                <div style={{ color: 'var(--muted)', fontSize: 13 }}>{g.items.length} preguntas · {g.totalPoints} pts</div>
              </div>

              <div style={{ display: 'flex', gap: 8 }}>
                <Link href={`/games/${g.id}/play`}><button>Jugar</button></Link>
                <Link href={`/api/games/${g.id}`}><button className="ghost">JSON</button></Link>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
