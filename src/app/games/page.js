import Link from "next/link";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";

async function createGameQuick(data) {
  "use server";

  const title      = data.get("title") || "Mi juego";
  const category   = data.get("category") || "10";
  const difficulty = data.get("difficulty") || "medium";
  const amount     = data.get("amount") || "5";

  const base = process.env.NEXT_PUBLIC_BASE_URL;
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
    <main style={{ padding: 16 }}>
      <h1>Juegos</h1>

      <form action={createGameQuick} style={{ display: "grid", gap: 8, maxWidth: 480 }}>
        <input name="title" placeholder="Título" defaultValue="Know-It Demo" />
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
        <input name="amount" type="number" min="1" max="20" defaultValue="5" />
        <button type="submit">Crear juego (auto)</button>
      </form>

      <h2 style={{ marginTop: 24 }}>Listado</h2>
      <ul>
        {games.map(g => (
          <li key={g.id}>
            <strong>{g.title}</strong> — {g.items.length} preguntas — {g.totalPoints} pts ·{" "}
            <Link href={`/games/${g.id}/play`}>Jugar</Link> ·{" "}
            <Link href={`/api/games/${g.id}`}>Ver JSON</Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
