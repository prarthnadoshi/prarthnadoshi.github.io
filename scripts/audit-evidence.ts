/** Evidence audit: every evidence id in the content exists in the ledger, and every metric carries one. */
import { contentRoot } from "./lib/walk.ts";
import { readBuildJson } from "./lib/build-dir.ts";

type Ledger = { id: string; claim: string; confidence: string }[];
const ledger = readBuildJson<Ledger>("evidence.json", "audit:evidence");
if (!ledger) process.exit(0);
const known = new Set(ledger.map((e) => e.id));
const fails: string[] = [];
const used = new Set<string>();

function visit(v: unknown, path: string) {
  if (Array.isArray(v)) return v.forEach((x, i) => visit(x, `${path}[${i}]`));
  if (!v || typeof v !== "object") return;
  const o = v as Record<string, unknown>;
  if ("evidence" in o) {
    const ids = Array.isArray(o.evidence) ? (o.evidence as string[]) : typeof o.evidence === "string" ? [o.evidence] : [];
    if ("label" in o && "value" in o && "context" in o && ids.length === 0) fails.push(`${path}: metric without evidence`);
    if ("text" in o && ids.length === 0) fails.push(`${path}: claim without evidence`);
    for (const id of ids) {
      used.add(id);
      if (!known.has(id)) fails.push(`${path}: unknown evidence id ${id}`);
    }
  } else if ("label" in o && "value" in o && "context" in o) {
    fails.push(`${path}: metric without evidence`);
  }
  for (const [k, x] of Object.entries(o)) if (k !== "evidence") visit(x, path ? `${path}.${k}` : k);
}
visit(contentRoot(), "");

const low = ledger.filter((e) => used.has(e.id) && e.confidence === "low");
low.forEach((e) => console.log(`warn  ${e.id} is low confidence and used on the site: ${e.claim}`));
fails.forEach((f) => console.log(`FAIL  ${f}`));
console.log(`\naudit:evidence: ${used.size} ids used of ${known.size} in the ledger, ${fails.length} failures.`);
process.exit(fails.length ? 1 : 0);
