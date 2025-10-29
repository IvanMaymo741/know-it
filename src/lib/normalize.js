// Para Open Trivia DB: { response_code, results: [ { question, correct_answer, incorrect_answers, ... } ] }

export function normalizeQuestions(payload) {
  const items = payload?.results || payload?.data || payload || [];

  return items.map((q, i) => {
    const opciones = Array.isArray(q?.incorrect_answers)
      ? [...q.incorrect_answers, q.correct_answer]
      : [q.correct_answer].filter(Boolean);

    return {
      // id: String(i),
      pregunta: q?.question || "",
      opciones,
      correcta: q?.correct_answer ?? null, // útil si después querés marcar la correcta
      categoria: q?.category ?? null,
      dificultad: q?.difficulty ?? null,
    };
  });
}
