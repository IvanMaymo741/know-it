const BASE = "https://api.mymemory.translated.net/get";

const memo = new Map();
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

export async function translateText(text, from = "en", to = "es") {
  if (!text) return text;
  const key = `${from}|${to}|${text}`;
  if (memo.has(key)) return memo.get(key);

  await sleep(120);

  const url = `${BASE}?q=${encodeURIComponent(text)}&langpair=${encodeURIComponent(`${from}|${to}`)}`;
  console.log(url)
  try {
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) {
      memo.set(key, text);
      return text;
    }
    const json = await res.json().catch(() => null);
    const translated = json?.responseData?.translatedText || text;
    memo.set(key, translated);
    return translated;
  } catch {
    memo.set(key, text);
    return text;
  }
}

export async function translateArray(arr, from = "en", to = "es") {
  if (!Array.isArray(arr)) return arr;

  const uniques = [...new Set(arr)];

  const pairs = [];
  for (const s of uniques) {
    const t = await translateText(s, from, to);
    pairs.push([s, t]);
  }
  const dict = Object.fromEntries(pairs);

  return arr.map(s => dict[s] ?? s);
}
