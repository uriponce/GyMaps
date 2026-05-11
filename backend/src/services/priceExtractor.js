// Very small heuristic: fetch the gym's website, scan a few KB of visible text
// for $/ARS/mensual/plan/precio patterns, and return the first short snippet
// that looks like a price line. Never throws — returns null on any failure.

const FETCH_TIMEOUT_MS = 3500;
const MAX_BYTES = 150_000;

// Matches "$ 18.000", "ARS 20000", "18.000 pesos", etc. Kept intentionally loose.
const PRICE_REGEX = /(?:\$|ars|pesos)\s*\.?\s*([\d][\d\.\,]{2,})|([\d][\d\.\,]{3,})\s*(?:ars|pesos)/i;
const KEYWORDS = /(precio|precios|mensual|plan|planes|cuota|membres[ií]a|arancel|tarifa)/i;

export async function extractPriceFromWebsite(url) {
  if (!url) return null;
  let safeUrl;
  try {
    safeUrl = new URL(url);
    if (!/^https?:$/.test(safeUrl.protocol)) return null;
  } catch {
    return null;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  let html;
  try {
    const res = await fetch(safeUrl.toString(), {
      signal: controller.signal,
      redirect: 'follow',
      headers: {
        'User-Agent': 'GymMapBot/1.0 (+price-hint)',
        Accept: 'text/html,*/*;q=0.5',
      },
    });
    if (!res.ok) return null;
    const ct = res.headers.get('content-type') || '';
    if (!ct.includes('html') && !ct.includes('text')) return null;
    html = await readCapped(res.body, MAX_BYTES);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }

  if (!html) return null;
  return findPriceInText(stripHtml(html));
}

function stripHtml(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function findPriceInText(text) {
  if (!text) return null;
  // Prefer sentences that mix a price token with a pricing keyword.
  const sentences = text.split(/(?<=[\.\!\?])\s+/);
  for (const s of sentences) {
    if (s.length > 220) continue;
    if (PRICE_REGEX.test(s) && KEYWORDS.test(s)) {
      return trimSnippet(s);
    }
  }
  // Fallback: any price-looking token alone.
  const m = text.match(PRICE_REGEX);
  if (m) {
    const start = Math.max(0, m.index - 40);
    const end = Math.min(text.length, m.index + m[0].length + 40);
    return trimSnippet(text.slice(start, end));
  }
  return null;
}

function trimSnippet(s) {
  const clean = s.trim().replace(/\s+/g, ' ');
  return clean.length > 140 ? clean.slice(0, 137) + '…' : clean;
}

async function readCapped(stream, maxBytes) {
  if (!stream) return '';
  const reader = stream.getReader();
  const chunks = [];
  let total = 0;
  const decoder = new TextDecoder();
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    total += value.byteLength;
    chunks.push(decoder.decode(value, { stream: true }));
    if (total >= maxBytes) {
      try { await reader.cancel(); } catch { /* noop */ }
      break;
    }
  }
  chunks.push(decoder.decode());
  return chunks.join('');
}
