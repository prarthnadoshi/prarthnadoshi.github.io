import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
export const rules = JSON.parse(readFileSync(path.join(here, "..", "style-rules.json"), "utf8")) as {
  banned: string[];
  warn: string[];
  placeholders: string[];
  allowPhrases: string[];
  maxSentenceWords: number;
  sentenceWarnWords: number;
  maxParagraphSentences: number;
  paragraphWarnSentences: number;
  maxParagraphWords: number;
  genericLinkText: string[];
  hedges: string[];
  patterns: Record<"dayDate" | "version" | "internalCode", string[]>;
  layers: { l3Keys: string[]; citationKeys: string[] };
  allow: { rule: AppendixFRule | "spelling"; text: string; reason: string }[];
  britishSpellings: { words: string[]; isePattern: string; iseExceptions: string[] };
  reuseAllow?: { text: string; reason: string }[];
  reviewed?: { word: string; context: string; reason: string }[];
};

export type AppendixFRule = "dayDate" | "version" | "internalCode" | "sigfig" | "hedge" | "british";

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const wordRe = (words: string[]) => new RegExp(`(?<![\\w'-])(?:${words.map(esc).sort((a, b) => b.length - a.length).join("|")})(?![\\w'-])`, "gi");
const bannedRe = wordRe(rules.banned);
const warnRe = wordRe(rules.warn);
const placeholderRe = wordRe(rules.placeholders);

/** ©, ® and ™ count as Extended_Pictographic but are ordinary typography. */
export const emojiRe = /(?![\u00A9\u00AE\u2122])\p{Extended_Pictographic}/u;
export const dashRe = /\u2014|\u2013|&mdash;|&ndash;/;

const norm = (s: string) => s.replace(/[\u2018\u2019]/g, "'");

/** Sentences the owner of the site wrote and wants word for word. The rules are for the words written around them. */
const ownerSentences = readFileSync(path.join(here, "..", "owner-sentences.txt"), "utf8")
  .split(/\r?\n/)
  .filter((l) => l && !l.startsWith("#"))
  .map(norm)
  .sort((a, b) => b.length - a.length);

function stripAllowed(text: string) {
  let t = text;
  for (const p of [...ownerSentences, ...rules.allowPhrases]) t = t.split(p).join(" ");
  return t;
}

export function sentences(text: string) {
  return text
    .replace(/\b(e\.g|i\.e|vs|etc|Dr|Mr|Ms|No|U\.S|approx|Fig|pp)\./g, "$1")
    .split(/(?<=[.?:])\s+(?=[A-Z0-9“"(])/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export const wordCount = (text: string) => (text.trim() ? text.trim().split(/\s+/).length : 0);

/** Hard failures for a piece of prose. Text quoted from a document keeps its own sentence lengths. */
export function proseFails(raw: string, quoted = false): string[] {
  const text = stripAllowed(norm(raw));
  const out: string[] = [];
  if (dashRe.test(text)) out.push("em or en dash");
  if (/--/.test(text)) out.push("double hyphen");
  if (/\w - \w/.test(text)) out.push("spaced hyphen used as a dash");
  if (/!/.test(text)) out.push("exclamation mark");
  if (/\.\.\./.test(text)) out.push("three dots");
  if (/[\u2190-\u21FF]/.test(text)) out.push("arrow character");
  if (emojiRe.test(text)) out.push("emoji");
  for (const m of text.matchAll(bannedRe)) out.push(`banned word "${m[0]}"`);
  for (const m of text.matchAll(placeholderRe)) out.push(`placeholder "${m[0]}"`);
  if (/\u00ad/.test(raw)) out.push("soft hyphen (screen readers read the word split; R45)");
  if (/(^|[\s(])-\d/.test(text)) out.push("hyphen used as a minus sign; use \u2212");
  if (quoted) return out;
  const ss = sentences(text);
  for (const s of ss) if (wordCount(s) > rules.maxSentenceWords) out.push(`sentence of ${wordCount(s)} words, over ${rules.maxSentenceWords}: "${s.slice(0, 70)}..."`);
  if (ss.length > rules.maxParagraphSentences) out.push(`paragraph of ${ss.length} sentences, over ${rules.maxParagraphSentences}`);
  if (wordCount(text) > rules.maxParagraphWords) out.push(`paragraph of ${wordCount(text)} words, over ${rules.maxParagraphWords}`);
  return out;
}

/** Things to review by hand. */
export function proseWarns(raw: string): string[] {
  const text = stripAllowed(norm(raw));
  const out: string[] = [];
  for (const m of text.matchAll(warnRe)) {
    // A hit a person has already decided: the word in a context recorded in style-rules.json "reviewed".
    const decided = (rules.reviewed ?? []).some((r) => r.word.toLowerCase() === m[0].toLowerCase() && text.includes(norm(r.context)));
    if (!decided) out.push(`review word "${m[0]}"`);
  }
  const ss = sentences(text);
  for (const s of ss) {
    const n = wordCount(s);
    if (n >= rules.sentenceWarnWords && n <= rules.maxSentenceWords) out.push(`long sentence (${n} words): "${s.slice(0, 70)}..."`);
  }
  if (ss.length === rules.paragraphWarnSentences) out.push(`paragraph has ${ss.length} sentences`);
  for (let i = 2; i < ss.length; i++)
    if ([ss[i - 2], ss[i - 1], ss[i]].every((s) => /^I\b/.test(s.trim()))) out.push(`three sentences in a row start with "I": "${ss[i - 2].slice(0, 40)}..."`);
  return out;
}

/* ---- Appendix F of the revamp brief: day-level dates, version strings, internal codes, significant figures,
   hedges and disclaimers, generic link text and British spellings. ---- */

const hedgeRe = wordRe(rules.hedges);
const britishRe = wordRe(rules.britishSpellings.words);
const iseRe = new RegExp(rules.britishSpellings.isePattern, "g");
const iseExceptions = new Set(rules.britishSpellings.iseExceptions.map((w) => w.toLowerCase()));
const patternRes = Object.fromEntries(
  Object.entries(rules.patterns).map(([k, list]) => [k, list.map((p) => new RegExp(p, "g"))]),
) as Record<"dayDate" | "version" | "internalCode", RegExp[]>;
const genericLinks = new Set(rules.genericLinkText.map((t) => t.toLowerCase()));

/** Where a string sits: technical notes (L3) and citations are judged by looser rules. */
export interface Layer {
  l3: boolean;
  citation: boolean;
}

export function layerOf(path: string, key: string): Layer {
  const segs = path.split(/[.[\]]+/).filter(Boolean);
  return {
    l3: segs.some((s) => rules.layers.l3Keys.includes(s)),
    citation: rules.layers.citationKeys.includes(key),
  };
}

function withoutAllowed(text: string, rule: AppendixFRule) {
  let t = text;
  for (const a of rules.allow) if (a.rule === rule) t = t.split(a.text).join(" ");
  return t;
}

/** Significant digits of a number written in copy ("1,453" has 4, "1,100" has 2, "0.79" has 2, "59.17" has 4). */
export function significantDigits(intPart: string, fracPart = "") {
  const int = intPart.replace(/,/g, "");
  if (!fracPart) return int.replace(/^0+/, "").replace(/0+$/, "").length;
  return (int + fracPart).replace(/^0+/, "").length;
}

/** Numbers with four or more significant digits. Years 1900 to 2099 written as four digits are skipped. */
export function sigFigHits(text: string) {
  const out: string[] = [];
  for (const m of text.matchAll(/(?<![\w.,\/-])(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d+))?(?![\w])/g)) {
    const [whole, int, frac] = m;
    if (!frac && /^(19|20)\d{2}$/.test(int)) continue;
    if (significantDigits(int, frac) >= 4) out.push(whole);
  }
  return out;
}

/** British spellings, from the word list and the -ise/-isation pattern (with its exceptions). */
export function britishHits(text: string) {
  const out = new Set([...text.matchAll(britishRe)].map((m) => m[0]));
  for (const m of text.matchAll(iseRe)) if (!iseExceptions.has(m[0].toLowerCase())) out.add(m[0]);
  return [...out];
}

/** Failures under Appendix F for one string of copy. */
export function appendixFFails(raw: string, layer: Layer): string[] {
  const text = stripAllowed(norm(raw));
  const out: string[] = [];
  if (!layer.citation) {
    const dates = new Set<string>();
    for (const re of patternRes.dayDate) for (const m of withoutAllowed(text, "dayDate").matchAll(re)) dates.add(m[0]);
    for (const d of dates) if (![...dates].some((o) => o !== d && o.includes(d))) out.push(`day-level date "${d}"`);
    for (const h of sigFigHits(withoutAllowed(text, "sigfig"))) if (!layer.l3) out.push(`number with four or more significant figures "${h}"`);
  }
  for (const re of patternRes.version) for (const m of withoutAllowed(text, "version").matchAll(re)) out.push(`version string "${m[0]}"`);
  for (const re of patternRes.internalCode) for (const m of withoutAllowed(text, "internalCode").matchAll(re)) out.push(`internal code "${m[0]}"`);
  for (const m of withoutAllowed(text, "hedge").matchAll(hedgeRe)) out.push(`hedge or disclaimer "${m[0]}"`);
  for (const w of britishHits(withoutAllowed(text, "british"))) out.push(`British spelling "${w}"`);
  return out;
}

/** True when the whole accessible name of a link is generic ("Read more", "Details", "here"). */
export const isGenericLinkText = (name: string) => genericLinks.has(norm(name).trim().replace(/[.:]+$/, "").toLowerCase());
