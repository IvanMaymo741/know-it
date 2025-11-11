"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";

export default function PlayPage() {
  const { id: gameId } = useParams();
  const router = useRouter();

  const [session, setSession] = useState(null);
  const [current, setCurrent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");

  const start = useCallback(async () => {
    try {
      setLoading(true);
      setMsg("");

      const r = await fetch(`/api/games/${gameId}/sessions`, {
        method: "POST",
        headers: { "content-type": "application/json" },
      });
      const j = await r.json();
      if (!j.ok) throw new Error(j.error || "No se pudo crear la sesión");
      setSession(j.session);

      const gRes = await fetch(`/api/games/${gameId}`, { cache: "no-store" });
      const gj = await gRes.json();
      if (!gj.ok) throw new Error(gj.error || "No se pudo cargar el juego");

      const first = gj.game.items[0] || null;
      setCurrent(
        first
          ? { order: first.order, points: first.points, question: first.question }
          : null
      );
    } catch (e) {
      setMsg(String(e.message || e));
    } finally {
      setLoading(false);
    }
  }, [gameId]);

  useEffect(() => {
    if (!gameId) return;
    start();
  }, [gameId, start]);

  async function answer(idx) {
    if (!session || !current) return;
    const r = await fetch(`/api/sessions/${session.id}/answer`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ answerIndex: idx }),
    });
    const j = await r.json();
    if (!j.ok) {
      setMsg(j.error || "Error");
      return;
    }

    setMsg(j.isCorrect ? `✅ Correcto (+${j.pointsAwarded})` : "❌ Incorrecto");

    if (j.finished) {
      await fetch(`/api/sessions/${session.id}`, { method: "PATCH" });
      setCurrent(null);
      setSession((s) => ({
        ...s,
        scoreTotal: j.scoreTotal,
        finishedAt: new Date().toISOString(),
      }));
    } else {
      setCurrent(j.next);
      setSession((s) => ({ ...s, scoreTotal: j.scoreTotal }));
    }
  }

  if (loading) return <main style={{ padding: 16 }}>Cargando…</main>;
  if (!session) return <main style={{ padding: 16 }}>{msg || "No hay sesión"}</main>;

  return (
    <main className="container" style={{ paddingTop: 8 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <h1 style={{ margin: 0 }}>Jugando: {gameId}</h1>
        <div style={{ color: 'var(--muted)' }}>Sesión: {session.id} · Puntaje: <strong>{session.scoreTotal}</strong></div>
      </div>

      {msg && <p style={{ color: 'var(--accent-2)' }}>{msg}</p>}

      {!current ? (
        <div className="card">
          <h2>¡Fin del juego!</h2>
          <p>Puntaje final: <strong>{session.scoreTotal}</strong></p>
          <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
            <button onClick={() => start()}>🔁 Re-jugar</button>
            <button onClick={() => router.push('/games')} className="ghost">🏠 Volver a juegos</button>
          </div>
        </div>
      ) : (
        <div className="question-area">
          <h3 style={{ marginTop: 0 }}>Pregunta {current.order} — <span style={{ color: 'var(--muted)' }}>({current.points} pts)</span></h3>
          <p style={{ fontSize: 18 }}>{current.question.text}</p>

          <ul className="options-list">
            {current.question.options.map((opt, i) => (
              <li key={i}>
                <button onClick={() => answer(i)}>{opt}</button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </main>
  );
}
