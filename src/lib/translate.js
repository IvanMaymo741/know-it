const BASE = "https://api.mymemory.translated.net/get";

/**
 * Traduce un texto con MyMemory (gratis, sin API key).
 * Ojo: tiene rate limits. Para 10-40 strings anda bien.
 */
export async function translateText(text, from = "en", to = "es") {
  if (!text) return text;
  const url = `${BASE}?q=${encodeURIComponent(text)}&langpair=${encodeURIComponent(`${from}|${to}`)}`;

  // Evitá cachear en dev para ver cambios al instante
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) return text; // fallback al original

  const json = await res.json().catch(() => null);
  const translated = json?.responseData?.translatedText;
  return translated || text;
}

/**
 * Traduce un array de strings en paralelo.
 * Si alguna falla, devolvemos el original para ese índice.
 */
export async function translateArray(arr, from = "en", to = "es") {
  if (!Array.isArray(arr)) return arr;
  const results = await Promise.allSettled(arr.map((s) => translateText(s, from, to)));
  return results.map((r, i) => (r.status === "fulfilled" && r.value ? r.value : arr[i]));
}
