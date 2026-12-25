import { normal } from "./random";

/**
 * A rolling bearing with a fault on its outer ring. Each ball that passes the fault strikes it and makes the housing
 * ring at its natural frequency. In the plain spectrum that energy sits near the ringing frequency; the spectrum of
 * the signal's envelope shows how often the strikes happen, which names the faulty part.
 */

export const SAMPLE_RATE = 25_600;
export const SAMPLES = 16_384;
/** Shaft speed of 1,797 rpm. */
export const SHAFT_HZ = 1797 / 60;
/** Geometry of a 6205 deep-groove ball bearing: 9 balls, 7.94 mm balls on a 39.04 mm pitch circle, no contact angle. */
export const BALLS = 9;
export const BALL_TO_PITCH = 7.94 / 39.04;
export const RING_HZ = 2_600;
const RING_DECAY = 900;
/** The band the vibration library uses for bearings. */
export const BAND: [number, number] = [1_000, 4_000];

/** How often a ball passes a point on the outer ring. */
export const outerRaceHz = (shaftHz = SHAFT_HZ) => (BALLS / 2) * shaftHz * (1 - BALL_TO_PITCH);

/**
 * Simulated acceleration: weak shaft tones, noise and, with a fault, a decaying ring at every strike. The scale is the
 * height of a strike, so noise = 0.4 means noise with an RMS of 40% of that height.
 */
export function vibration(fault: number, noise: number, seed = 7): Float64Array {
  const g = normal(seed);
  const x = new Float64Array(SAMPLES);
  for (let i = 0; i < SAMPLES; i++) {
    const t = i / SAMPLE_RATE;
    x[i] = 0.08 * Math.sin(2 * Math.PI * SHAFT_HZ * t) + 0.04 * Math.sin(2 * Math.PI * 2 * SHAFT_HZ * t + 0.6) + noise * g();
  }
  if (fault > 0) {
    const period = 1 / outerRaceHz();
    const tail = Math.ceil((7 / RING_DECAY) * SAMPLE_RATE);
    for (let t0 = 0.3 * period; t0 * SAMPLE_RATE < SAMPLES; t0 += period * (1 + 0.006 * g())) {
      const first = Math.ceil(t0 * SAMPLE_RATE);
      for (let i = first; i < Math.min(SAMPLES, first + tail); i++) {
        const dt = i / SAMPLE_RATE - t0;
        x[i] += fault * Math.exp(-RING_DECAY * dt) * Math.sin(2 * Math.PI * RING_HZ * dt);
      }
    }
  }
  return x;
}

/** In-place radix-2 fast Fourier transform. The inverse divides by the length. */
export function fft(re: Float64Array, im: Float64Array, inverse = false) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      [re[i], re[j]] = [re[j], re[i]];
      [im[i], im[j]] = [im[j], im[i]];
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const a = ((inverse ? 2 : -2) * Math.PI) / len;
    const wr = Math.cos(a);
    const wi = Math.sin(a);
    for (let s = 0; s < n; s += len) {
      let cr = 1;
      let ci = 0;
      for (let k = 0; k < len / 2; k++) {
        const p = s + k;
        const q = p + len / 2;
        const tr = re[q] * cr - im[q] * ci;
        const ti = re[q] * ci + im[q] * cr;
        re[q] = re[p] - tr;
        im[q] = im[p] - ti;
        re[p] += tr;
        im[p] += ti;
        [cr, ci] = [cr * wr - ci * wi, cr * wi + ci * wr];
      }
    }
  }
  if (inverse)
    for (let i = 0; i < n; i++) {
      re[i] /= n;
      im[i] /= n;
    }
}

export const HZ_PER_BIN = SAMPLE_RATE / SAMPLES;

/** Amplitude spectrum with a Hann window. */
export function spectrum(x: Float64Array): Float64Array {
  const n = x.length;
  let mean = 0;
  for (const v of x) mean += v / n;
  const re = Float64Array.from(x, (v, i) => (v - mean) * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (n - 1))));
  const im = new Float64Array(n);
  fft(re, im);
  // Two sides, and the window's average of one half: a sine of amplitude 1 reads as 1.
  return Float64Array.from({ length: n / 2 }, (_, k) => (4 / n) * Math.hypot(re[k], im[k]));
}

/** Envelope of the signal inside a frequency band: keep positive frequencies in the band, then take the magnitude. */
export function envelope(x: Float64Array, [lo, hi] = BAND): Float64Array {
  const n = x.length;
  const re = Float64Array.from(x);
  const im = new Float64Array(n);
  fft(re, im);
  for (let k = 0; k < n; k++) {
    const hz = k * HZ_PER_BIN;
    const keep = k <= n / 2 && hz >= lo && hz <= hi ? 2 : 0;
    re[k] *= keep;
    im[k] *= keep;
  }
  fft(re, im, true);
  return Float64Array.from({ length: n }, (_, i) => Math.hypot(re[i], im[i]));
}

/** Time features a condition-monitoring model learns from. */
export function features(x: Float64Array) {
  const n = x.length;
  let mean = 0;
  for (const v of x) mean += v / n;
  let m2 = 0;
  let m4 = 0;
  let peak = 0;
  for (const v of x) {
    const d = v - mean;
    m2 += (d * d) / n;
    m4 += (d * d * d * d) / n;
    peak = Math.max(peak, Math.abs(d));
  }
  const rms = Math.sqrt(m2);
  return { rms, crest: peak / rms, kurtosis: m4 / (m2 * m2) };
}

/** A line this many times above the background counts as a fault. */
export const FAULT_RATIO = 4;

/** Height of the envelope line at the fault frequency against the typical level around it. */
export function faultLine(env: Float64Array) {
  const s = spectrum(env);
  const f = outerRaceHz();
  const near = (hz: number, w: number) => {
    let best = 0;
    for (let k = Math.floor((hz - w) / HZ_PER_BIN); k <= Math.ceil((hz + w) / HZ_PER_BIN); k++) best = Math.max(best, s[k] ?? 0);
    return best;
  };
  const floor = Array.from(s.slice(Math.round(40 / HZ_PER_BIN), Math.round(420 / HZ_PER_BIN))).sort((a, b) => a - b);
  const median = floor[Math.floor(floor.length / 2)];
  return { spectrum: s, line: near(f, 3), ratio: median > 0 ? near(f, 3) / median : 0 };
}
