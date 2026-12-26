import * as content from "../../shared/content/index.ts";

export interface StringHit {
  path: string;
  key: string;
  text: string;
}

/** Keys whose values are identifiers, addresses or code rather than words a reader sees. */
const NOT_PROSE = new Set([
  "href", "doi", "bibtex", "id", "slug", "base", "evidence", "startIso", "endIso", "area", "model", "testModel", "diagram",
  "work", "visual", "projects", "kind", "scene", "icon", "group", "from", "to", "style", "figure", "grid",
]);

/** Every piece of content the site ships, by export name. New exports are audited without being listed here. */
export const contentRoot = () =>
  Object.fromEntries(Object.entries(content).filter(([name, value]) => typeof value !== "function" && name !== "diagramLayouts"));

export function* walkStrings(value: unknown, path = "", key = ""): Generator<StringHit> {
  if (typeof value === "string") {
    yield { path, key, text: value };
  } else if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i++) yield* walkStrings(value[i], `${path}[${i}]`, key);
  } else if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) yield* walkStrings(v, path ? `${path}.${k}` : k, k);
  }
}

/** Lists of three or more strings, such as paragraphs and bullet points, with their paths. */
export function* stringLists(value: unknown, path = ""): Generator<{ path: string; texts: string[] }> {
  if (Array.isArray(value) && value.length > 2 && value.every((v) => typeof v === "string")) yield { path, texts: value };
  else if (value && typeof value === "object") for (const [k, v] of Object.entries(value)) if (!NOT_PROSE.has(k)) yield* stringLists(v, path ? `${path}.${k}` : k);
}

/** A project's "role" is the slug of a role page; the "role" among its facts is a sentence. A "scene" sets the drawing of a post, "views" the parts in each step of a diagram. */
export const isProse = (h: StringHit) => !NOT_PROSE.has(h.key) && !/\.(scene|views)\./.test(h.path) && !(h.key === "role" && !h.path.includes(".facts."));
