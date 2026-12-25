/**
 * Steady-state ripple of an interleaved multiphase buck converter in continuous conduction.
 *
 * Units: time in switching periods, current in Vin / (L * fsw), so one phase ripples by D * (1 - D) peak to peak.
 * Phase k switches k / N of a period after phase 0. Ideal parts and equal inductors: no losses, no current imbalance.
 */

const frac = (x: number) => x - Math.floor(x);

/** Peak-to-peak ripple of one phase. */
export const phaseRipple = (duty: number) => duty * (1 - duty);

/** Peak-to-peak ripple of the summed current of n phases. Zero whenever duty is a multiple of 1 / n. */
export function outputRipple(n: number, duty: number) {
  const m = Math.min(Math.floor(n * duty + 1e-9), n - 1);
  return Math.max(0, n * (duty - m / n) * ((m + 1) / n - duty));
}

/** Output ripple as a share of one phase's ripple: 1 for a single phase, 0 at full cancellation. */
export function rippleRatio(n: number, duty: number) {
  const one = phaseRipple(duty);
  return one > 0 ? outputRipple(n, duty) / one : 0;
}

/** Ripple current of one phase around its average, at time t. */
export function phaseCurrent(t: number, duty: number, shift = 0) {
  const x = frac(t - shift);
  const half = phaseRipple(duty) / 2;
  return x < duty ? -half + (1 - duty) * x : half - duty * (x - duty);
}

/** The summed ripple current of n phases at time t. */
export function outputCurrent(t: number, n: number, duty: number) {
  let sum = 0;
  for (let k = 0; k < n; k++) sum += phaseCurrent(t, duty, k / n);
  return sum;
}

export type Point = { t: number; i: number };

/** The corners of one phase's triangle wave from t = 0 to `periods`, with both ends added. */
export function phaseWave(duty: number, shift: number, periods: number): Point[] {
  const at = new Set<number>([0, periods]);
  for (let j = -1; j <= periods; j++) for (const c of [j + shift, j + shift + duty]) if (c > 0 && c < periods) at.add(c);
  return [...at].sort((a, b) => a - b).map((t) => ({ t, i: phaseCurrent(t, duty, shift) }));
}

/** The corners of the summed current: every corner of every phase. */
export function outputWave(n: number, duty: number, periods: number): Point[] {
  const at = new Set<number>([0, periods]);
  for (let k = 0; k < n; k++)
    for (let j = -1; j <= periods; j++)
      for (const c of [j + k / n, j + k / n + duty]) if (c > 0 && c < periods) at.add(Math.round(c * 1e9) / 1e9);
  return [...at].sort((a, b) => a - b).map((t) => ({ t, i: outputCurrent(t, n, duty) }));
}

/** Points of the output ripple ratio against duty cycle, for the cancellation curve. */
export function cancellationCurve(n: number, points = 200) {
  return Array.from({ length: points + 1 }, (_, i) => {
    const duty = 0.02 + (0.96 * i) / points;
    return { duty, ratio: rippleRatio(n, duty) };
  });
}
