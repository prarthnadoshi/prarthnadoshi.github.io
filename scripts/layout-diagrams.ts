/**
 * Lays out the drawings of the project pages (shared/content/diagrams) on their grids, routes the lines and writes
 * shared/content/diagrams/<id>.layout.json and layouts.ts. The browser only draws these files; nothing is laid out there.
 *
 * Words are measured in Chromium with the site's own font file (scripts/measure_diagram_labels.py) and kept in
 * scripts/diagram-label-metrics.json, together with the font file's hash. Every drawing is checked before it is written:
 * no text that does not fit, no line through a card or a name, no two lines on each other, no verb on anything, 640 px wide
 * at most (scripts/lib/diagram-layout.ts, verify). A failed check fails the run and names the drawing and the part.
 *
 * Usage: npx tsx scripts/layout-diagrams.ts                 every drawing
 *        npx tsx scripts/layout-diagrams.ts voice-agent     only these, without reading the others
 *        npx tsx scripts/layout-diagrams.ts --check         fail if a committed layout is out of date or has a mistake
 */
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { DiagramLayout, DiagramSpec } from "../shared/content/diagram-types.ts";
import { viewsOf } from "../shared/content/diagram-views.ts";
import { DIAGRAM_FONT, DIAGRAM_METRICS as M } from "../shared/diagram-metrics.ts";
import { layOut, type Measure, verify, words } from "./lib/diagram-layout.ts";

const CACHE = "scripts/diagram-label-metrics.json";
const DIR = "shared/content/diagrams";
const args = process.argv.slice(2);
const checkOnly = args.includes("--check");
const only = args.filter((a) => !a.startsWith("--"));

const sha = (s: string | Buffer) => createHash("sha256").update(s).digest("hex").slice(0, 16);

// ---------- measuring ----------

type Item = { text: string; size: number; weight: number };
const key = (i: Item) => `${i.weight}|${i.size}|${i.text}`;

/** Every word of a drawing in the size and weight it is drawn in, the spaces between them, and the names of frames as a whole. */
function itemsOf(spec: DiagramSpec): Item[] {
  const all = (text: string, size: number, weight: number) => [" ", ...words(text)].map((t) => ({ text: t, size, weight }));
  return [
    ...spec.groups.flatMap((g) => [
      { text: g.short ?? g.label, size: M.group, weight: M.groupWeight },
      ...g.parts.flatMap((n) => [...all(n.label, M.label, M.labelWeight), ...all(n.sub ?? "", M.sub, M.subWeight)]),
    ]),
    ...spec.edges.flatMap((e) => all(e.label ?? "", M.edge, M.edgeWeight)),
  ].filter((i) => i.text);
}

interface Cache {
  font: string;
  hash: string;
  widths: Record<string, number>;
  /** What each committed layout was made from. */
  layouts: Record<string, string>;
}

function readCache(hash: string): Cache {
  const cached = existsSync(CACHE) ? (JSON.parse(readFileSync(CACHE, "utf8")) as Partial<Cache>) : {};
  const same = cached.hash === hash;
  return { font: DIAGRAM_FONT.family, hash, widths: (same && cached.widths) || {}, layouts: (same && cached.layouts) || {} };
}

function measureMissing(cache: Cache, items: Item[]) {
  const missing = [...new Map(items.map((i) => [key(i), i])).values()].filter((i) => cache.widths[key(i)] === undefined);
  if (!missing.length) return;
  const dir = mkdtempSync(join(tmpdir(), "diagram-labels-"));
  try {
    const [request, result] = [join(dir, "request.json"), join(dir, "result.json")];
    writeFileSync(request, JSON.stringify({ font: DIAGRAM_FONT, items: missing }));
    const run = spawnSync("python", ["scripts/measure_diagram_labels.py", request, result], { stdio: "inherit" });
    if (run.status !== 0) throw new Error("measuring the words failed (needs Python with Playwright; see TESTING.md)");
    const measured: number[] = JSON.parse(readFileSync(result, "utf8"));
    missing.forEach((i, n) => (cache.widths[key(i)] = Math.round(measured[n] * 100) / 100));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
  console.log(`measured ${missing.length} words`);
}

// ---------- run ----------

const whole: DiagramSpec[] = only.length
  ? await Promise.all(only.map(async (id) => (await import(`../${DIR}/${id}.ts`)).default as DiagramSpec))
  : (await import("../shared/content/diagrams/index.ts")).diagramSpecs;
// A long drawing also has one for each of its stages.
const specs = whole.flatMap((s) => [s, ...viewsOf(s)]);

const cache = readCache(sha(readFileSync(DIAGRAM_FONT.file)));
measureMissing(cache, specs.flatMap(itemsOf));
const measure: Measure = (text, size, weight) => {
  const w = cache.widths[key({ text, size, weight })];
  if (w === undefined) throw new Error(`no measurement for ${key({ text, size, weight })}`);
  return w;
};

/** Line ends aside, everything a layout depends on. */
const engine = ["scripts/lib/diagram-layout.ts", "shared/diagram-metrics.ts"].map((f) => readFileSync(f, "utf8").replace(/\r\n/g, "\n")).join();
const source = (spec: DiagramSpec) => {
  const drawn = { grid: spec.grid, groups: spec.groups.map((g) => [g.id, g.short ?? g.label, g.step, g.frame, g.text?.length, g.parts.map((n) => [n.id, n.label, n.sub, n.kind, n.detail.length])]), edges: spec.edges };
  return sha(engine + JSON.stringify(drawn));
};
const file = (id: string) => join(DIR, `${id}.layout.json`);

let failed = 0;
for (const spec of specs) {
  try {
    if (checkOnly) {
      const layout = existsSync(file(spec.id)) ? (JSON.parse(readFileSync(file(spec.id), "utf8")) as DiagramLayout) : null;
      const problems = !layout ? ["has no layout"] : cache.layouts[spec.id] !== source(spec) ? ["its layout is out of date"] : verify(spec, layout, measure);
      if (problems.length) throw new Error(`${spec.id}: ${problems.join("; ")}; run npm run diagrams`);
      console.log(`${spec.id}: fine`);
      continue;
    }
    const from = Date.now();
    const { layout, crossings, silent } = layOut(spec, measure);
    writeFileSync(file(spec.id), JSON.stringify(layout) + "\n");
    cache.layouts[spec.id] = source(spec);
    const parts = Object.keys(layout.nodes).length;
    console.log(`${spec.id}: ${layout.width} x ${layout.height}, ${parts} parts, ${layout.edges.length} lines, ${crossings} crossings, ${Date.now() - from} ms`);
    if (silent.length) console.log(`  no room beside the line for: ${silent.join(", ")}`);
  } catch (error) {
    failed++;
    console.error(`FAILED ${(error as Error).message}`);
  }
}

if (!checkOnly) {
  if (!only.length) {
    // Only what the drawings of today use stays in the cache.
    const now = new Set(specs.flatMap(itemsOf).map(key));
    cache.widths = Object.fromEntries(Object.entries(cache.widths).filter(([k]) => now.has(k)));
    cache.layouts = Object.fromEntries(Object.entries(cache.layouts).filter(([id]) => specs.some((s) => s.id === id)));
  }
  const sorted = <T,>(o: Record<string, T>) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : 1)));
  writeFileSync(CACHE, JSON.stringify({ ...cache, widths: sorted(cache.widths), layouts: sorted(cache.layouts) }, null, 1) + "\n");
  const ids = readdirSync(DIR).filter((f) => f.endsWith(".layout.json")).map((f) => f.slice(0, -".layout.json".length)).filter((id) => cache.layouts[id]);
  const name = (id: string) => id.replace(/-(\w)/g, (_, c: string) => c.toUpperCase());
  writeFileSync(
    join(DIR, "layouts.ts"),
    [
      "// Generated by scripts/layout-diagrams.ts. Do not edit.",
      'import type { DiagramLayout } from "../diagram-types";',
      ...ids.map((id) => `import ${name(id)} from "./${id}.layout.json";`),
      "",
      "export const diagramLayouts: Record<string, DiagramLayout> = {",
      ...ids.map((id) => `  "${id}": ${name(id)},`),
      "};",
      "",
    ].join("\n"),
  );
}
if (failed) process.exit(1);
