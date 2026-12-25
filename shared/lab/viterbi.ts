import { normal } from "./random";

/**
 * Map matching with a hidden Markov model, after Newson and Krumm (2009), on a small made-up road network.
 * Hidden states are the roads near each GPS point. A road is likely when it is close to the point (emission) and when
 * the drive between two points is about as long as the straight line between them (transition). The Viterbi search
 * keeps the most likely path. Distances are in meters.
 */

export interface Road {
  id: string;
  name: string;
  from: string;
  to: string;
}

export const nodes: Record<string, [number, number]> = {
  w: [0, 210],
  r1: [170, 210],
  r2: [560, 210],
  e: [900, 210],
  sw: [0, 252],
  s1: [250, 252],
  s2: [650, 252],
  se: [900, 252],
  n1: [250, 100],
  n2: [650, 100],
  nw: [0, 100],
  ne: [900, 100],
  b1: [250, 400],
  b2: [650, 400],
  bw: [0, 400],
  be: [900, 400],
};

export const roads: Road[] = [
  { id: "h1", name: "Highway", from: "w", to: "r1" },
  { id: "h2", name: "Highway", from: "r1", to: "r2" },
  { id: "h3", name: "Highway", from: "r2", to: "e" },
  { id: "f1", name: "Service road", from: "sw", to: "s1" },
  { id: "f2", name: "Service road", from: "s1", to: "s2" },
  { id: "f3", name: "Service road", from: "s2", to: "se" },
  { id: "x2", name: "Exit ramp", from: "r2", to: "s2" },
  { id: "v3", name: "First Street", from: "s1", to: "b1" },
  { id: "v4", name: "Second Street", from: "s2", to: "b2" },
  { id: "t1", name: "North Avenue", from: "nw", to: "n1" },
  { id: "t2", name: "North Avenue", from: "n1", to: "n2" },
  { id: "t3", name: "North Avenue", from: "n2", to: "ne" },
  { id: "b1", name: "South Avenue", from: "bw", to: "b1" },
  { id: "b2", name: "South Avenue", from: "b1", to: "b2" },
  { id: "b3", name: "South Avenue", from: "b2", to: "be" },
];

/** The drive the simulation follows: along the highway, off at the ramp, down Second Street. */
export const trueRoute: string[] = ["h1", "h2", "x2", "v4", "b3"];

const byId = new Map(roads.map((r) => [r.id, r]));
const dist = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const roadLength = (r: Road) => dist(nodes[r.from], nodes[r.to]);

/** Shortest driving distance between every pair of junctions (Floyd and Warshall). */
const between = (() => {
  const names = Object.keys(nodes);
  const d = new Map<string, Map<string, number>>(names.map((a) => [a, new Map(names.map((b) => [b, a === b ? 0 : Infinity]))]));
  for (const r of roads) {
    d.get(r.from)!.set(r.to, roadLength(r));
    d.get(r.to)!.set(r.from, roadLength(r));
  }
  for (const k of names) for (const i of names) for (const j of names) {
    const via = d.get(i)!.get(k)! + d.get(k)!.get(j)!;
    if (via < d.get(i)!.get(j)!) d.get(i)!.set(j, via);
  }
  return d;
})();

export interface Snap {
  road: string;
  x: number;
  y: number;
  /** Meters from the road's "from" junction. */
  along: number;
  off: number;
}

/** The closest point of a road to a GPS point. */
export function snap(p: readonly [number, number], road: Road): Snap {
  const [ax, ay] = nodes[road.from];
  const [bx, by] = nodes[road.to];
  const len2 = (bx - ax) ** 2 + (by - ay) ** 2;
  const u = Math.max(0, Math.min(1, ((p[0] - ax) * (bx - ax) + (p[1] - ay) * (by - ay)) / len2));
  const x = ax + u * (bx - ax);
  const y = ay + u * (by - ay);
  return { road: road.id, x, y, along: u * Math.sqrt(len2), off: dist(p, [x, y]) };
}

/** Driving distance between two snapped points. */
export function driveDistance(a: Snap, b: Snap) {
  if (a.road === b.road) return Math.abs(a.along - b.along);
  const ra = byId.get(a.road)!;
  const rb = byId.get(b.road)!;
  let best = Infinity;
  for (const [ea, da] of [[ra.from, a.along], [ra.to, roadLength(ra) - a.along]] as const)
    for (const [eb, db] of [[rb.from, b.along], [rb.to, roadLength(rb) - b.along]] as const) best = Math.min(best, da + between.get(ea)!.get(eb)! + db);
  return best;
}

export interface GpsPoint {
  x: number;
  y: number;
  /** The road the car was really on. */
  truth: string;
}

/** GPS points along the true route, one every `spacing` meters, with normal error of `noise` meters on each axis. */
export function drive(noise: number, spacing = 45, seed = 11): GpsPoint[] {
  const g = normal(seed);
  const out: GpsPoint[] = [];
  // Points closer than this to the edge of the map are left out.
  const inside = (x: number) => x > 40 && x < 860;
  let carry = 20;
  let at: string | null = null;
  for (const id of trueRoute) {
    const r = byId.get(id)!;
    // Follow each road from the junction the car is at.
    const forward: boolean = at === null || r.from === at;
    const [sx, sy] = nodes[forward ? r.from : r.to];
    const [ex, ey] = nodes[forward ? r.to : r.from];
    const len = roadLength(r);
    let s = carry;
    for (; s <= len; s += spacing) {
      const x = sx + ((ex - sx) * s) / len;
      const y = sy + ((ey - sy) * s) / len;
      if (inside(x)) out.push({ x: x + noise * g(), y: y + noise * g(), truth: id });
    }
    carry = s - len;
    at = forward ? r.to : r.from;
  }
  return out;
}

/** Matches each point to its nearest road, one point at a time. */
export const matchNearest = (points: GpsPoint[]): Snap[] =>
  points.map((p) => roads.map((r) => snap([p.x, p.y], r)).reduce((a, b) => (b.off < a.off ? b : a)));

/** The longest detour that still costs more, in meters. Without a cap, two roads that never meet would rule out every path. */
const MAX_DETOUR = 2_000;

/** The most likely sequence of roads under the hidden Markov model. */
export function matchViterbi(points: GpsPoint[], sigma: number, beta = 20, radius = 140): Snap[] {
  const states = points.map((p) => {
    const near = roads.map((r) => snap([p.x, p.y], r)).sort((a, b) => a.off - b.off);
    return near.filter((s, i) => i < 2 || s.off <= radius);
  });
  const emit = (s: Snap) => -0.5 * (s.off / sigma) ** 2;
  let score = states[0].map(emit);
  const back: number[][] = [];
  for (let t = 1; t < points.length; t++) {
    const line = dist([points[t - 1].x, points[t - 1].y], [points[t].x, points[t].y]);
    const from: number[] = [];
    const next = states[t].map((s, j) => {
      let best = -Infinity;
      states[t - 1].forEach((q, i) => {
        const v = score[i] - Math.min(MAX_DETOUR, Math.abs(driveDistance(q, s) - line)) / beta;
        if (v > best) {
          best = v;
          from[j] = i;
        }
      });
      return best + emit(s);
    });
    back.push(from);
    score = next;
  }
  let j = score.indexOf(Math.max(...score));
  const path = [states[points.length - 1][j]];
  for (let t = points.length - 2; t >= 0; t--) {
    j = back[t][j];
    path.unshift(states[t][j]);
  }
  return path;
}

/** Points matched to the road the car was really on. */
export const rightCount = (points: GpsPoint[], match: Snap[]) => match.filter((m, i) => m.road === points[i].truth).length;
