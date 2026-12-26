/**
 * What ActionBridge does to an application, done to one page of this site: find the patterns in its addresses, and match a
 * sentence to one of the actions it offers. Plain code, no model and no network.
 */
import { singular } from "./discovery";

export interface Pattern {
  address: string;
  /** How many different addresses it stands for. */
  seen: number;
}

/**
 * "/work/actionbridge" and "/work/om365" are one address with a value that changes. Three different values in the same
 * place prove it; with fewer, each address stays as it is. `names` says what the site itself calls such a value.
 */
export function patterns(paths: string[], names: Record<string, string> = {}): Pattern[] {
  const groups = new Map<string, string[]>();
  for (const path of new Set(paths)) {
    const [, parent, last] = path.match(/^(.*)\/([^/]*)$/) ?? [];
    if (last === undefined) continue;
    const ending = last.match(/\.\w+$/)?.[0] ?? "";
    const key = `${parent}/*${ending}`;
    groups.set(key, [...(groups.get(key) ?? []), path]);
  }
  return [...groups]
    .flatMap(([key, list]) => {
      const [parent, ending] = key.split("/*");
      const folder = parent.split("/").pop() ?? "";
      const value = names[folder] ?? (ending ? "file" : singular(folder));
      return list.length >= 3 && (folder || ending) ? [{ address: `${parent}/{${value}}${ending}`, seen: list.length }] : list.map((address) => ({ address, seen: 1 }));
    })
    .sort((a, b) => b.seen - a.seen || a.address.localeCompare(b.address));
}

export interface Option {
  value: string;
  label: string;
  /** Everything about it that somebody might say. */
  words: string;
}

/** One action of this site, described for a person and for an agent. */
export interface SiteTool {
  name: string;
  title: string;
  /** Tells an agent when to use it. */
  description: string;
  /** Words that ask for it. */
  verbs: string;
  /** The one value it takes, chosen from a list. Without a list it takes the words themselves. */
  input?: { name: string; description: string; ask: string; options?: Option[] };
  effect: "none" | "modifies";
}

const filler = new Set("a an the to me my i in on of for and with it its is are was do does did you your please can could would at by from this that which what how who where about want need some any let us page site".split(" "));

/** Lower case, no accents, no filler, singular: "Show me the résumés" is "show resume". */
export const telling = (text: string) =>
  (text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().match(/[a-z0-9]+/g) ?? []).filter((w) => !filler.has(w)).map((w) => (w.length > 3 ? singular(w) : w));

export interface Asked {
  tool: SiteTool;
  /** The value the sentence names, if it names one of the list. */
  option?: Option;
}

/**
 * The action a sentence asks for. A word counts for more the fewer options share it, so "bearing" decides and
 * "project" does not. Nothing clear enough means a search for the words themselves.
 */
export function asked(sentence: string, tools: SiteTool[]): Asked | null {
  const said = [...new Set(telling(sentence))];
  if (!said.length) return null;
  const search = tools.find((t) => t.input && !t.input.options);
  if (search && telling(search.verbs).includes(said[0])) return { tool: search };
  let best: (Asked & { score: number }) | null = null;
  for (const tool of tools) {
    const verbs = new Set(telling(tool.verbs));
    const verb = said.filter((w) => verbs.has(w)).length;
    const options = (tool.input?.options ?? []).map((option) => ({ option, words: new Set(telling(`${option.label} ${option.words}`)) }));
    const scored = options.map(({ option, words }) => ({
      option,
      score: said.reduce((sum, w) => (words.has(w) ? sum + 1 / options.filter((o) => o.words.has(w)).length : sum), 0),
    }));
    const top = scored.reduce<{ option?: Option; score: number }>((a, b) => (b.score > a.score ? b : a), { score: 0 });
    // One option has to stand out; a word that half the list shares picks nothing.
    const option = top.score >= 0.34 ? top.option : undefined;
    const score = Math.min(verb, 2) * 0.6 + (option ? Math.min(top.score, 1.5) : 0);
    // An action that takes no value, or one that can still be asked for, needs its own words to be said.
    if (score < (option ? 0.6 : tool.input ? 1.2 : 0.6)) continue;
    if (!best || score > best.score) best = { tool, option, score };
  }
  if (best) return { tool: best.tool, option: best.option };
  return search ? { tool: search } : null;
}

/** The request as an agent would send it: always the same text for the same request, so its fingerprint is too. */
export const requestText = (tool: string, input: Record<string, string>) => JSON.stringify({ tool, input: Object.fromEntries(Object.entries(input).sort(([a], [b]) => a.localeCompare(b))) });
