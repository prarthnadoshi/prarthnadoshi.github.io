/**
 * A scripted run of a grounded assistant that can also act. The passages, scores and requests are made up for this
 * page; the arithmetic (score fusion, the citation check, the request fingerprint) runs for real in the browser.
 */

export interface Passage {
  id: string;
  source: string;
  text: string;
  /** Keyword score (BM25 scale). */
  keyword: number;
  /** Similarity of meaning (cosine). */
  meaning: number;
}

export interface Fused extends Passage {
  keywordN: number;
  meaningN: number;
  score: number;
}

/** Scales each list to 0 to 1, then averages the two: exact words and meaning count the same. */
export function fuse(passages: Passage[], keywordWeight = 0.5): Fused[] {
  const scale = (get: (p: Passage) => number) => {
    const v = passages.map(get);
    const lo = Math.min(...v);
    const hi = Math.max(...v);
    return (p: Passage) => (hi > lo ? (get(p) - lo) / (hi - lo) : 1);
  };
  const k = scale((p) => p.keyword);
  const m = scale((p) => p.meaning);
  return passages
    .map((p) => {
      const keywordN = k(p);
      const meaningN = m(p);
      return { ...p, keywordN, meaningN, score: keywordWeight * keywordN + (1 - keywordWeight) * meaningN };
    })
    .sort((a, b) => b.score - a.score);
}

const plain = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/** A citation counts only when the quoted words are in the passage it names. */
export function citationHolds(quote: string, passageId: string, passages: Passage[]) {
  const p = passages.find((x) => x.id === passageId);
  return Boolean(p && plain(p.text).includes(plain(quote)));
}

/** FNV-1a, 32 bits: enough to show that any change to a request changes its fingerprint. Production uses a signed token. */
export function fingerprint(request: Record<string, string | number>) {
  const s = Object.keys(request).sort().map((k) => `${k}=${request[k]}`).join("&");
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, "0");
}
