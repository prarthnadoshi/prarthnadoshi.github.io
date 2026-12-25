import { useDeferredValue, useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";
import { detectionChance, drawSample, histogram, interval, resampleGains, verdict, type Verdict } from "@shared/lab/bootstrap";
import { Button } from "@/components/ui/button";
import { Instrument, percent, Reading, Slider } from "./kit";

const RESAMPLES = 4000;
const OLD = 0.72;
const LO = -0.16;
const HI = 0.34;

const words: Record<Verdict, string> = { ship: "Ship it", wait: "Not proven yet", stop: "Do not ship" };
const points = (x: number) => `${x > 0 ? "+" : x < 0 ? "−" : ""}${Math.abs(100 * x).toFixed(1)}`;

/** Two versions of an assistant answer the same questions; resampling shows whether the gain could be luck. */
export function ShipIt({ caption }: { caption?: React.ReactNode }) {
  const [n, setN] = useState(100);
  const [gain, setGain] = useState(5);
  const [seed, setSeed] = useState(4);
  const dn = useDeferredValue(n);
  const dg = useDeferredValue(gain);

  const run = useMemo(() => {
    const sample = drawSample(dn, OLD, dg / 100, seed);
    const gains = resampleGains(sample, RESAMPLES, seed + 101);
    const ci = interval(gains);
    // Bins as wide as whole questions, so a small test does not leave false gaps between bars.
    const width = Math.max(1, Math.ceil(0.01 * dn)) / dn;
    const from = -(Math.ceil(-LO / width) + 0.5) * width;
    const bins = Math.ceil((HI - from) / width);
    const counts = histogram(gains, from, from + bins * width, bins);
    return { sample, ci, verdict: verdict(ci), counts, from, width, max: Math.max(...counts), chance: detectionChance(dn, OLD, dg / 100) };
  }, [dn, dg, seed]);

  const x = (g: number) => (100 * (g - LO)) / (HI - LO);

  return (
    <Instrument
      label="Live model of a release decision"
      caption={caption}
      screen={
        <div className="px-5 pt-5 md:px-7">
          <p className="text-small text-screen-quiet">Gain of the new version, resampled {RESAMPLES.toLocaleString("en-US")} times</p>
          <div className="relative mt-3 h-[190px] sm:h-[230px]" role="img" aria-label={`Resampled gains. The middle 95% runs from ${points(run.ci[0])} to ${points(run.ci[1])} points. ${words[run.verdict]}.`}>
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
              <rect x={x(run.ci[0])} width={Math.max(0.3, x(run.ci[1]) - x(run.ci[0]))} y={0} height={100} className="fill-screen-line" />
              {run.counts.map((c, i) => {
                const g = run.from + (i + 0.5) * run.width;
                const left = x(run.from + i * run.width);
                const w = (100 * run.width) / (HI - LO);
                return c > 0 && left > -w ? <rect key={i} x={left + w * 0.09} width={w * 0.82} y={100 - (92 * c) / run.max} height={(92 * c) / run.max} className={g > 0.0001 ? "fill-trace-2" : "fill-trace-warm"} /> : null;
              })}
              <line x1={x(0)} x2={x(0)} y1={0} y2={100} className="stroke-screen-ink" strokeWidth={2} vectorEffect="non-scaling-stroke" />
            </svg>
          </div>
          <div aria-hidden="true" className="relative h-9 border-t border-screen-line text-small text-screen-quiet">
            {[-0.1, 0, 0.1, 0.2, 0.3].map((g) => (
              <span key={g} className="tabular absolute top-1.5 -translate-x-1/2 whitespace-nowrap" style={{ left: `${x(g)}%` }}>
                {g === 0 ? "No gain" : `${points(g).replace(".0", "")}`}
              </span>
            ))}
          </div>
        </div>
      }
      readings={
        <>
          <Reading label="decision" wide>{words[run.verdict]}</Reading>
          <Reading label="points gained in this test">{points(run.sample.gain)}</Reading>
          <Reading label="95% interval, in points" wide>
            {points(run.ci[0])} to {points(run.ci[1])}
          </Reading>
          <Reading label="chance a test this size proves the gain">{percent(run.chance)}</Reading>
        </>
      }
      controls={
        <>
          <Slider label="Questions in the test" min={40} max={600} step={10} value={n} onChange={setN} text={String(n)} />
          <div className="flex flex-wrap items-end gap-4">
            <div className="min-w-[8.75rem] flex-1">
              <Slider label="True gain" min={0} max={20} value={gain} onChange={setGain} text={gain === 1 ? "1 point" : `${gain} points`} />
            </div>
            <Button size="small" variant="outline" className="flex-none" onClick={() => setSeed((s) => s + 1)}>
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Test again
            </Button>
          </div>
        </>
      }
    />
  );
}
