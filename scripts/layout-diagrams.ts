/**
 * Lays out every diagram spec (shared/content/diagrams) with ELK's layered algorithm and orthogonal edge routing,
 * left to right ("wide") and top to bottom ("narrow"), and writes shared/content/diagrams/<id>.layout.json.
 * The browser only draws these files; no layout engine ships to readers.
 *
 * Labels are measured in Chromium with the site's own font file (scripts/measure_diagram_labels.py) and cached in
 * scripts/diagram-label-metrics.json, keyed by the font file's hash. Every layout is checked before it is written:
 * no edge crossings, no overlapping nodes or labels, no edge through a node or a label, no node inside a boundary
 * it does not belong to (R57, section 7.4 of the brief). A failed check fails the run.
 *
 * Usage: npx tsx scripts/layout-diagrams.ts          lay out, check and write
 *        npx tsx scripts/layout-diagrams.ts --check  lay out and check; fail if a committed layout is out of date
 *        DIAGRAM_DEBUG_DIR=<folder>                  also write every computed layout there, kept or not
 */
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import ELK from "elkjs/lib/elk.bundled.js";
import type { ElkExtendedEdge, ElkNode } from "elkjs/lib/elk-api";
import { diagramSpecs } from "../shared/content/diagrams/index.ts";
import type { DiagramLayout, DiagramLayouts, DiagramSpec } from "../shared/content/diagram-types.ts";
import { DIAGRAM_BUCKET_STEP, DIAGRAM_FONT, DIAGRAM_MAX_WIDTH, DIAGRAM_METRICS as M, diagramBucket } from "../shared/diagram-metrics.ts";

const CACHE = "scripts/diagram-label-metrics.json";
const OUT_DIR = "shared/content/diagrams";
const CSS_OUT = "client/src/components/diagram/diagram-buckets.css";
const INDEX_OUT = "shared/content/diagrams/layouts.ts";
const checkOnly = process.argv.includes("--check");

// ---------- label measurement ----------

type Item = { text: string; size: number; weight: number };
const key = (i: Item) => `${i.weight}|${i.size}|${i.text}`;

function measure(items: Item[]): (i: Item) => number {
  const hash = createHash("sha256").update(readFileSync(DIAGRAM_FONT.file)).digest("hex").slice(0, 16);
  let widths: Record<string, number> = {};
  if (existsSync(CACHE)) {
    const cached = JSON.parse(readFileSync(CACHE, "utf8"));
    if (cached.hash === hash) widths = cached.widths;
  }
  const unique = [...new Map(items.map((i) => [key(i), i])).values()];
  const missing = unique.filter((i) => widths[key(i)] === undefined);
  if (missing.length) {
    const dir = mkdtempSync(join(tmpdir(), "diagram-labels-"));
    try {
      const req = join(dir, "request.json");
      const res = join(dir, "result.json");
      writeFileSync(req, JSON.stringify({ font: DIAGRAM_FONT, items: missing }));
      const run = spawnSync("python", ["scripts/measure_diagram_labels.py", req, res], { stdio: "inherit" });
      if (run.status !== 0) throw new Error("label measurement failed (needs Python with Playwright; see TESTING.md)");
      const measured: number[] = JSON.parse(readFileSync(res, "utf8"));
      missing.forEach((i, n) => (widths[key(i)] = Math.round(measured[n] * 100) / 100));
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
    console.log(`measured ${missing.length} labels`);
  }
  // Keep only what the current specs use, in a stable order.
  const kept = Object.fromEntries(unique.map((i) => [key(i), widths[key(i)]]).sort(([a], [b]) => (a < b ? -1 : 1)));
  if (!checkOnly) writeFileSync(CACHE, JSON.stringify({ font: DIAGRAM_FONT.family, hash, widths: kept }, null, 1) + "\n");
  return (i) => {
    const w = widths[key(i)];
    if (w === undefined) throw new Error(`no measurement for ${key(i)}`);
    return w;
  };
}

const labelItem = (text: string): Item => ({ text, size: M.label, weight: M.labelWeight });
const subItem = (text: string): Item => ({ text, size: M.sub, weight: M.subWeight });
const edgeItem = (text: string): Item => ({ text, size: M.edge, weight: M.edgeWeight });
const groupItem = (text: string): Item => ({ text, size: M.group, weight: M.groupWeight });

/** Every string an edge label may be drawn as: whole, or split in two at a space. */
function edgeCandidates(text: string): string[] {
  const words = text.split(" ");
  const out = [text];
  for (let i = 1; i < words.length; i++) out.push(words.slice(0, i).join(" "), words.slice(i).join(" "));
  return out;
}

function wrapEdgeLabel(text: string, width: (s: string) => number, maxLine: number): string[] {
  if (width(text) <= maxLine) return [text];
  const words = text.split(" ");
  let best = [text];
  let bestW = width(text);
  for (let i = 1; i < words.length; i++) {
    const lines = [words.slice(0, i).join(" "), words.slice(i).join(" ")];
    const w = Math.max(...lines.map(width));
    if (w < bestW) [best, bestW] = [lines, w];
  }
  return best;
}

// ---------- ELK graph ----------

type Sizes = {
  node: Record<string, { w: number; h: number }>;
  edge: { lines: string[]; w: number; h: number }[];
  group: Record<string, number>;
};

/** Edge labels wrap onto two lines when the flow runs left to right, where their width costs space; not when it runs down. */
function sizesFor(spec: DiagramSpec, w: (i: Item) => number, orientation: DiagramLayout["orientation"]): Sizes {
  const hasSub = spec.nodes.some((n) => n.sublabel);
  const h = 2 * M.padY + M.labelLine + (hasSub ? M.subGap + M.subLine : 0);
  const node: Sizes["node"] = {};
  for (const n of spec.nodes) {
    const text = Math.max(w(labelItem(n.label)), n.sublabel ? w(subItem(n.sublabel)) : 0);
    const lead = M.padX + (n.step ? M.badge + M.badgeGap : 0) + M.icon + M.iconGap;
    const need = Math.ceil(lead + text + M.padX);
    if (need > M.maxNodeW) throw new Error(`${spec.id}: node "${n.id}" needs ${need} px, over ${M.maxNodeW}; shorten its label or sublabel`);
    node[n.id] = { w: Math.max(need, M.minNodeW), h };
  }
  const edge = spec.edges.map((e) => {
    if (!e.label) return { lines: [], w: 0, h: 0 };
    const lines = wrapEdgeLabel(e.label, (s) => w(edgeItem(s)), orientation === "wide" ? M.edgeMaxLine : M.edgeMaxLineDown);
    return {
      lines,
      w: Math.ceil(Math.max(...lines.map((l) => w(edgeItem(l)))) + 2 * M.edgePadX),
      h: lines.length * M.edgeLine + 2 * M.edgePadY,
    };
  });
  const group = Object.fromEntries(spec.groups.map((g) => [g.id, Math.ceil(w(groupItem(g.label)))]));
  return { node, edge, group };
}

function elkGraph(spec: DiagramSpec, sizes: Sizes, direction: "RIGHT" | "DOWN"): ElkNode {
  const groups = new Map<string, ElkNode>();
  for (const g of spec.groups) {
    groups.set(g.id, {
      id: `group:${g.id}`,
      children: [],
      layoutOptions: {
        "elk.padding": `[top=${M.groupPadTop},left=${M.groupPad},bottom=${M.groupPad},right=${M.groupPad}]`,
        "elk.nodeSize.constraints": "[MINIMUM_SIZE]",
        "elk.nodeSize.minimum": `(${sizes.group[g.id] + 2 * M.groupPad}, 0)`,
      },
    });
  }
  const children: ElkNode[] = [];
  for (const n of spec.nodes) {
    const box: ElkNode = { id: n.id, width: sizes.node[n.id].w, height: sizes.node[n.id].h };
    const group = n.group ? groups.get(n.group) : undefined;
    if (n.group && !group) throw new Error(`${spec.id}: node "${n.id}" names unknown group "${n.group}"`);
    if (group) {
      if (!children.includes(group)) children.push(group);
      group.children!.push(box);
    } else children.push(box);
  }
  const edges: ElkExtendedEdge[] = spec.edges.map((e, i) => {
    for (const end of [e.from, e.to]) if (!sizes.node[end]) throw new Error(`${spec.id}: edge ${i} names unknown node "${end}"`);
    const s = sizes.edge[i];
    return {
      id: `e${i}`,
      sources: [e.from],
      targets: [e.to],
      labels: s.lines.length ? [{ id: `e${i}:label`, text: e.label!, width: s.w, height: s.h }] : [],
    };
  });
  return {
    id: "root",
    layoutOptions: {
      "elk.algorithm": "layered",
      "elk.direction": direction,
      "elk.edgeRouting": "ORTHOGONAL",
      "elk.hierarchyHandling": "INCLUDE_CHILDREN",
      "elk.spacing.nodeNode": String(M.nodeGap),
      // Every labelled edge puts its label in a layer of its own, so when all edges have labels, nodes in
      // successive layers are already further apart than M.layerGap and the gap on each side of a label can be halved.
      "elk.layered.spacing.nodeNodeBetweenLayers": String(spec.edges.every((e) => e.label) ? M.layerGap / 2 : M.layerGap),
      "elk.layered.spacing.edgeNodeBetweenLayers": "24",
      "elk.layered.spacing.edgeEdgeBetweenLayers": "16",
      "elk.spacing.edgeNode": "20",
      "elk.spacing.edgeEdge": "16",
      "elk.spacing.edgeLabel": "4",
      "elk.edgeLabels.placement": "CENTER",
      "elk.layered.considerModelOrder.strategy": "NODES_AND_EDGES",
      "elk.layered.crossingMinimization.strategy": "LAYER_SWEEP",
      "elk.layered.thoroughness": "100",
      "elk.layered.nodePlacement.strategy": "NETWORK_SIMPLEX",
      "elk.layered.nodePlacement.favorStraightEdges": "true",
      "elk.padding": `[top=${M.margin},left=${M.margin},bottom=${M.margin},right=${M.margin}]`,
      "elk.json.shapeCoords": "ROOT",
      "elk.json.edgeCoords": "ROOT",
    },
    children,
    edges,
  };
}

// ---------- extraction ----------

const r1 = (v: number) => Math.round(v * 10) / 10;

function extract(spec: DiagramSpec, out: ElkNode, sizes: Sizes, orientation: DiagramLayout["orientation"]): DiagramLayout {
  const all = new Map<string, ElkNode>();
  const visit = (n: ElkNode) => {
    all.set(n.id, n);
    n.children?.forEach(visit);
  };
  visit(out);
  const box = (n: ElkNode) => ({ x: r1(n.x!), y: r1(n.y!), w: r1(n.width!), h: r1(n.height!) });
  const edgesOut = new Map<string, ElkExtendedEdge>();
  const visitEdges = (n: ElkNode) => {
    n.edges?.forEach((e) => edgesOut.set(e.id, e));
    n.children?.forEach(visitEdges);
  };
  visitEdges(out);
  return {
    orientation,
    width: Math.ceil(out.width!),
    height: Math.ceil(out.height!),
    nodes: Object.fromEntries(spec.nodes.map((n) => [n.id, box(all.get(n.id)!)])),
    groups: Object.fromEntries(spec.groups.map((g) => [g.id, { ...box(all.get(`group:${g.id}`)!), labelX: 0, labelY: 0 }])),
    edges: spec.edges.map((e, i) => {
      const elk = edgesOut.get(`e${i}`)!;
      if (elk.sections?.length !== 1) throw new Error(`${spec.id}: edge ${i} has ${elk.sections?.length ?? 0} sections`);
      const s = elk.sections[0];
      const points = [s.startPoint, ...(s.bendPoints ?? []), s.endPoint].map((p) => ({ x: r1(p.x), y: r1(p.y) }));
      const label = elk.labels?.[0];
      return {
        from: e.from,
        to: e.to,
        points,
        ...(label ? { labelAt: { x: r1(label.x!), y: r1(label.y!), w: r1(label.width!), h: r1(label.height!) }, labelLines: sizes.edge[i].lines } : {}),
      };
    }),
  };
}

// ---------- boundaries and trimming ----------

/** The least distance between the name of an arrow and a frame. */
const LABEL_TO_FRAME = 8;
/** The most a frame may reach past its nodes on one side. An arrow with its name needs up to that much. */
const EMPTY_BESIDE = 96;

/**
 * ELK sizes a boundary for the edges that cross it, which can leave empty bands inside. Each box shrinks to its
 * members plus padding (still inside ELK's box, so no other node can fall inside it), and the boundary's name goes
 * on the top band at the leftmost place no edge crosses.
 */
function tighten(spec: DiagramSpec, l: DiagramLayout, sizes: Sizes): string[] {
  const problems: string[] = [];
  for (const g of spec.groups) {
    const members = spec.nodes.filter((n) => n.group === g.id).map((n) => l.nodes[n.id]);
    // The arrows between two members count as well, with their names. A name may come nearer to the frame than a node.
    const holds = (id: string) => spec.nodes.find((n) => n.id === id)!.group === g.id;
    const nearer = M.groupPad - LABEL_TO_FRAME;
    for (const e of l.edges) {
      if (!holds(e.from) || !holds(e.to)) continue;
      members.push(...e.points.map((p) => ({ x: p.x, y: p.y, w: 0, h: 0 })));
      if (e.labelAt) members.push({ x: e.labelAt.x + nearer, y: e.labelAt.y, w: e.labelAt.w - 2 * nearer, h: e.labelAt.h });
    }
    const minX = Math.min(...members.map((r) => r.x));
    const minY = Math.min(...members.map((r) => r.y));
    const maxX = Math.max(...members.map((r) => r.x + r.w));
    const maxY = Math.max(...members.map((r) => r.y + r.h));
    const elk = l.groups[g.id];
    const labelW = sizes.group[g.id];
    const w = Math.max(maxX - minX, labelW) + 2 * M.groupPad;
    let x = minX - M.groupPad;
    if (x + w > elk.x + elk.w) x = Math.max(elk.x, elk.x + elk.w - w);
    const tight = { x: r1(x), y: r1(minY - M.groupPadTop), w: r1(w), h: r1(maxY - minY + M.groupPadTop + M.groupPad) };
    // Where an edge blocks the name on the top band, try the box widened to either side, then the name on a bottom
    // band instead (the top padding shrinks and the bottom grows by the same amount). A candidate box may not touch
    // a node or boundary it does not hold.
    const grow = labelW + 2 * M.groupPad;
    const shift = M.groupPadTop - M.groupPad;
    const options: { box: typeof tight; top: boolean }[] = [];
    for (const b of [tight, { ...tight, w: tight.w + grow }, { ...tight, x: tight.x - grow, w: tight.w + grow }]) {
      options.push({ box: b, top: true }, { box: { ...b, y: b.y + shift }, top: false });
    }
    const others = spec.nodes.filter((n) => n.group !== g.id).map((n) => l.nodes[n.id]);
    const otherGroups = spec.groups.filter((o) => o.id !== g.id).map((o) => l.groups[o.id]);
    let box = tight;
    let labelX: number | undefined;
    let labelY = tight.y + M.groupPadTop / 2;
    for (const o of options) {
      if (others.some((r) => rectsOverlap(o.box, r, 8)) || otherGroups.some((r) => rectsOverlap(o.box, r, 8))) continue;
      const ly = o.top ? o.box.y + M.groupPadTop / 2 : o.box.y + o.box.h - M.groupPadTop / 2;
      for (let lx = o.box.x + M.groupPad; lx + labelW <= o.box.x + o.box.w - M.groupPad + 0.01; lx += 4) {
        const clear = { x: lx - 4, y: ly - M.groupLine / 2 - 2, w: labelW + 8, h: M.groupLine + 4 };
        const hitsEdge = l.edges.some((e) => segments(e.points).some((s) => segmentHitsRect(s, clear, 0)));
        const hitsLabel = l.edges.some((e) => e.labelAt && rectsOverlap(e.labelAt, clear, 2));
        if (!hitsEdge && !hitsLabel) {
          labelX = lx;
          break;
        }
      }
      if (labelX !== undefined) {
        box = { x: r1(o.box.x), y: r1(o.box.y), w: r1(o.box.w), h: r1(o.box.h) };
        labelY = ly;
        break;
      }
    }
    if (labelX === undefined) problems.push(`no place on boundary "${g.id}" for its name clear of every edge`);
    l.groups[g.id] = { ...box, labelX: r1(labelX ?? box.x + M.groupPad), labelY: r1(labelY) };
  }
  return problems;
}

/** Moves the drawing to the margin and trims the canvas to what is drawn. */
function trim(l: DiagramLayout) {
  const boxes = [
    ...Object.values(l.nodes),
    ...Object.values(l.groups),
    ...l.edges.flatMap((e) => [...e.points.map((p) => ({ x: p.x, y: p.y, w: 0, h: 0 })), ...(e.labelAt ? [e.labelAt] : [])]),
  ];
  const minX = Math.min(...boxes.map((b) => b.x));
  const minY = Math.min(...boxes.map((b) => b.y));
  const dx = M.margin - minX;
  const dy = M.margin - minY;
  const move = <T extends { x: number; y: number }>(p: T): T => ({ ...p, x: r1(p.x + dx), y: r1(p.y + dy) });
  for (const k of Object.keys(l.nodes)) l.nodes[k] = move(l.nodes[k]);
  for (const k of Object.keys(l.groups)) {
    const g = move(l.groups[k]);
    l.groups[k] = { ...g, labelX: r1(g.labelX + dx), labelY: r1(g.labelY + dy) };
  }
  for (const e of l.edges) {
    e.points = e.points.map(move);
    if (e.labelAt) e.labelAt = move(e.labelAt);
  }
  l.width = Math.ceil(Math.max(...boxes.map((b) => b.x + b.w)) + dx + M.margin);
  l.height = Math.ceil(Math.max(...boxes.map((b) => b.y + b.h)) + dy + M.margin);
}

// ---------- geometry checks ----------

type Rect = { x: number; y: number; w: number; h: number };
type Pt = { x: number; y: number };
const EPS = 0.5;

const rectsOverlap = (a: Rect, b: Rect, gap = 0) =>
  a.x < b.x + b.w + gap - EPS && b.x < a.x + a.w + gap - EPS && a.y < b.y + b.h + gap - EPS && b.y < a.y + a.h + gap - EPS;

const contains = (outer: Rect, inner: Rect) =>
  inner.x >= outer.x - EPS && inner.y >= outer.y - EPS && inner.x + inner.w <= outer.x + outer.w + EPS && inner.y + inner.h <= outer.y + outer.h + EPS;

function segments(points: Pt[]): [Pt, Pt][] {
  const out: [Pt, Pt][] = [];
  for (let i = 1; i < points.length; i++) out.push([points[i - 1], points[i]]);
  return out;
}

/** True when the segment passes through the inside of the rectangle (touching its border does not count). */
function segmentHitsRect([p, q]: [Pt, Pt], r: Rect, inset = 1): boolean {
  const x1 = Math.min(p.x, q.x), x2 = Math.max(p.x, q.x), y1 = Math.min(p.y, q.y), y2 = Math.max(p.y, q.y);
  return x1 < r.x + r.w - inset && x2 > r.x + inset && y1 < r.y + r.h - inset && y2 > r.y + inset;
}

function segmentsCross([a, b]: [Pt, Pt], [c, d]: [Pt, Pt]): "cross" | "overlap" | null {
  const aH = Math.abs(a.y - b.y) < EPS, cH = Math.abs(c.y - d.y) < EPS;
  if (aH !== cH) {
    const [h1, h2, v1, v2] = aH ? [a, b, c, d] : [c, d, a, b];
    const hx1 = Math.min(h1.x, h2.x), hx2 = Math.max(h1.x, h2.x), vy1 = Math.min(v1.y, v2.y), vy2 = Math.max(v1.y, v2.y);
    return v1.x > hx1 + EPS && v1.x < hx2 - EPS && h1.y > vy1 + EPS && h1.y < vy2 - EPS ? "cross" : null;
  }
  // Parallel: an overlap only if collinear and sharing more than a point.
  if (aH && Math.abs(a.y - c.y) < EPS) {
    const lo = Math.max(Math.min(a.x, b.x), Math.min(c.x, d.x)), hi = Math.min(Math.max(a.x, b.x), Math.max(c.x, d.x));
    return hi - lo > 1 ? "overlap" : null;
  }
  if (!aH && Math.abs(a.x - c.x) < EPS) {
    const lo = Math.max(Math.min(a.y, b.y), Math.min(c.y, d.y)), hi = Math.min(Math.max(a.y, b.y), Math.max(c.y, d.y));
    return hi - lo > 1 ? "overlap" : null;
  }
  return null;
}

function check(spec: DiagramSpec, l: DiagramLayout, sizes: Sizes): string[] {
  const problems: string[] = [];
  // Numbered steps (R62): 1 to n, once each, in the nodes' reading order.
  const numbered = spec.nodes.filter((n) => n.step !== undefined).map((n) => n.step!);
  if (numbered.length) {
    if ([...numbered].sort((x, y) => x - y).some((n, i) => n !== i + 1)) problems.push(`node steps ${numbered.join(", ")} do not run 1 to n`);
    if (numbered.some((n, i) => i > 0 && n < numbered[i - 1])) problems.push("numbered nodes are not listed in step order; list nodes in reading order");
  }
  // One direction (R57): a cycle would force an arrow to run backwards around the drawing. A control loop is a real one,
  // so the edge that closes it is marked as feedback.
  const next = new Map(spec.nodes.map((n) => [n.id, spec.edges.filter((e) => e.from === n.id && !e.feedback).map((e) => e.to)]));
  const state = new Map<string, "open" | "done">();
  const visit = (id: string, path: string[]): void => {
    if (state.get(id) === "done") return;
    if (state.get(id) === "open") {
      problems.push(`cycle: ${[...path.slice(path.indexOf(id)), id].join(" to ")}; point arrows from the part that starts each exchange`);
      return;
    }
    state.set(id, "open");
    for (const to of next.get(id) ?? []) visit(to, [...path, id]);
    state.set(id, "done");
  };
  spec.nodes.forEach((n) => visit(n.id, []));
  const ids = spec.nodes.map((n) => n.id);
  for (let i = 0; i < ids.length; i++)
    for (let j = i + 1; j < ids.length; j++)
      if (rectsOverlap(l.nodes[ids[i]], l.nodes[ids[j]], M.nodeGap / 2)) problems.push(`nodes "${ids[i]}" and "${ids[j]}" overlap or sit closer than ${M.nodeGap / 2} px`);

  for (const g of spec.groups) {
    const gr = l.groups[g.id];
    const held = spec.nodes.filter((n) => n.group === g.id).map((n) => l.nodes[n.id]);
    const empty = [Math.min(...held.map((r) => r.x)) - gr.x, gr.x + gr.w - Math.max(...held.map((r) => r.x + r.w))];
    if (Math.max(...empty) > EMPTY_BESIDE) problems.push(`boundary "${g.id}" is ${Math.round(Math.max(...empty))} px wider than its nodes on one side; shorten its name or the names of its arrows`);
    // The boundary's label sits in its top padding; nothing may pass through it.
    const labelBox = { x: gr.labelX, y: gr.labelY - M.groupLine / 2 - 2, w: sizes.group[g.id], h: M.groupLine + 4 };
    for (const n of spec.nodes) {
      const inside = contains(gr, l.nodes[n.id]);
      if (n.group === g.id && !inside) problems.push(`node "${n.id}" lies outside its boundary "${g.id}"`);
      if (n.group !== g.id && rectsOverlap(gr, l.nodes[n.id])) problems.push(`node "${n.id}" overlaps boundary "${g.id}", which it is not part of`);
    }
    l.edges.forEach((e, i) => {
      if (segments(e.points).some((s) => segmentHitsRect(s, labelBox, 0))) problems.push(`edge ${i} (${e.from} to ${e.to}) runs through the label of boundary "${g.id}"`);
      const at = e.labelAt;
      if (at && rectsOverlap(gr, at, 2) && !contains({ x: gr.x + 2, y: gr.y + 2, w: gr.w - 4, h: gr.h - 4 }, at)) problems.push(`label of edge ${i} (${e.from} to ${e.to}) crosses the frame of "${g.id}"`);
    });
  }

  l.edges.forEach((e, i) => {
    const segs = segments(e.points);
    for (const s of segs) if (Math.abs(s[0].x - s[1].x) > EPS && Math.abs(s[0].y - s[1].y) > EPS) problems.push(`edge ${i} has a diagonal segment`);
    for (const n of spec.nodes) {
      if (n.id === e.from || n.id === e.to) continue;
      if (segs.some((s) => segmentHitsRect(s, l.nodes[n.id]))) problems.push(`edge ${i} (${e.from} to ${e.to}) passes through node "${n.id}"`);
    }
    if (e.labelAt) {
      for (const n of spec.nodes) if (rectsOverlap(e.labelAt, l.nodes[n.id], 2)) problems.push(`label of edge ${i} touches node "${n.id}"`);
      l.edges.forEach((f, j) => {
        if (j === i) return;
        if (f.labelAt && j > i && rectsOverlap(e.labelAt!, f.labelAt, 4)) problems.push(`labels of edges ${i} and ${j} overlap`);
        if (segments(f.points).some((s) => segmentHitsRect(s, e.labelAt!, -2))) problems.push(`edge ${j} (${f.from} to ${f.to}) runs through the label of edge ${i}`);
      });
    }
    l.edges.forEach((f, j) => {
      if (j <= i) return;
      for (const s of segs)
        for (const t of segments(f.points)) {
          const hit = segmentsCross(s, t);
          if (hit) problems.push(`edges ${i} (${e.from} to ${e.to}) and ${j} (${f.from} to ${f.to}) ${hit === "cross" ? "cross" : "overlap"}`);
        }
    });
  });
  return [...new Set(problems)];
}

// ---------- run ----------

async function main() {
  const elk = new ELK();
  const items: Item[] = [];
  for (const spec of diagramSpecs) {
    for (const n of spec.nodes) {
      items.push(labelItem(n.label));
      if (n.sublabel) items.push(subItem(n.sublabel));
    }
    for (const e of spec.edges) if (e.label) items.push(...edgeCandidates(e.label).map(edgeItem));
    for (const g of spec.groups) items.push(groupItem(g.label));
  }
  const width = measure(items);

  let failed = false;
  const buckets = new Set<number>();
  for (const spec of diagramSpecs) {
    const result: DiagramLayouts = { id: spec.id };
    for (const [orientation, direction] of [["wide", "RIGHT"], ["narrow", "DOWN"]] as const) {
      const sizes = sizesFor(spec, width, orientation);
      const laid = extract(spec, await elk.layout(elkGraph(spec, sizes, direction)), sizes, orientation);
      const placed = tighten(spec, laid, sizes);
      trim(laid);
      const problems = [...placed, ...check(spec, laid, sizes)];
      const fits = laid.width <= DIAGRAM_MAX_WIDTH;
      if (process.env.DIAGRAM_DEBUG_DIR) writeFileSync(join(process.env.DIAGRAM_DEBUG_DIR, `${spec.id}.${orientation}.json`), JSON.stringify(laid));
      console.log(`${spec.id} ${orientation}: ${laid.width} x ${laid.height}${fits ? "" : ` (over ${DIAGRAM_MAX_WIDTH}, not kept)`}${problems.length ? "" : ", checks pass"}`);
      for (const p of problems) console.log(`  FAIL ${p}`);
      if (problems.length && fits) failed = true;
      if (fits && !problems.length) result[orientation] = laid;
    }
    // The narrow layout is only worth shipping when it fits where the wide one does not.
    if (result.wide && result.narrow && result.narrow.width >= result.wide.width) delete result.narrow;
    if (!result.wide && !result.narrow) console.log(`  note: ${spec.id} ships as the phone stack only`);
    for (const l of [result.wide, result.narrow]) if (l) buckets.add(diagramBucket(l.width));

    const file = join(OUT_DIR, `${spec.id}.layout.json`);
    const text = JSON.stringify(result, null, 1) + "\n";
    if (checkOnly) {
      if (!existsSync(file) || readFileSync(file, "utf8").replace(/\r\n/g, "\n") !== text) {
        console.log(`  FAIL ${file} is out of date; run npm run diagrams`);
        failed = true;
      }
    } else writeFileSync(file, text);
  }

  const index = layoutsIndex(diagramSpecs.map((s) => s.id));
  if (checkOnly) {
    if (!existsSync(INDEX_OUT) || readFileSync(INDEX_OUT, "utf8").replace(/\r\n/g, "\n") !== index) {
      console.log(`FAIL ${INDEX_OUT} is out of date; run npm run diagrams`);
      failed = true;
    }
  } else writeFileSync(INDEX_OUT, index);

  const css = bucketCss([...buckets].sort((a, b) => a - b));
  if (checkOnly) {
    if (!existsSync(CSS_OUT) || readFileSync(CSS_OUT, "utf8").replace(/\r\n/g, "\n") !== css) {
      console.log(`FAIL ${CSS_OUT} is out of date; run npm run diagrams`);
      failed = true;
    }
  } else writeFileSync(CSS_OUT, css);
  if (failed) process.exit(1);
}

/**
 * Each figure carries data-wide-at and data-narrow-at: the container width, in DIAGRAM_BUCKET_STEP steps, at which
 * that layout fits at full size. Below both, the phone stack shows. A later (wider) block wins over an earlier one.
 */
function bucketCss(buckets: number[]): string {
  const lines = [
    "/* Generated by scripts/layout-diagrams.ts. Do not edit. */",
    `/* Shows the widest diagram layout that fits its container at full size, in ${DIAGRAM_BUCKET_STEP} px steps. */`,
  ];
  for (const b of buckets) {
    lines.push(
      `@container diagram (min-width: ${b}px) {`,
      `  .diagram[data-narrow-at="${b}"] .diagram-narrow, .diagram[data-narrow-at="${b}"] .diagram-panel { display: block; }`,
      `  .diagram[data-narrow-at="${b}"] .diagram-stack { display: none; }`,
      `  .diagram[data-wide-at="${b}"] .diagram-wide, .diagram[data-wide-at="${b}"] .diagram-panel { display: block; }`,
      `  .diagram[data-wide-at="${b}"] .diagram-narrow, .diagram[data-wide-at="${b}"] .diagram-stack { display: none; }`,
      "}",
    );
  }
  return lines.join("\n") + "\n";
}

/** The typed index of layout files, so client, server and scripts import them the same way. */
function layoutsIndex(ids: string[]): string {
  const name = (id: string) => id.replace(/-([a-z0-9])/g, (_, c: string) => c.toUpperCase());
  return [
    "// Generated by scripts/layout-diagrams.ts. Do not edit.",
    'import type { DiagramLayouts } from "../diagram-types";',
    ...ids.map((id) => `import ${name(id)} from "./${id}.layout.json";`),
    "",
    "export const diagramLayouts: Record<string, DiagramLayouts> = {",
    ...ids.map((id) => `  "${id}": ${name(id)} as DiagramLayouts,`),
    "};",
    "",
  ].join("\n");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
