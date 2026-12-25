import { outputCurrent, phaseCurrent, type Point } from "./buck";
import { normal, uniform } from "./random";

/*
 * The arithmetic behind the drawings beside the posts (client/src/components/notes). Pure functions with fixed seeds, so
 * that the server, the browser and tests/lab.test.ts all see the same picture.
 */

/** The numbers from 0 to n - 1 in a random order that stays the same. */
export function shuffled(n: number, seed: number) {
  const u = uniform(seed);
  const order = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(u() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

/* ---- What an AI agent has to prove ---- */

/** Tasks tried several times each. The draws stay the same, so a better agent only repairs runs and breaks none. */
export function triesOf(tasks: number, tries: number, once: number, seed = 412): boolean[][] {
  const u = uniform(seed);
  const draws = Array.from({ length: tasks * 8 }, u);
  return Array.from({ length: tasks }, (_, t) => Array.from({ length: tries }, (_, k) => draws[t * 8 + k] < once));
}

/** The chance that every one of `tries` independent tries succeeds. */
export const everyTime = (once: number, tries: number) => once ** tries;

/** The largest failure rate that n runs without a failure cannot rule out, at 95% confidence. About 3 / n. */
export const stillPossible = (n: number) => 1 - 0.05 ** (1 / n);

/* ---- From GPS points to whole trips ---- */

type Spot = [x: number, y: number];

/** One morning of errands, as the drives between two stops: minutes on the road, and the way on a map of 620 by 300. */
const drives: { minutes: number; way: Spot[] }[] = [
  { minutes: 6, way: [[60, 238], [60, 168], [150, 168]] },
  { minutes: 5, way: [[150, 168], [150, 92], [232, 92]] },
  { minutes: 4, way: [[232, 92], [300, 92], [300, 52], [352, 52]] },
  { minutes: 7, way: [[352, 52], [352, 128], [436, 128]] },
  { minutes: 9, way: [[436, 128], [520, 128], [520, 66], [560, 66]] },
  { minutes: 16, way: [[560, 66], [560, 208], [430, 208], [430, 254], [78, 254], [78, 238]] },
];

/** The stops between them. A driver would call only three of the five the end of a trip. */
export const stops: { name: string; minutes: number; reason: boolean; at: Spot }[] = [
  { name: "Traffic light", minutes: 1.5, reason: false, at: [150, 168] },
  { name: "Rail crossing", minutes: 4, reason: false, at: [232, 92] },
  { name: "School", minutes: 6, reason: true, at: [352, 52] },
  { name: "Gas station", minutes: 9, reason: true, at: [436, 128] },
  { name: "Shop", minutes: 32, reason: true, at: [560, 66] },
];

const between = (a: Spot, b: Spot) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const lengthOf = (way: Spot[]) => way.slice(1).reduce((sum, p, i) => sum + between(way[i], p), 0);

function along(way: Spot[], share: number): Spot {
  let left = share * lengthOf(way);
  for (let i = 1; i < way.length; i++) {
    const d = between(way[i - 1], way[i]);
    if (left <= d) return [way[i - 1][0] + ((way[i][0] - way[i - 1][0]) * left) / d, way[i - 1][1] + ((way[i][1] - way[i - 1][1]) * left) / d];
    left -= d;
  }
  return way[way.length - 1];
}

/** Each drive with its place in time, in minutes from the start. */
export const legs = drives.map((d, i) => {
  const from = drives.slice(0, i).reduce((sum, e, k) => sum + e.minutes + stops[k].minutes, 0);
  return { from, to: from + d.minutes, miles: lengthOf(d.way) / 100 };
});

/** A position every 20 seconds while the car moves, and the drive it belongs to. */
export const fixes = drives.flatMap((d, leg) => Array.from({ length: d.minutes * 3 }, (_, i) => ({ leg, at: along(d.way, (i + 0.5) / (d.minutes * 3)) })));

/** The place of every position in three files, in the order in which they happened to arrive. */
export const arrival = shuffled(fixes.length, 4);

/** The way of each drive, as an SVG path. */
export const ways = drives.map((d) => `M${d.way.map((p) => p.join(" ")).join("L")}`);

/** Which trip each drive belongs to, if a stop of `limit` minutes or more ends a trip. */
export function tripsOf(limit: number): number[] {
  let trip = 0;
  return drives.map((_, i) => (i > 0 && stops[i - 1].minutes >= limit ? ++trip : trip));
}

/* ---- Why interleave a buck converter? ---- */

/** Start of each phase in the period, with the second one late by some degrees. */
export const startsOf = (phases: number, late: number) => Array.from({ length: phases }, (_, k) => k / phases + (k === 1 ? late / 360 : 0));

/** The corners of the summed current of phases that start at the given times. */
export function sumOf(starts: number[], duty: number, periods: number): Point[] {
  const at = new Set<number>([0, periods]);
  for (const s of starts) for (let j = -2; j <= periods; j++) for (const c of [j + s, j + s + duty]) if (c > 0 && c < periods) at.add(Math.round(c * 1e9) / 1e9);
  return [...at].sort((a, b) => a - b).map((t) => ({ t, i: starts.reduce((sum, s) => sum + phaseCurrent(t, duty, s), 0) }));
}

export const swing = (wave: Point[]) => Math.max(...wave.map((p) => p.i)) - Math.min(...wave.map((p) => p.i));

/* ---- What should 90% confidence mean? ---- */

const logistic = (x: number) => 1 / (1 + Math.exp(-x));

/** Answers of a simulated model: the evidence behind each, and a draw that decides whether it was right. */
const answers = (() => {
  const g = normal(21);
  const u = uniform(22);
  return Array.from({ length: 6000 }, () => ({ evidence: Math.abs(1.15 + g()), draw: u() }));
})();

export interface Group {
  /** Mean confidence the model stated, and the share it got right. */
  said: number;
  right: number;
  n: number;
}

/**
 * Ten groups of confidence from 50% to 100%. The model counts its evidence twice, so a temperature of 2 puts that right.
 * In a new room half of the evidence is worth nothing, and the same temperature promises too much again.
 */
export function calibration(temperature: number, newRoom: boolean) {
  const sums = Array.from({ length: 10 }, () => ({ said: 0, right: 0, n: 0 }));
  for (const a of answers) {
    const said = logistic((2 * a.evidence) / temperature);
    const g = sums[Math.min(9, Math.floor((said - 0.5) * 20))];
    g.said += said;
    g.right += a.draw < logistic(a.evidence * (newRoom ? 0.5 : 1)) ? 1 : 0;
    g.n++;
  }
  const total = answers.length;
  const groups: Group[] = sums.map((g) => ({ said: g.n ? g.said / g.n : 0, right: g.n ? g.right / g.n : 0, n: g.n }));
  return {
    groups,
    said: sums.reduce((s, g) => s + g.said, 0) / total,
    right: sums.reduce((s, g) => s + g.right, 0) / total,
    /** Expected calibration error over the ten groups. */
    error: groups.reduce((s, g) => s + (g.n / total) * Math.abs(g.said - g.right), 0),
  };
}

/** The probability from which acting costs less than waiting, when a miss costs `miss` times a false alarm. */
export const actFrom = (miss: number) => 1 / (1 + miss);

/** Cases with a calibrated probability each, and what turned out to be true: most are clear, some are not. */
export const cases = (() => {
  const g = normal(31);
  // Of many draws, one that stays within half a case of the averages in costAt, so that counting the dots agrees with them.
  const u = uniform(1136);
  return Array.from({ length: 200 }, (_, i) => logistic((i % 5 ? -2.1 : 1.9) + 1.5 * g()))
    .sort((a, b) => a - b)
    .map((p) => ({ p, is: u() < p }));
})();

/** Expected cost of 100 cases at a limit, in false alarms, and what it is made of. */
export function costAt(limit: number, miss: number) {
  let alarms = 0;
  let misses = 0;
  for (const { p } of cases) p >= limit ? (alarms += 1 - p) : (misses += p);
  const share = 100 / cases.length;
  return { alarms: alarms * share, misses: misses * share, cost: (alarms + misses * miss) * share };
}

/* ---- Why AI data centers are moving to 800 volts ---- */

export const amperes = (kilowatts: number, volts: number) => (1000 * kilowatts) / volts;
/** Copper for a current, in square millimeters, at 2 amperes for each. */
export const copperFor = (amps: number) => amps / 2;
/** Loss in the same copper against 800 volts. */
export const lossAgainst800 = (volts: number) => (800 / volts) ** 2;

/** The way from the grid to the chip: the voltage after each conversion. */
export const conversions = {
  "54": ["13.8 kV", "415 V", "415 V", "54 V", "12 V", "0.8 V"],
  "800": ["13.8 kV", "800 V", "6 V", "0.8 V"],
};

/* ---- Can a model hear a converter age? ---- */

/** Two converters of the same kind with different output capacitors: resistance when new in ohms, capacitance in farads. */
const units = { first: { r: 0.03, c: 1000e-6 }, next: { r: 0.014, c: 1500e-6 } };
export type Unit = keyof typeof units;
export type Rule = "fixed" | "temperature" | "own";
const RIPPLE_AMPS = 2;
const HERTZ = 100e3;
const DUTY = 0.4;

/** Resistance of an electrolytic capacitor against 20 degrees: about twice as high at freezing point, a little lower in the heat. */
export const cold = (celsius: number) => (celsius < 20 ? 10 ** ((20 - celsius) / 60) : 1 - 0.006 * (celsius - 20));

/** Peak-to-peak output ripple in millivolts. At 100% wear the resistance has doubled and a fifth of the capacitance is gone. */
export function rippleOf(unit: Unit, wear: number, celsius: number) {
  const { r, c } = units[unit];
  return 1000 * (RIPPLE_AMPS * r * (1 + wear / 100) * cold(celsius) + RIPPLE_AMPS / (8 * HERTZ * c * (1 - (0.2 * wear) / 100)));
}

/** The ripple from which each rule calls the capacitor worn: half way between new and worn, as far as the rule knows. */
export function limitOf(rule: Rule, unit: Unit, celsius: number) {
  const half = (u: Unit, t: number) => rippleOf(u, 50, t);
  return rule === "fixed" ? half("first", 20) : rule === "temperature" ? half("first", celsius) : half(unit, celsius);
}

/** The shape of the ripple over some periods, between -0.5 and 0.5. The resistance sets nearly all of it. */
export const rippleShape = (periods: number): Point[] => {
  const top = outputCurrent(DUTY, 1, DUTY);
  const corners = Array.from({ length: periods }, (_, k) => [k, k + DUTY]).flat();
  return [...corners, periods].map((t) => ({ t, i: outputCurrent(t % 1, 1, DUTY) / (2 * top) }));
};
