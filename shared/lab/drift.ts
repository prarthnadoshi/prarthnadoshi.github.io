import { normal } from "./random";

/**
 * Which phase of a four-phase buck converter is drifting, read from the output voltage alone.
 *
 * Phase k switches k / 4 of a period after phase 1. At the switching frequency the four ripples point in four
 * directions, a quarter turn apart, and cancel when the inductors match. When one inductance changes, the line that
 * comes back points at that phase if the inductance fell, and away from it if it rose. The line at twice the switching
 * frequency tells the two cases apart, except at a duty cycle of 50%, where it vanishes for every phase.
 *
 * Units: time in switching periods, voltage in Vin / (L * C * fsw^2). Ideal parts: an ideal output capacitor, no
 * resistance, and the same duty cycle in every phase.
 */
export const PHASES = 4;
/** Readings of the output voltage in each switching period, and the number of periods averaged. */
export const READINGS = 16;
export const PERIODS = 64;

const TAU = 2 * Math.PI;
type Complex = readonly [re: number, im: number];

/** Output voltage ripple caused by one phase with the design inductance, around its average. */
export function phaseVoltage(t: number, duty: number) {
  const x = t - Math.floor(t);
  const half = (duty * (1 - duty)) / 2;
  const start = -(duty * (1 - duty) * (1 - 2 * duty)) / 12;
  if (x < duty) return start - half * x + ((1 - duty) * x * x) / 2;
  const y = x - duty;
  return start + half * y - (duty * y * y) / 2;
}

/** Peak to peak of the same ripple. */
export const phaseVoltageRipple = (duty: number) => (duty * (1 - duty)) / 8;

/** The line of that ripple at h times the switching frequency, as an amplitude and an angle. */
export function phaseLine(duty: number, h: number): Complex {
  const a = (-4 * Math.sin(Math.PI * h * duty)) / (TAU * h) ** 3;
  return [a * Math.cos(Math.PI * h * duty), -a * Math.sin(Math.PI * h * duty)];
}

/** Ripple of each phase against the design, when the inductance of one phase changes by a share such as -0.2. */
export const ripples = (phase: number, change: number) => Array.from({ length: PHASES }, (_, k) => (k === phase ? 1 / (1 + change) : 1));

/**
 * One period of output voltage readings, averaged over many periods. The noise is the standard deviation of a single
 * reading, as a share of one phase's ripple.
 */
export function readVoltage(ripple: number[], duty: number, noise: number, seed = 1) {
  const g = normal(seed);
  const sd = (noise * phaseVoltageRipple(duty)) / Math.sqrt(PERIODS);
  return Array.from({ length: READINGS }, (_, n) => ripple.reduce((v, r, k) => v + r * phaseVoltage(n / READINGS - k / PHASES, duty), sd * g()));
}

/** The line of the readings at h times the switching frequency. */
export function lineAt(readings: number[], h: number): Complex {
  let re = 0;
  let im = 0;
  readings.forEach((v, n) => {
    const a = (TAU * h * n) / readings.length;
    re += v * Math.cos(a);
    im -= v * Math.sin(a);
  });
  return [(2 * re) / readings.length, (2 * im) / readings.length];
}

/** a times the conjugate of b. */
const against = ([a, b]: Complex, [c, d]: Complex): Complex => [a * c + b * d, b * c - a * d];
const size2 = ([a, b]: Complex) => a * a + b * b;

export interface Diagnosis {
  /** Tip of the needle: x toward phase 2, y toward phase 1, as a change in ripple. */
  needle: [x: number, y: number];
  /** Standard error of the needle on each axis. */
  spread: number;
  /** Height of the lines at 1 to 4 times the switching frequency, as shares of one phase's first line. */
  lines: number[];
  /** Chance that each phase is the one that changed, given that one did. */
  chances: number[];
  /** The likeliest phase, from 0. */
  best: number;
  /** Change in inductance of the likeliest phase, and its 95% interval. */
  change: number;
  interval: [number, number];
  /** Whether the readings rule out four equal phases. */
  drifted: boolean;
  /** The fall in inductance that these readings tell from none in half of all tries. */
  half: number;
}

/** Evidence needed before calling a drift. Four equal phases pass it less than once in a thousand tries. */
const EVIDENCE = 14;
const toInductance = (ripple: number) => 1 / Math.max(0.05, 1 + ripple) - 1;

/** Fits a change in one phase to the first two lines by least squares, and compares the four phases. */
export function diagnose(readings: number[], duty: number, noise: number): Diagnosis {
  // Noise variance of a line on each axis, after averaging.
  const s2 = (2 / READINGS) * ((noise * phaseVoltageRipple(duty)) ** 2 / PERIODS);
  const u1 = phaseLine(duty, 1);
  const u2 = phaseLine(duty, 2);
  const w1 = size2(u1) / s2;
  const w2 = size2(u2) / s2;
  // Both lines turned to the angle of phase 1, times their weights.
  const [a, minusB] = against(lineAt(readings, 1), u1).map((v) => v / s2);
  const b = -minusB;
  const c = against(lineAt(readings, 2), u2)[0] / s2;
  // Phases 1 and 3 share an axis and phases 2 and 4 the other. The second line has the opposite sign on the two axes.
  const fits = [a + c, b - c, -a + c, -b - c].map((n) => n / (w1 + w2));
  const support = fits.map((f) => f * f * (w1 + w2));
  const top = Math.max(...support);
  const weights = support.map((s) => Math.exp((s - top) / 2));
  const total = weights.reduce((x, y) => x + y, 0);
  const best = support.indexOf(top);
  const error = 1 / Math.sqrt(w1 + w2);
  const [lo, hi] = [toInductance(fits[best] + 1.96 * error), toInductance(fits[best] - 1.96 * error)];
  const unit = Math.sqrt(size2(u1));
  return {
    needle: [b / w1, a / w1],
    spread: 1 / Math.sqrt(w1),
    lines: [1, 2, 3, 4].map((h) => Math.sqrt(size2(lineAt(readings, h))) / unit),
    chances: weights.map((w) => w / total),
    best,
    change: toInductance(fits[best]),
    interval: [lo, hi],
    drifted: top > EVIDENCE,
    half: -toInductance(Math.sqrt(EVIDENCE) * error),
  };
}

/** The one line that four equal phases leave, at four times the switching frequency, on the same scale as `lines`. */
export const balancedLine = (duty: number) => (PHASES * Math.sqrt(size2(phaseLine(duty, 4)))) / Math.sqrt(size2(phaseLine(duty, 1)));
