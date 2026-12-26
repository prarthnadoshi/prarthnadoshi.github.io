import { documentFiles, siteTools } from "@shared/content/apart";
import { labEntries } from "@shared/content/lab";
import { papers } from "@shared/content/papers";
import { person } from "@shared/content/person";
import { roles } from "@shared/content/roles";
import { work } from "@shared/content/work";
import { telling, type SiteTool } from "@shared/lab/site";
import { navigateTo } from "./nav";

export interface Found {
  title: string;
  address: string;
  text: string;
}

/** Where an action leads, or what it answers. */
export type Outcome = { go: string } | { theme: string } | { copy: string } | { found: Found[] };

const everything = (): (Found & { words: string })[] => [
  ...work.map((p) => ({ title: p.title, address: `/work/${p.slug}`, text: p.result, words: [p.org, ...p.topics, ...p.tools, ...p.brief].join(" ") })),
  ...papers.map((p) => ({ title: p.title, address: `/research#${p.id}`, text: p.mine, words: [p.venue, p.method].join(" ") })),
  ...labEntries.map((e) => ({ title: e.title, address: `/research#${e.id}`, text: e.text[0], words: [...e.text, e.method].join(" ") })),
  ...roles.map((r) => ({ title: `${r.title}, ${r.org}`, address: `/experience/${r.slug}`, text: r.brief[0], words: [...r.skills, ...r.brief].join(" ") })),
];

/** The pages that hold the most of the words asked for, a word in the title counting double. */
export function find(words: string, most = 4): Found[] {
  const said = [...new Set(telling(words))];
  return everything()
    .map(({ words: more, ...page }) => {
      const title = new Set(telling(page.title));
      const rest = new Set(telling(`${page.text} ${more}`));
      return { page, score: said.reduce((sum, w) => sum + (title.has(w) ? 2 : rest.has(w) ? 1 : 0), 0) };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, most)
    .map((r) => r.page);
}

/** What an action does with its value, before anything happens. The card shows it and the runner follows it. */
export function outcome(name: string, value = ""): Outcome | null {
  const known = siteTools.find((t) => t.name === name);
  if (!known || (known.input?.options && !known.input.options.some((o) => o.value === value))) return null;
  switch (name) {
    case "open_page":
      return { go: value };
    case "open_project":
      return { go: `/work/${value}` };
    case "show_projects":
      return { go: `/work#${value}` };
    case "open_model":
      return { go: `/research#${value}` };
    case "get_document":
      return { go: documentFiles[value] };
    case "switch_theme":
      return { theme: value };
    case "copy_email":
      return { copy: person.email };
    default:
      return { found: find(value) };
  }
}

/** SHA-256 of a request, as 64 hexadecimal digits. Browsers offer it on secure pages only, which this site is. */
export async function sha256(text: string) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

const schema = ({ input }: SiteTool) => ({
  type: "object",
  properties: input ? { [input.name]: { type: "string", description: input.description, ...(input.options && { enum: input.options.map((o) => o.value) }) } } : {},
  required: input ? [input.name] : [],
});

interface ToolHost {
  registerTool(tool: object, options: { signal: AbortSignal }): Promise<unknown> | void;
}
/** The two names the browsers in the trial use for the same thing: the draft's, and Chrome's from before it. */
const hosts = () => ({ draft: (window as { toolManager?: ToolHost }).toolManager, trial: (document as { modelContext?: ToolHost }).modelContext });

export const hasWebMcp = () => Object.values(hosts()).some(Boolean);

/** Offers the actions to an agent in the browser through WebMCP, where the browser has it. Returns how to take them back. */
export function offerTools(switchTheme: (to: string) => void) {
  const { draft, trial } = hosts();
  const host = draft ?? trial;
  const offer = new AbortController();
  for (const tool of host ? siteTools : []) {
    const execute = async (input: Record<string, unknown> = {}) => {
      const result = outcome(tool.name, tool.input && String(input[tool.input.name] ?? ""));
      if (!result) throw new Error(`${tool.input?.name} must be one of the listed values`);
      if ("go" in result) {
        if (result.go.endsWith(".pdf")) return { address: new URL(result.go, location.origin).href };
        navigateTo(result.go);
        return { opened: result.go };
      }
      if ("theme" in result) switchTheme(result.theme);
      return "copy" in result ? { email: result.copy } : result;
    };
    const { name, title, description, effect } = tool;
    const output = { type: "object" };
    const card = draft
      ? { name, execute, naturalLanguageProperties: { title, description, inputSchema: schema(tool), outputSchema: output, annotations: { effectHint: effect, outputTrustHint: "trusted", audienceHint: "user" } } }
      : { name, description, inputSchema: schema(tool), execute, annotations: { readOnlyHint: effect === "none" } };
    // A browser that turns one down (the interface is still a draft) leaves the page as it is.
    void (async () => host!.registerTool(card, { signal: offer.signal }))().catch(() => {});
  }
  return () => offer.abort();
}
