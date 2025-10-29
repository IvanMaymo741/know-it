// Adaptá este normalizador a tu esquema real de la API.
// La idea es dejar un shape estable para el front futuro.
export function normalizeQuestions(payload) {
  // Ejemplos de formas comunes de APIs:
  // { results: [ { id, question, options, answer } ] }
  // o { data: [ ... ] }
  const items = payload?.results || payload?.data || payload || [];

  return items.map((q, i) => {
    // Ajustá las claves según tu API real:
    return {
      id: String(q.id ?? i),
      prompt: q.question || q.prompt || q.text || "",
      choices: q.options || q.choices || [],
      // Podés guardar el índice o el valor; acá probamos ambas posibilidades
      correctIndex:
        typeof q.correctIndex === "number"
          ? q.correctIndex
          : Array.isArray(q.options)
            ? q.options.findIndex(opt => opt === q.answer || opt?.value === q.answer)
            : null,
      category: q.category || null,
      difficulty: q.difficulty || null,
      // guarda campo crudo por si después lo necesitás
      raw: q,
    };
  });
}
