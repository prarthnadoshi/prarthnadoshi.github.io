/**
 * Puts the parts of a drawing on its grid and routes the lines between them.
 *
 * The drawing has three columns of equal width. Lines run on tracks: in the channels between two rows, in the gutters
 * between two columns, in lanes outside of the frames, and through empty places. A search over these tracks finds each
 * line's cheapest way, where length, bends, crossings and passing through a frame that has nothing to do with the line all
 * cost something. Lines are then taken out and routed again until nothing gets better. The channels and gutters come out
 * as wide as the lanes in use need, and everything is checked again on the finished drawing (`verify`).
 */
import type { DiagramGroup, DiagramLayout, DiagramNode, DiagramSpec } from "../../shared/content/diagram-types.ts";
import { DIAGRAM_LIST as L, DIAGRAM_METRICS as M, DIAGRAM_WIDTH } from "../../shared/diagram-metrics.ts";

/** The width of one word or line. */
export type Measure = (text: string, size: number, weight: number) => number;

type Rect = { x: number; y: number; w: number; h: number };
type Point = { x: number; y: number };
type Span = { r0: number; r1: number; c0: number; c1: number };
type Card = Span & { id: string; node: DiagramNode; group: DiagramGroup };
type Frame = Span & { id: string; group: DiagramGroup; name: string; nameWidth: number };
type Plan = { spec: DiagramSpec; cards: Card[]; frames: Frame[]; rows: number };

const COLS = 3;
/** Costs, in px of length: a bend, a crossing, and each px of distance between a line's end and the middle of a card's side. */
const BEND = 46;
const CROSS = 90;
const OFF_CENTER = 0.3;

// ---------- words ----------

const UNITS = /^(?:%|°C?|GB|MB|KB|TB|px|ms|µs|s|h|V|A|W|kW|kHz|MHz|Hz|kg|km|mH|µF|Ω|m|CPUs?|x)[,.;)]?$/;

/** The words of a text, with a number and its unit kept together. */
export function words(text: string): string[] {
  const out: string[] = [];
  for (const w of text.split(" ")) {
    if (out.length && UNITS.test(w) && /\d[)]?$/.test(out[out.length - 1])) out[out.length - 1] += ` ${w}`;
    else out.push(w);
  }
  return out;
}

/** Breaks a text onto as few lines as fit, and among those ways picks the one with the most even lines. */
function wrap(text: string, max: number, limit: number, width: (s: string) => number): string[] | null {
  const w = words(text);
  const wide = w.map(width);
  const space = width(" ");
  const run = (i: number, j: number) => wide.slice(i, j).reduce((a, b) => a + b, 0) + space * (j - i - 1);
  for (let n = 1; n <= Math.min(limit, w.length); n++) {
    // cost[k][j]: the least sum of squared slack for the first j words on k lines.
    let cost = [0, ...Array(w.length).fill(Infinity)] as number[];
    const cuts: number[][] = [];
    for (let k = 1; k <= n; k++) {
      const next = Array(w.length + 1).fill(Infinity) as number[];
      const cut = Array(w.length + 1).fill(0) as number[];
      for (let j = k; j <= w.length; j++)
        for (let i = k - 1; i < j; i++) {
          const r = run(i, j);
          if (r > max || cost[i] === Infinity) continue;
          const c = cost[i] + (max - r) ** 2;
          if (c < next[j]) [next[j], cut[j]] = [c, i];
        }
      cost = next;
      cuts.push(cut);
    }
    if (cost[w.length] === Infinity) continue;
    const lines: string[] = [];
    for (let k = n - 1, j = w.length; k >= 0; k--) {
      const i = cuts[k][j];
      lines.unshift(w.slice(i, j).join(" "));
      j = i;
    }
    return lines;
  }
  return null;
}

// ---------- the grid ----------

function plan(spec: DiagramSpec, measure: Measure): Plan {
  const fail: (message: string) => never = (message) => {
    throw new Error(`${spec.id}: ${message}`);
  };
  const parts = new Map<string, { node: DiagramNode; group: DiagramGroup }>();
  for (const group of spec.groups)
    for (const node of group.parts) {
      if (parts.has(node.id)) fail(`part "${node.id}" is listed twice`);
      parts.set(node.id, { node, group });
    }
  const grid = spec.grid.map((line, r) => {
    const places = line.trim().split(/\s+/);
    if (places.length !== COLS) fail(`row ${r + 1} of the grid has ${places.length} places, not ${COLS}: "${line}"`);
    if (places.every((p) => p === ".")) fail(`row ${r + 1} of the grid is empty`);
    return places;
  });
  const spans = new Map<string, Span>();
  grid.forEach((row, r) =>
    row.forEach((id, c) => {
      if (id === ".") return;
      if (!parts.has(id)) fail(`the grid names "${id}", which is no part`);
      const s = spans.get(id);
      if (!s) spans.set(id, { r0: r, r1: r, c0: c, c1: c });
      else Object.assign(s, { r1: Math.max(s.r1, r), c0: Math.min(s.c0, c), c1: Math.max(s.c1, c) });
    }),
  );
  const cards: Card[] = [];
  for (const [id, { node, group }] of parts) {
    const s = spans.get(id);
    if (!s) return fail(`part "${id}" is missing in the grid`);
    for (let r = s.r0; r <= s.r1; r++) for (let c = s.c0; c <= s.c1; c++) if (grid[r][c] !== id) fail(`part "${id}" is not one rectangle in the grid`);
    cards.push({ ...s, id, node, group });
  }
  const frames: Frame[] = [];
  for (const group of spec.groups) {
    if (group.frame === false) continue;
    const own = cards.filter((c) => c.group === group);
    if (!own.length) fail(`group "${group.id}" has no parts`);
    const f = { r0: Math.min(...own.map((c) => c.r0)), r1: Math.max(...own.map((c) => c.r1)), c0: Math.min(...own.map((c) => c.c0)), c1: Math.max(...own.map((c) => c.c1)) };
    const stranger = cards.find((c) => c.group !== group && c.r0 <= f.r1 && c.r1 >= f.r0 && c.c0 <= f.c1 && c.c1 >= f.c0);
    if (stranger) fail(`part "${stranger.id}" stands inside of the frame "${group.id}"; group the rows and columns of the grid so that frames do not overlap`);
    const name = group.short ?? group.label;
    frames.push({ ...f, id: group.id, group, name, nameWidth: measure(name, M.group, M.groupWeight) });
  }
  for (const e of spec.edges) {
    for (const id of [e.from, e.to]) if (!parts.has(id)) fail(`a line names "${id}", which is no part`);
    if (e.from === e.to) fail(`part "${e.from}" has a line to itself`);
  }
  const seen = new Set<string>();
  for (const e of spec.edges) {
    const k = `${e.from} to ${e.to}`;
    if (seen.has(k)) fail(`the line ${k} is listed twice`);
    seen.add(k);
  }
  for (const group of spec.groups) {
    const alone = group.parts.filter((n) => !spec.edges.some((e) => e.from === n.id || e.to === n.id));
    if (alone.length && !(alone.length === group.parts.length && group.text)) fail(`part "${alone[0].id}" has no line; only a whole group whose text says what it is for may stand without lines`);
  }
  return { spec, cards, frames, rows: grid.length };
}

// ---------- geometry ----------

/** Ids of the lanes that exist, in order: outside on the left and right, in the two gutters, and in the channel above each row and under the last. */
type Lanes = { left: number[]; right: number[]; gutters: number[][]; channels: number[][] };
/** Space added to a channel above or below its lanes, where a verb needs it. */
type Room = { top: number[]; bottom: number[] };

interface Geometry {
  width: number;
  height: number;
  cards: Map<string, Rect & { label: string[]; sub: string[] }>;
  frames: Map<string, Rect & { labelX: number; labelY: number }>;
  names: Map<string, Rect>;
  /** Track to coordinate. L, G0, G1, R and their lane ids, P for ends of lines in a column, l and r for a column's edges; C and lane ids, Y for ends in a row, t and b for a row's edges. */
  xs: Map<string, number>;
  ys: Map<string, number>;
  /** The free band of each channel. */
  gaps: { top: number; bottom: number }[];
}

const PORTS = [-2, -1, 0, 1, 2];
const ROW_PORTS = [-1, 0, 1];

function build(p: Plan, lanes: Lanes, room: Room, pitch: number, measure: Measure): Geometry {
  const { cards, frames, rows, spec } = p;
  const xs = new Map<string, number>();
  const ys = new Map<string, number>();
  const side = (n: number) => (n ? 2 + (n - 1) * pitch + 9 : 1);
  const padLeft = frames.some((f) => f.c0 === 0) ? M.framePad : lanes.left.length ? 6 : 0;
  const padRight = frames.some((f) => f.c1 === COLS - 1) ? M.framePad : lanes.right.length ? 6 : 0;
  const gutters = lanes.gutters.map((ids, g) => {
    const border = frames.some((f) => f.c1 === g || f.c0 === g + 1);
    return ids.length ? Math.max(M.gutter, 2 * (border ? M.framePad : 4) + 16 + (ids.length - 1) * pitch) : M.gutter;
  });
  const left = side(lanes.left.length) + padLeft;
  const right = side(lanes.right.length) + padRight;
  const col = Math.floor((DIAGRAM_WIDTH - left - right - gutters[0] - gutters[1]) / COLS);
  const colX = [left, left + col + gutters[0], left + 2 * col + gutters[0] + gutters[1]];
  const width = colX[2] + col + right;
  lanes.left.forEach((id, i) => xs.set(`L${id}`, 2 + i * pitch));
  lanes.right.forEach((id, i) => xs.set(`R${id}`, width - 2 - (lanes.right.length - 1 - i) * pitch));
  lanes.gutters.forEach((ids, g) => ids.forEach((id, i) => xs.set(`G${g}.${id}`, colX[g] + col + (gutters[g] - (ids.length - 1) * pitch) / 2 + i * pitch)));
  const reach = col / 2 - 19;
  for (let c = 0; c < COLS; c++) {
    xs.set(`l${c}`, colX[c]);
    xs.set(`r${c}`, colX[c] + col);
    for (const k of PORTS) xs.set(`P${c}.${k}`, colX[c] + col / 2 + (k * reach) / 2);
  }

  // How tall each row is: as tall as its fullest card.
  const texts = new Map<string, { label: string[]; sub: string[]; h: number }>();
  const rowH = Array(rows).fill(0) as number[];
  for (const c of cards) {
    const w = colX[c.c1] + col - colX[c.c0];
    const pad = c.node.kind === "person" ? M.personPadX : M.padX;
    const label = wrap(c.node.label, w - 2 * pad - M.icon - M.iconGap, M.labelLines, (s) => measure(s, M.label, M.labelWeight));
    if (!label) throw new Error(`${spec.id}: the name of "${c.id}" does not fit on ${M.labelLines} lines of ${Math.floor(w - 2 * pad - M.icon - M.iconGap)} px: "${c.node.label}"`);
    const sub = c.node.sub ? wrap(c.node.sub, w - 2 * pad, M.subLines, (s) => measure(s, M.sub, M.subWeight)) : [];
    if (!sub) throw new Error(`${spec.id}: the text under "${c.id}" does not fit on ${M.subLines} lines of ${Math.floor(w - 2 * pad)} px: "${c.node.sub}"`);
    const h = 2 * M.padY + label.length * M.labelLine + (sub.length ? M.subGap + sub.length * M.subLine : 0);
    texts.set(c.id, { label, sub, h });
    if (c.r0 === c.r1) rowH[c.r0] = Math.max(rowH[c.r0], h);
  }
  for (let r = 0; r < rows; r++) rowH[r] = Math.max(rowH[r], 2 * M.padY + M.labelLine);

  const gaps: Geometry["gaps"] = [];
  const rowY: number[] = [];
  let y = 0;
  for (let h = 0; h <= rows; h++) {
    const ends = frames.some((f) => f.r1 === h - 1);
    const begins = frames.some((f) => f.r0 === h);
    const outer = h === 0 || h === rows;
    const ids = lanes.channels[h];
    if (ends) y += M.framePad;
    const top = y;
    if (ids.length) {
      y += (ends ? 9 : 13) + room.top[h];
      ids.forEach((id, i) => ys.set(`C${h}.${id}`, y + i * pitch));
      y += (ids.length - 1) * pitch + (begins ? 9 : outer ? 2 : 18) + room.bottom[h];
    } else y += (outer ? 1 : ends && begins ? 24 : ends || begins ? 18 : 28) + room.top[h] + room.bottom[h];
    gaps.push({ top, bottom: y });
    if (begins) y += M.frameHead;
    if (h === rows) break;
    rowY.push(y);
    y += rowH[h];
  }
  // A card that is two rows high may need more than its rows give.
  for (const c of cards)
    if (c.r1 > c.r0) {
      const short = texts.get(c.id)!.h - (rowY[c.r1] + rowH[c.r1] - rowY[c.r0]);
      if (short > 0) throw new Error(`${spec.id}: "${c.id}" needs ${Math.ceil(short)} px more height than its rows have; shorten its text`);
    }
  for (let r = 0; r < rows; r++) {
    ys.set(`t${r}`, rowY[r]);
    ys.set(`b${r}`, rowY[r] + rowH[r]);
    for (const k of ROW_PORTS) ys.set(`Y${r}.${k}`, rowY[r] + rowH[r] / 2 + k * Math.min(14, rowH[r] / 2 - 9));
  }

  const geo: Geometry = { width, height: y, cards: new Map(), frames: new Map(), names: new Map(), xs, ys, gaps };
  for (const c of cards) {
    const t = texts.get(c.id)!;
    geo.cards.set(c.id, { x: colX[c.c0], y: rowY[c.r0], w: colX[c.c1] + col - colX[c.c0], h: rowY[c.r1] + rowH[c.r1] - rowY[c.r0], label: t.label, sub: t.sub });
  }
  for (const f of frames) {
    const x = colX[f.c0] - M.framePad;
    const fy = rowY[f.r0] - M.frameHead;
    const w = colX[f.c1] + col + M.framePad - x;
    const badge = f.group.step === undefined ? 0 : M.badge + M.badgeGap;
    if (badge + f.nameWidth + 2 * M.framePad > w) throw new Error(`${spec.id}: the name of the frame "${f.id}" is wider than the frame; give the group a "short" name for the drawing`);
    geo.frames.set(f.id, { x, y: fy, w, h: rowY[f.r1] + rowH[f.r1] + M.framePad - fy, labelX: x + M.framePad, labelY: fy + M.frameHead / 2 + 1 });
    geo.names.set(f.id, { x: x + M.framePad - 4, y: fy + 3, w: badge + f.nameWidth + 8, h: M.frameHead - 6 });
  }
  return geo;
}

// ---------- the router ----------

const RIGHT = 0;
const DOWN = 1;
const LEFT = 2;
const UP = 3;
const lies = (d: number) => d === RIGHT || d === LEFT;

/** A node of the tracks is free, or crossed straight along one or both axes, or the end or a bend of a line. */
const PASS_H = 1;
const PASS_V = 2;
const TAKEN = 4;

type Way = number[];
type Port = { n: number; dir: number; cost: number };

class Heap {
  private f: number[] = [];
  private s: number[] = [];
  get size() {
    return this.s.length;
  }
  clear() {
    this.f.length = this.s.length = 0;
  }
  push(state: number, f: number) {
    let i = this.s.length;
    this.s.push(state);
    this.f.push(f);
    while (i > 0) {
      const up = (i - 1) >> 1;
      if (this.f[up] <= f) break;
      this.f[i] = this.f[up];
      this.s[i] = this.s[up];
      i = up;
    }
    this.f[i] = f;
    this.s[i] = state;
  }
  pop(): number {
    const top = this.s[0];
    const f = this.f.pop()!;
    const s = this.s.pop()!;
    const n = this.s.length;
    if (n) {
      let i = 0;
      for (;;) {
        let c = 2 * i + 1;
        if (c >= n) break;
        if (c + 1 < n && this.f[c + 1] < this.f[c]) c++;
        if (this.f[c] >= f) break;
        this.f[i] = this.f[c];
        this.s[i] = this.s[c];
        i = c;
      }
      this.f[i] = f;
      this.s[i] = s;
    }
    return top;
  }
}

class Router {
  readonly xk: string[];
  readonly yk: string[];
  private xv: number[];
  private yv: number[];
  private nx: number;
  private ny: number;
  /** Tracks a line may not use, cost factors of each step, and what stands on every node. */
  private shutH: Uint8Array;
  private shutV: Uint8Array;
  private frameH: Int16Array;
  private frameV: Int16Array;
  private usedH: Uint8Array;
  private usedV: Uint8Array;
  private node: Uint8Array;
  private best: Float64Array;
  private from: Int32Array;
  private goalDir: Int8Array;
  private goalCost: Float64Array;
  private laneCost: Float64Array;
  private heap = new Heap();
  private ends: { out: Port[]; into: Port[]; box: Rect; frames: [number, number] }[];
  ways: Way[] = [];

  constructor(p: Plan, private geo: Geometry, private count: number, lanes: Lanes, bans: Set<string>) {
    const sorted = (m: Map<string, number>) => [...m.entries()].sort((a, b) => a[1] - b[1]);
    const xs = sorted(geo.xs);
    const ys = sorted(geo.ys);
    this.xk = xs.map(([k]) => k);
    this.xv = xs.map(([, v]) => v);
    this.yk = ys.map(([k]) => k);
    this.yv = ys.map(([, v]) => v);
    const nx = (this.nx = xs.length);
    const ny = (this.ny = ys.length);
    const size = nx * ny;
    this.shutH = new Uint8Array(size);
    this.shutV = new Uint8Array(size);
    this.frameH = new Int16Array(size);
    this.frameV = new Int16Array(size);
    this.usedH = new Uint8Array(size);
    this.usedV = new Uint8Array(size);
    this.node = new Uint8Array(size);
    this.best = new Float64Array(size * 4);
    this.from = new Int32Array(size * 4);
    this.goalDir = new Int8Array(size).fill(-1);
    this.goalCost = new Float64Array(size);
    this.laneCost = new Float64Array(nx + ny);
    // The lane in the middle of a gutter or channel is the first choice, so that lines that do not meet share it.
    const middle = (ids: number[], id: number) => Math.abs(ids.indexOf(id) - (ids.length - 1) / 2);
    this.xk.forEach((k, i) => {
      const g = /^G(\d)\.(\d+)$/.exec(k);
      if (g) this.laneCost[i] = middle(lanes.gutters[+g[1]], +g[2]) * 5;
      if (k[0] === "L") this.laneCost[i] = (lanes.left.length - lanes.left.indexOf(+k.slice(1))) * 5;
      if (k[0] === "R") this.laneCost[i] = (lanes.right.indexOf(+k.slice(1)) + 1) * 5;
    });
    this.yk.forEach((k, i) => {
      const c = /^C(\d+)\.(\d+)$/.exec(k);
      if (c) this.laneCost[nx + i] = middle(lanes.channels[+c[1]], +c[2]) * 5;
    });

    const cards = [...geo.cards.values()];
    const names = [...geo.names.entries()];
    const frames = [...geo.frames.values()];
    const holds = (r: Rect, x: number, y: number) => x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h;
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) {
        const n = j * nx + i;
        const [x, y] = [this.xv[i], this.yv[j]];
        if (i + 1 < nx) {
          const mx = (x + this.xv[i + 1]) / 2;
          if (/^[tb]/.test(this.yk[j]) || cards.some((c) => holds(c, mx, y))) this.shutH[n] = 1;
          this.frameH[n] = frames.findIndex((f) => holds(f, mx, y));
        }
        if (j + 1 < ny) {
          const my = (y + this.yv[j + 1]) / 2;
          if (/^[lr]/.test(this.xk[i]) || cards.some((c) => holds(c, x, my))) this.shutV[n] = 1;
          // The strip with a frame's name: closed as far as the name reaches.
          if (names.some(([id, r]) => (x > r.x - 5 && x < r.x + r.w + 5 && y < r.y + r.h && this.yv[j + 1] > r.y) || (bans.has(`${id} ${this.xk[i]}`) && y < r.y + r.h && this.yv[j + 1] > r.y))) this.shutV[n] = 1;
          this.frameV[n] = frames.findIndex((f) => holds(f, x, my));
        }
      }

    const frameOf = (id: string) => p.frames.findIndex((f) => f.group.parts.some((n) => n.id === id));
    this.ends = p.spec.edges.map((e) => ({ out: this.ports(p, e.from), into: this.ports(p, e.to), box: geo.cards.get(e.to)!, frames: [frameOf(e.from), frameOf(e.to)] }));
  }

  /** Where a line can leave a card. `dir` points away from it. */
  private ports(p: Plan, id: string): Port[] {
    const c = p.cards.find((k) => k.id === id)!;
    const r = this.geo.cards.get(id)!;
    const out: Port[] = [];
    const at = (k: string, keys: string[]) => keys.indexOf(k);
    const mid = { x: r.x + r.w / 2, y: r.y + r.h / 2 };
    this.xk.forEach((k, i) => {
      const x = this.xv[i];
      const lane = /^G(\d)\.(\d+)$/.exec(k);
      // In a card that is wider than one column, the middle of the gutter is an end, too.
      if (!(k[0] === "P" || (lane && this.laneCost[i] === Math.min(...this.xk.map((q, j) => (q.startsWith(`G${lane[1]}.`) ? this.laneCost[j] : Infinity)))))) return;
      if (x < r.x + 12 || x > r.x + r.w - 12) return;
      const cost = Math.abs(x - mid.x) * OFF_CENTER;
      out.push({ n: at(`b${c.r1}`, this.yk) * this.nx + i, dir: DOWN, cost });
      out.push({ n: at(`t${c.r0}`, this.yk) * this.nx + i, dir: UP, cost });
    });
    this.yk.forEach((k, j) => {
      const y = this.yv[j];
      if (k[0] !== "Y" || y < r.y + 7 || y > r.y + r.h - 7) return;
      const cost = Math.abs(y - mid.y) * OFF_CENTER + 5;
      out.push({ n: j * this.nx + at(`r${c.c1}`, this.xk), dir: RIGHT, cost });
      out.push({ n: j * this.nx + at(`l${c.c0}`, this.xk), dir: LEFT, cost });
    });
    return out;
  }

  /** The step from node n in direction d: its length times what the place costs, or -1 where it is shut or taken. */
  private step(n: number, d: number, frames: [number, number]): number {
    const i = n % this.nx;
    const j = (n - i) / this.nx;
    let s: number;
    let length: number;
    let frame: number;
    if (lies(d)) {
      const k = d === RIGHT ? i : i - 1;
      if (k < 0 || k + 1 >= this.nx) return -1;
      s = j * this.nx + k;
      if (this.shutH[s] || this.usedH[s]) return -1;
      length = this.xv[k + 1] - this.xv[k];
      frame = this.frameH[s];
    } else {
      const k = d === DOWN ? j : j - 1;
      if (k < 0 || k + 1 >= this.ny) return -1;
      s = k * this.nx + i;
      if (this.shutV[s] || this.usedV[s]) return -1;
      length = this.yv[k + 1] - this.yv[k];
      frame = this.frameV[s];
    }
    // Through a frame that is neither the start's nor the end's, and out of the one that both share, is a longer way.
    const foreign = frame >= 0 && frame !== frames[0] && frame !== frames[1];
    const outside = frames[0] === frames[1] && frames[0] >= 0 && frame !== frames[0];
    return length * (foreign ? 1.5 : outside ? 1.3 : 1) + 0.001;
  }

  private next(n: number, d: number) {
    return d === RIGHT ? n + 1 : d === LEFT ? n - 1 : d === DOWN ? n + this.nx : n - this.nx;
  }

  /** What a way costs with everything that is routed now. */
  private find(e: number): Way | null {
    const { out, into, box, frames } = this.ends[e];
    const { best, from, node, heap, nx } = this;
    best.fill(Infinity);
    heap.clear();
    const rest = (n: number) => {
      const i = n % nx;
      const x = this.xv[i];
      const y = this.yv[(n - i) / nx];
      return Math.max(box.x - x, 0, x - box.x - box.w) + Math.max(box.y - y, 0, y - box.y - box.h);
    };
    for (const p of into) {
      this.goalDir[p.n] = (p.dir + 2) % 4;
      this.goalCost[p.n] = p.cost;
    }
    for (const p of out) {
      if (node[p.n]) continue;
      const s = p.n * 4 + p.dir;
      best[s] = p.cost;
      from[s] = -1;
      heap.push(s, p.cost + rest(p.n));
    }
    let end = -1;
    let endCost = Infinity;
    const done = new Uint8Array(best.length);
    while (heap.size) {
      const s = heap.pop();
      if (done[s]) continue;
      done[s] = 1;
      const n = s >> 2;
      const d = s & 3;
      const c = best[s];
      if (c + rest(n) >= endCost) break;
      if (this.goalDir[n] === d && !node[n]) {
        if (c + this.goalCost[n] < endCost) [end, endCost] = [s, c + this.goalCost[n]];
        continue;
      }
      const start = from[s] === -1;
      for (let o = 0; o < 4; o++) {
        if (o === (d + 2) % 4 || (start && o !== d)) continue;
        let cost = c;
        if (!start) {
          if (o === d) {
            if (node[n] & (TAKEN | (lies(d) ? PASS_H : PASS_V))) continue;
            if (node[n]) cost += CROSS;
          } else {
            if (node[n]) continue;
            const i = n % nx;
            cost += BEND + (lies(o) ? this.laneCost[nx + (n - i) / nx] : this.laneCost[i]);
          }
        }
        const step = this.step(n, o, frames);
        if (step < 0) continue;
        const m = this.next(n, o);
        const t = m * 4 + o;
        cost += step;
        if (cost < best[t] - 1e-9) {
          best[t] = cost;
          from[t] = s;
          heap.push(t, cost + rest(m));
        }
      }
    }
    for (const p of into) this.goalDir[p.n] = -1;
    if (end < 0) return null;
    const way: Way = [];
    for (let s = end; s !== -1; s = from[s]) way.unshift(s >> 2);
    return way;
  }

  private mark(way: Way, on: boolean) {
    const { nx, node } = this;
    for (let k = 0; k < way.length; k++) {
      const n = way[k];
      const a = way[k - 1];
      const b = way[k + 1];
      if (b !== undefined) {
        const flat = Math.abs(b - n) === 1;
        (flat ? this.usedH : this.usedV)[Math.min(n, b)] = on ? 1 : 0;
      }
      const bit = a === undefined || b === undefined || Math.abs(n - a) !== Math.abs(b - n) ? TAKEN : Math.abs(b - n) === nx ? PASS_V : PASS_H;
      if (on) node[n] |= bit;
      else node[n] &= ~bit;
    }
  }

  /** The cost of the whole drawing, each crossing counted once. */
  private total(): number {
    const { nx } = this;
    let sum = 0;
    this.ways.forEach((way, e) => {
      const { out, into, frames } = this.ends[e];
      sum += out.find((p) => p.n === way[0])!.cost + into.find((p) => p.n === way[way.length - 1])!.cost;
      this.mark(way, false);
      for (let k = 0; k + 1 < way.length; k++) {
        const step = way[k + 1] - way[k];
        const d = step === 1 ? RIGHT : step === -1 ? LEFT : step > 0 ? DOWN : UP;
        sum += this.step(way[k], d, frames);
        if (k && way[k] - way[k - 1] !== step) sum += BEND + (lies(d) ? this.laneCost[nx + Math.floor(way[k] / nx)] : this.laneCost[way[k] % nx]);
      }
      this.mark(way, true);
    });
    return sum + this.crossings().length * CROSS;
  }

  crossings(): number[] {
    const out: number[] = [];
    this.node.forEach((s, n) => s === (PASS_H | PASS_V) && out.push(n));
    return out;
  }

  /** Routes all lines in the given order, then takes them out and routes them again until nothing gets better. */
  run(order: number[]): number {
    this.usedH.fill(0);
    this.usedV.fill(0);
    this.node.fill(0);
    this.ways = Array(this.count);
    for (const e of order) {
      const way = this.find(e);
      if (!way) return Infinity;
      this.ways[e] = way;
      this.mark(way, true);
    }
    let total = this.total();
    for (let round = 0; round < 8; round++) {
      const before = total;
      for (const e of order) {
        this.mark(this.ways[e], false);
        this.ways[e] = this.find(e)!;
        this.mark(this.ways[e], true);
      }
      total = this.total();
      // Two lines that cross: out with both, and back in the other order.
      for (const n of this.crossings()) {
        const pair = order.filter((e) => this.ways[e].includes(n));
        for (const [a, b] of [pair, [...pair].reverse()]) {
          const old = [this.ways[a], this.ways[b]];
          this.mark(old[0], false);
          this.mark(old[1], false);
          const first = this.find(a);
          if (first) this.mark(first, true);
          const second = first && this.find(b);
          if (first && second) {
            this.mark(second, true);
            [this.ways[a], this.ways[b]] = [first, second];
            const now = this.total();
            if (now < total - 0.5) {
              total = now;
              break;
            }
            this.mark(second, false);
          }
          if (first) this.mark(first, false);
          [this.ways[a], this.ways[b]] = old;
          this.mark(old[0], true);
          this.mark(old[1], true);
        }
      }
      if (total > before - 0.5) break;
    }
    return total;
  }

  /** The track names of a way's ends and bends. */
  corners(way: Way): [string, string][] {
    return way.filter((n, k) => k === 0 || k === way.length - 1 || n - way[k - 1] !== way[k + 1] - n).map((n) => [this.xk[n % this.nx], this.yk[Math.floor(n / this.nx)]]);
  }
}

// ---------- verbs beside the lines ----------

const cuts = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const grow = (r: Rect, d: number): Rect => ({ x: r.x - d, y: r.y - d, w: r.w + 2 * d, h: r.h + 2 * d });
const bar = (a: Point, b: Point): Rect => ({ x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(a.x - b.x), h: Math.abs(a.y - b.y) });
const pieces = (points: Point[]) => points.slice(1).map((b, i) => ({ a: points[i], b }));
const borders = (f: Rect): Rect[] => [
  { x: f.x, y: f.y, w: f.w, h: 0 },
  { x: f.x, y: f.y + f.h, w: f.w, h: 0 },
  { x: f.x, y: f.y, w: 0, h: f.h },
  { x: f.x + f.w, y: f.y, w: 0, h: f.h },
];

type Verb = { at: Rect; lines: string[] };

/** The place for one line's verb: beside a stretch that runs up or down, clear of everything else. */
function placeVerb(geo: Geometry, own: Rect[], routes: Point[][], e: number, both: boolean, forms: { lines: string[]; w: number }[], placed: (Verb | null)[]): Verb | null {
  const hard: Rect[] = [
    ...[...geo.cards.values()].map((r) => grow(r, 4)),
    ...[...geo.names.values()].map((r) => grow(r, 2)),
    ...[...geo.frames.values()].flatMap((f) => borders(f).map((r) => grow(r, 2))),
    ...routes.flatMap((r, k) => pieces(r).map(({ a, b }) => grow(bar(a, b), k === e ? 3 : 5))),
    ...placed.flatMap((v) => (v ? [grow(v.at, 4)] : [])),
  ];
  const others = routes.flatMap((r, k) => (k === e ? [] : pieces(r).map(({ a, b }) => bar(a, b))));
  let best: { score: number; verb: Verb } | null = null;
  const route = routes[e];
  for (const [f, form] of forms.entries()) {
    const h = form.lines.length * M.edgeLine;
    pieces(route).forEach(({ a, b }, k) => {
      if (a.x !== b.x) return;
      const lo = Math.min(a.y, b.y) + (k === 0 && both ? 12 : 3);
      const hi = Math.max(a.y, b.y) - 3;
      const last = k === route.length - 2;
      const head = last ? (b.y > a.y ? { lo: 0, hi: 9 } : { lo: 9, hi: 0 }) : { lo: 0, hi: 0 };
      for (let y = lo + head.lo; y + h <= hi - head.hi + 0.01; y += 1) {
        for (const right of [true, false]) {
          const at = { x: right ? a.x + M.edgeGap : a.x - M.edgeGap - form.w, y, w: form.w, h };
          if (at.x < 1 || at.x + at.w > geo.width - 1 || hard.some((r) => cuts(at, r))) continue;
          // Close to the middle of the stretch it stands on, on one line, on the right, not between two lines, and on the
          // side of the frame it starts or ends in.
          const gap = geo.gaps.find((g) => y >= g.top - 40 && y + h <= g.bottom + 40);
          const middle = gap ? (Math.max(gap.top, lo) + Math.min(gap.bottom, hi)) / 2 : (lo + hi) / 2;
          const score = Math.abs(y + h / 2 - middle) + f * 30 + (right ? 0 : 6) + (last ? 0 : 4) + (others.some((o) => cuts({ x: at.x - 14, y, w: at.w + 28, h }, grow(o, 0.01))) ? 60 : 0) + (own.length && !own.some((f) => at.x < f.x + f.w && f.x < at.x + at.w) ? 12 : 0);
          if (!best || score < best.score) best = { score, verb: { at, lines: form.lines } };
        }
      }
    });
  }
  return best && (best as { verb: Verb }).verb;
}

// ---------- as tall as its explanations ----------

/** About how tall the explanation of one group comes out beside the drawing. */
function explained(g: DiagramGroup): number {
  const lines = (chars: number, char: number, width: number) => Math.ceil((chars * char) / width);
  const text = g.text ? 6 + lines(g.text.length, L.textChar, L.width) * L.textLine : 0;
  return L.stage + text + g.parts.reduce((sum, n) => sum + L.partPad + lines(n.label.length * 1.1 + 1.5 + n.detail.length, L.partChar, L.partWidth) * L.partLine, 0);
}

/**
 * Gives the gaps between the rows more room where the explanations are taller than the drawing, so that the two end
 * together. Where the groups stand one under the other in the order of the list, each explanation comes to stand beside its
 * own.
 */
function stretch(p: Plan, geo: Geometry, room: Room) {
  const give = (channels: number[], lack: number) => {
    const each = Math.min(Math.max(Math.round(lack / channels.length / 2), 0), L.most / 2);
    for (const h of channels) {
      room.top[h] += each;
      room.bottom[h] += each;
    }
    return each * 2 * channels.length;
  };
  const tall = p.spec.groups.map(explained);
  const own = p.spec.groups.map((g) => {
    const cards = p.cards.filter((c) => c.group === g);
    return { r0: Math.min(...cards.map((c) => c.r0)), r1: Math.max(...cards.map((c) => c.r1)), y: geo.frames.get(g.id)?.y ?? Math.min(...cards.map((c) => geo.cards.get(c.id)!.y)) };
  });
  if (own.every((g, i) => !i || g.r0 > own[i - 1].r1)) {
    let behind = 0;
    own.forEach((g, i) => {
      const next = own[i + 1];
      behind = Math.max(behind + tall[i] - ((next ? next.y : geo.height + L.key) - g.y), 0);
      const channels = range(g.r1 - g.r0 + (next ? 1 : 0)).map((k) => g.r0 + 1 + k);
      if (channels.length) behind -= give(channels, behind);
    });
  } else if (p.rows > 1) give(range(p.rows - 1).map((k) => k + 1), tall.reduce((a, b) => a + b, 0) - geo.height - L.key);
}

// ---------- all of it ----------

const range = (n: number) => [...Array(n).keys()];

function shuffled(n: number, seed: number): number[] {
  const out = range(n);
  let s = seed;
  for (let i = n - 1; i > 0; i--) {
    s = (Math.imul(s, 1103515245) + 12345) & 0x7fffffff;
    const j = s % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export interface Laid {
  layout: DiagramLayout;
  crossings: number;
  /** Verbs without room beside their line. They still stand in the list. */
  silent: string[];
}

export function layOut(spec: DiagramSpec, measure: Measure): Laid {
  const p = plan(spec, measure);
  const none = (): Room => ({ top: Array(p.rows + 1).fill(0), bottom: Array(p.rows + 1).fill(0) });
  const all: Lanes = { left: range(4), right: range(4), gutters: [range(5), range(5)], channels: range(p.rows + 1).map((h) => range(h === 0 || h === p.rows ? 1 : 5)) };
  const count = spec.edges.length;
  const bans = new Set<string>();
  for (let attempt = 0; ; attempt++) {
    // Every lane a line could want, close together so that the columns are about as wide as they will be.
    const wide = build(p, all, none(), 3, measure);
    const router = new Router(p, wide, count, all, bans);
    const near = (e: number) => {
      const [a, b] = [spec.edges[e].from, spec.edges[e].to].map((id) => p.cards.find((c) => c.id === id)!);
      return Math.max(b.r0 - a.r1, a.r0 - b.r1, 0) * 2 + Math.max(b.c0 - a.c1, a.c0 - b.c1, 0);
    };
    const short = range(count).sort((a, b) => near(a) - near(b));
    let best: { cost: number; ways: Way[] } | null = null;
    for (const order of [short, [...short].reverse(), shuffled(count, 7), shuffled(count, 41)]) {
      const cost = router.run(order);
      if (cost < (best?.cost ?? Infinity) - 0.5) best = { cost, ways: [...router.ways] };
    }
    if (!best) throw new Error(`${spec.id}: there is no way for one of the lines; leave more room in the grid`);
    const corners = best.ways.map((w) => router.corners(w));

    // Only the lanes in use stay.
    const used = new Set<string>();
    for (const c of corners)
      c.slice(1).forEach((b, i) => {
        const a = c[i];
        used.add(a[0] === b[0] ? a[0] : a[1]);
      });
    const kept: Lanes = {
      left: all.left.filter((id) => used.has(`L${id}`)),
      right: all.right.filter((id) => used.has(`R${id}`)),
      gutters: all.gutters.map((ids, g) => ids.filter((id) => used.has(`G${g}.${id}`))),
      channels: all.channels.map((ids, h) => ids.filter((id) => used.has(`C${h}.${id}`))),
    };
    const room = none();
    const draw = (r: Room) => {
      const geo = build(p, kept, r, M.lane, measure);
      return { geo, routes: corners.map((c) => c.map(([x, y]) => ({ x: geo.xs.get(x)!, y: geo.ys.get(y)! }))) };
    };
    let { geo, routes } = draw(room);

    // The columns came out a little wider or narrower than while routing, so a line may now touch a frame's name.
    let touched = false;
    for (const [id, name] of geo.names)
      routes.forEach((r, e) =>
        pieces(r).forEach(({ a, b }, k) => {
          if (a.x === b.x && cuts(grow(bar(a, b), 4), name)) {
            bans.add(`${id} ${corners[e][k][0]}`);
            touched = true;
          }
        }),
      );
    if (touched && attempt < 6) continue;

    // Verbs: where one has no room, its channel gets some.
    const forms = spec.edges.map((e) => {
      if (!e.label) return [];
      const width = (s: string) => measure(s, M.edge, M.edgeWeight);
      const line = (t: string) => words(t).reduce((sum, w, i) => sum + width(w) + (i ? width(" ") : 0), 0);
      const out = [{ lines: [e.label], w: Math.ceil(line(e.label)) }];
      const w = words(e.label);
      const splits = range(w.length - 1).map((i) => [w.slice(0, i + 1).join(" "), w.slice(i + 1).join(" ")]);
      const two = splits.map((lines) => ({ lines, w: Math.ceil(Math.max(...lines.map(line))) })).sort((a, b) => a.w - b.w)[0];
      return two ? [...out, two] : out;
    });
    const framesOf = (g: Geometry, e: number) => p.frames.filter((f) => f.group.parts.some((n) => n.id === spec.edges[e].from || n.id === spec.edges[e].to)).map((f) => g.frames.get(f.id)!);
    const placeAll = (g: Geometry, r: Point[][]) => {
      const verbs: (Verb | null)[] = Array(count).fill(null);
      // The ones with the least choice first: short stretches before long ones.
      const reach = (e: number) => pieces(r[e]).reduce((sum, { a, b }) => sum + (a.x === b.x ? Math.abs(a.y - b.y) : 0), 0);
      for (const e of range(count).filter((k) => forms[k].length).sort((a, b) => reach(a) - reach(b))) verbs[e] = placeVerb(g, framesOf(g, e), r, e, !!spec.edges[e].both, forms[e], verbs);
      return verbs;
    };
    let verbs = placeAll(geo, routes);
    for (const e of range(count)) {
      if (!forms[e].length || verbs[e]) continue;
      const crossed = new Set<number>();
      pieces(routes[e]).forEach(({ a, b }) => {
        if (a.x === b.x) geo.gaps.forEach((g, h) => Math.min(a.y, b.y) < g.bottom && Math.max(a.y, b.y) > g.top && crossed.add(h));
      });
      const spots = [...crossed].filter((h) => h > 0 && h < p.rows);
      let done = false;
      for (const more of [8, 16, 24, 34]) {
        for (const h of [spots[spots.length - 1], spots[0], ...spots.slice(1, -1)]) {
          if (h === undefined || done) continue;
          for (const edge of ["bottom", "top"] as const) {
            const trial: Room = { top: [...room.top], bottom: [...room.bottom] };
            trial[edge][h] = Math.max(trial[edge][h], more);
            const next = draw(trial);
            const placed = placeAll(next.geo, next.routes);
            if (placed[e] && placed.filter(Boolean).length > verbs.filter(Boolean).length) {
              Object.assign(room, trial);
              ({ geo, routes } = next);
              verbs = placed;
              done = true;
              break;
            }
          }
        }
        if (done) break;
      }
    }

    stretch(p, geo, room);
    ({ geo, routes } = draw(room));
    verbs = placeAll(geo, routes);

    const n = (v: number) => Math.round(v * 100) / 100;
    const box = (r: Rect) => ({ x: n(r.x), y: n(r.y), w: n(r.w), h: n(r.h) });
    const layout: DiagramLayout = {
      id: spec.id,
      width: Math.ceil(geo.width),
      height: Math.ceil(geo.height),
      nodes: Object.fromEntries(p.cards.map((c) => [c.id, { ...box(geo.cards.get(c.id)!), label: geo.cards.get(c.id)!.label, sub: geo.cards.get(c.id)!.sub }])),
      groups: Object.fromEntries([...geo.frames].map(([id, f]) => [id, { ...box(f), labelX: n(f.labelX), labelY: n(f.labelY) }])),
      edges: spec.edges.map((e, i) => {
        const v = verbs[i];
        return { from: e.from, to: e.to, points: routes[i].map((q) => ({ x: n(q.x), y: n(q.y) })), ...(v ? { labelAt: box(v.at), labelLines: v.lines } : {}) };
      }),
    };
    const problems = verify(spec, layout, measure);
    if (problems.length) throw new Error(`${spec.id}: ${problems.join("; ")}`);
    return {
      layout,
      crossings: countCrossings(layout),
      silent: spec.edges.filter((e, i) => e.label && !verbs[i]).map((e) => `${e.from} to ${e.to} ("${e.label}")`),
    };
  }
}

// ---------- the check of a finished drawing ----------

function countCrossings(l: DiagramLayout): number {
  let sum = 0;
  l.edges.forEach((e, i) =>
    l.edges.slice(i + 1).forEach((f) => {
      for (const p of pieces(e.points))
        for (const q of pieces(f.points)) {
          const flat = p.a.y === p.b.y;
          if (flat === (q.a.y === q.b.y)) continue;
          const [h, v] = flat ? [bar(p.a, p.b), bar(q.a, q.b)] : [bar(q.a, q.b), bar(p.a, p.b)];
          if (v.x > h.x && v.x < h.x + h.w && h.y > v.y && h.y < v.y + v.h) sum++;
        }
    }),
  );
  return sum;
}

/** Everything a reader would see as a mistake. Knows nothing of how the drawing was made. */
export function verify(spec: DiagramSpec, l: DiagramLayout, measure: Measure): string[] {
  const out: string[] = [];
  const cards = Object.entries(l.nodes);
  const frames = Object.entries(l.groups);
  const all = spec.groups.flatMap((g) => g.parts.map((node) => ({ node, group: g })));
  if (l.width > DIAGRAM_WIDTH) out.push(`${l.width} px wide, over ${DIAGRAM_WIDTH}`);
  const inside = (r: Rect, o: Rect) => r.x >= o.x - 0.01 && r.y >= o.y - 0.01 && r.x + r.w <= o.x + o.w + 0.01 && r.y + r.h <= o.y + o.h + 0.01;
  const sheet = { x: 0, y: 0, w: l.width, h: l.height };
  for (const [id, r] of [...cards, ...frames]) if (!inside(r, sheet)) out.push(`"${id}" leaves the drawing`);
  if (cards.length !== all.length) out.push(`${cards.length} of ${all.length} parts are drawn`);
  cards.forEach(([a, r], i) => cards.slice(i + 1).forEach(([b, s]) => cuts(grow(r, 4), s) && out.push(`"${a}" and "${b}" touch`)));
  frames.forEach(([a, r], i) => frames.slice(i + 1).forEach(([b, s]) => cuts(grow(r, 4), s) && out.push(`the frames "${a}" and "${b}" touch`)));
  for (const { node, group } of all) {
    const r = l.nodes[node.id];
    if (!r) continue;
    const f = l.groups[group.id];
    if (f && !inside(grow(r, 8), f)) out.push(`"${node.id}" is not inside of its frame`);
    for (const [id, o] of frames) if (id !== group.id && cuts(r, o)) out.push(`"${node.id}" stands in the frame "${id}"`);
    const pad = node.kind === "person" ? M.personPadX : M.padX;
    const width = (t: string, size: number, weight: number) => words(t).reduce((sum, w, i) => sum + measure(w, size, weight) + (i ? measure(" ", size, weight) : 0), 0);
    if (r.label.join(" ") !== node.label || r.sub.join(" ") !== (node.sub ?? "")) out.push(`"${node.id}" shows other words than the spec`);
    for (const t of r.label) if (width(t, M.label, M.labelWeight) > r.w - 2 * pad - M.icon - M.iconGap + 0.5) out.push(`the name of "${node.id}" is wider than its card`);
    for (const t of r.sub) if (width(t, M.sub, M.subWeight) > r.w - 2 * pad + 0.5) out.push(`the text of "${node.id}" is wider than its card`);
    if (2 * M.padY + r.label.length * M.labelLine + (r.sub.length ? M.subGap + r.sub.length * M.subLine : 0) > r.h + 0.5) out.push(`the text of "${node.id}" is higher than its card`);
  }
  const names = spec.groups.flatMap((g): [string, Rect][] => {
    const f = l.groups[g.id];
    if (!f) return [];
    const w = (g.step === undefined ? 0 : M.badge + M.badgeGap) + measure(g.short ?? g.label, M.group, M.groupWeight);
    const r = { x: f.labelX, y: f.labelY - M.badge / 2, w, h: M.badge };
    if (r.x + r.w > f.x + f.w - 6) out.push(`the name of the frame "${g.id}" is wider than the frame`);
    return [[g.id, r]];
  });
  const lines = l.edges.map((e) => ({ name: `the line from "${e.from}" to "${e.to}"`, e, runs: pieces(e.points) }));
  const onSide = (q: Point, r: Rect) => (Math.abs(q.y - r.y) < 0.02 || Math.abs(q.y - r.y - r.h) < 0.02 ? q.x > r.x + 8 && q.x < r.x + r.w - 8 : (Math.abs(q.x - r.x) < 0.02 || Math.abs(q.x - r.x - r.w) < 0.02) && q.y > r.y + 5 && q.y < r.y + r.h - 5);
  for (const { name, e, runs } of lines) {
    if (!onSide(e.points[0], l.nodes[e.from]) || !onSide(e.points[e.points.length - 1], l.nodes[e.to])) out.push(`${name} does not reach its cards`);
    for (const { a, b } of runs) {
      if (a.x !== b.x && a.y !== b.y) out.push(`${name} runs at an angle`);
      const run = bar(a, b);
      for (const [id, r] of cards) if (cuts(grow(run, 0.01), grow(r, -0.5))) out.push(`${name} runs through "${id}"`);
      for (const [id, r] of names) if (cuts(grow(run, 2), r)) out.push(`${name} runs through the name of the frame "${id}"`);
      for (const [id, f] of frames)
        for (const side of borders(f)) if ((run.w > 12 && side.h === 0 && Math.abs(run.y - side.y) < 4 && run.x < side.x + side.w && side.x < run.x + run.w) || (run.h > 12 && side.w === 0 && Math.abs(run.x - side.x) < 4 && run.y < side.y + side.h && side.y < run.y + run.h)) out.push(`${name} runs along the border of "${id}"`);
    }
    const [q, tip] = e.points.slice(-2);
    if (Math.abs(q.x - tip.x) + Math.abs(q.y - tip.y) < 14) out.push(`${name} has no room for its arrow`);
  }
  // Two lines may cross, but never lie on each other, touch at a corner or end in the same place.
  lines.forEach((p, i) =>
    lines.slice(i + 1).forEach((q) => {
      for (const a of p.runs)
        for (const b of q.runs) {
          const [ra, rb] = [bar(a.a, a.b), bar(b.a, b.b)];
          const parallel = (ra.w === 0) === (rb.w === 0);
          const endsOn = (run: { a: Point; b: Point }, other: Rect) => [run.a, run.b].some((c) => cuts(grow({ ...c, w: 0, h: 0 }, 4), grow(other, 0.01)));
          if (parallel ? cuts(grow(ra, 3.5), grow(rb, 3.5)) : cuts(grow(ra, 0.01), grow(rb, 0.01)) && (endsOn(a, rb) || endsOn(b, ra))) out.push(`${p.name} and ${q.name} lie on each other`);
        }
    }),
  );
  const verbs = l.edges.flatMap((e): [string, Rect][] => (e.labelAt ? [[`the verb "${e.labelLines!.join(" ")}" from "${e.from}" to "${e.to}"`, e.labelAt]] : []));
  for (const [name, r] of verbs) {
    if (!inside(r, sheet)) out.push(`${name} leaves the drawing`);
    for (const [id, c] of cards) if (cuts(r, c)) out.push(`${name} stands on "${id}"`);
    for (const [id, c] of names) if (cuts(r, c)) out.push(`${name} stands on the name of "${id}"`);
    for (const { name: line, runs } of lines) for (const { a, b } of runs) if (cuts(r, grow(bar(a, b), 1.5))) out.push(`${name} stands on ${line}`);
    for (const [id, f] of frames) for (const side of borders(f)) if (cuts(r, grow(side, 1))) out.push(`${name} stands on the border of "${id}"`);
  }
  verbs.forEach(([a, r], i) => verbs.slice(i + 1).forEach(([b, s]) => cuts(r, s) && out.push(`${a} and ${b} overlap`)));
  return [...new Set(out)];
}
