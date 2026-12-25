import { uniform } from "./random";

/**
 * Should a new version of an AI product ship? Both versions answer the same test questions, so the comparison is
 * paired, question by question. Resampling the questions shows how much of the measured gain could be luck.
 */

export interface PairedSample {
  n: number;
  /** Questions only the new version got right. */
  gained: number;
  /** Questions only the old version got right. */
  lost: number;
  both: number;
  oldRight: number;
  newRight: number;
  /** Share right with the new version minus share right with the old one. */
  gain: number;
}

/** Probabilities of the four outcomes, for an old accuracy, a true gain and the share of questions the change breaks. */
export function outcomeRates(oldAccuracy: number, trueGain: number, broken = 0.03) {
  const lost = Math.min(broken, oldAccuracy);
  const gained = Math.min(Math.max(0, trueGain + lost), 1 - oldAccuracy);
  return { gained, lost, both: oldAccuracy - lost, neither: 1 - oldAccuracy - gained };
}

/** Simulates one run of the test set. */
export function drawSample(n: number, oldAccuracy: number, trueGain: number, seed: number): PairedSample {
  const r = outcomeRates(oldAccuracy, trueGain);
  const u = uniform(seed);
  let gained = 0;
  let lost = 0;
  let both = 0;
  for (let i = 0; i < n; i++) {
    const x = u();
    if (x < r.gained) gained++;
    else if (x < r.gained + r.lost) lost++;
    else if (x < r.gained + r.lost + r.both) both++;
  }
  return { n, gained, lost, both, oldRight: both + lost, newRight: both + gained, gain: (gained - lost) / n };
}

/** Gains from resampling the questions with replacement, sorted from low to high. */
export function resampleGains(s: PairedSample, resamples: number, seed: number): Float64Array {
  const u = uniform(seed);
  const out = new Float64Array(resamples);
  const a = s.gained / s.n;
  const b = a + s.lost / s.n;
  for (let r = 0; r < resamples; r++) {
    let d = 0;
    for (let i = 0; i < s.n; i++) {
      const x = u();
      if (x < a) d++;
      else if (x < b) d--;
    }
    out[r] = d / s.n;
  }
  return out.sort();
}

/** The middle 95% of the resampled gains. */
export function interval(sorted: Float64Array, level = 0.95): [number, number] {
  const tail = (1 - level) / 2;
  const at = (q: number) => sorted[Math.min(sorted.length - 1, Math.max(0, Math.round(q * (sorted.length - 1))))];
  return [at(tail), at(1 - tail)];
}

export type Verdict = "ship" | "wait" | "stop";

/** Ship only when the whole interval is above zero; stop when it is all below. */
export const verdict = ([lo, hi]: [number, number]): Verdict => (lo > 0 ? "ship" : hi < 0 ? "stop" : "wait");

/** Counts of the resampled gains in equal bins. */
export function histogram(sorted: Float64Array, lo: number, hi: number, bins: number) {
  const counts = new Array<number>(bins).fill(0);
  for (const g of sorted) {
    const b = Math.floor(((g - lo) / (hi - lo)) * bins);
    if (b >= 0 && b < bins) counts[b]++;
  }
  return counts;
}

/** Standard normal cumulative distribution (Abramowitz and Stegun 26.2.17). */
export function normalCdf(z: number) {
  const x = Math.abs(z);
  const t = 1 / (1 + 0.2316419 * x);
  const p = (Math.exp((-x * x) / 2) / Math.sqrt(2 * Math.PI)) * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return z >= 0 ? 1 - p : p;
}

/** Chance that a test of n questions shows a clear gain when the true gain is trueGain (normal approximation). */
export function detectionChance(n: number, oldAccuracy: number, trueGain: number) {
  const r = outcomeRates(oldAccuracy, trueGain);
  const d = r.gained - r.lost;
  const se = Math.sqrt((r.gained + r.lost - d * d) / n);
  return se > 0 ? normalCdf(d / se - 1.96) : 0;
}
