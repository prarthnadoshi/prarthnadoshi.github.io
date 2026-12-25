import { useDeferredValue, useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";
import { balancedLine, diagnose, readVoltage, ripples, type Diagnosis } from "@shared/lab/drift";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Choice, Instrument, percent, Reading, ScreenHead, Slider } from "./kit";

/** The change in ripple drawn at the edge of the compass, and the height of the line chart, on one scale. */
const EDGE = 0.7;
const stroke = ["stroke-trace-1", "stroke-trace-2", "stroke-trace-3", "stroke-trace-4"];
/** Where phases 1 to 4 sit on the compass: up, right, down, left. */
const spoke = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
];
const signed = (x: number) => `${x > 0.0005 ? "+" : x < -0.0005 ? "−" : ""}${Math.abs(100 * x).toFixed(0)}%`;
/** Certainty needed before a phase is named. */
const SURE = 0.95;

function verdict({ drifted, chances, best, change }: Diagnosis) {
  if (!drifted) return "All four match";
  if (chances[best] >= SURE) return `Phase ${best + 1} ${change < 0 ? "down" : "up"}`;
  const other = (best + 2) % 4;
  return change < 0 ? `Phase ${best + 1} down or ${other + 1} up` : `Phase ${other + 1} down or ${best + 1} up`;
}

/** Names the phase of a four-phase buck converter whose inductor has changed, from its output voltage (shared/lab/drift.ts). */
export function DriftFinder({ caption }: { caption?: React.ReactNode }) {
  const [phase, setPhase] = useState(2);
  const [change, setChange] = useState(-20);
  const [duty, setDuty] = useState(12);
  const [noise, setNoise] = useState(40);
  const [seed, setSeed] = useState(7);
  const at = useDeferredValue(useMemo(() => ({ phase, change, duty, noise, seed }), [phase, change, duty, noise, seed]));

  const run = useMemo(() => {
    const d = at.duty / 100;
    const readings = readVoltage(ripples(at.phase - 1, at.change / 100), d, at.noise / 100, at.seed);
    return { ...diagnose(readings, d, at.noise / 100), balanced: balancedLine(d) };
  }, [at]);

  const said = verdict(run);
  const height = (v: number) => Math.min(97, (100 * v) / EDGE);
  const x = (100 * run.needle[0]) / EDGE;
  const y = (-100 * run.needle[1]) / EDGE;
  // 95% of the noise falls inside this circle.
  const ring = Math.max(2.5, (100 * 2.45 * run.spread) / EDGE);

  const end = (k: number, className: string) => (
    <p className={cn("text-center text-small leading-snug", className)}>
      <span className="block font-semibold text-trace-1">Phase {k + 1}</span>
      {/* Kept in place but unseen while nothing has drifted, because there is no phase to name. */}
      <span className={cn("tabular block", !run.drifted && "invisible", k === run.best ? "font-bold text-screen-ink" : "text-screen-quiet")}>{percent(run.chances[k])}</span>
    </p>
  );

  return (
    <Instrument
      label="Live model of a drifting phase"
      caption={caption}
      screen={
        <div className="grid md:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]">
          <div className="flex flex-col">
            <ScreenHead title="Lines in the output voltage" />
            <div className="graticule relative min-h-[210px] flex-1 sm:min-h-[260px]">
              <svg viewBox="0 0 400 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" role="img" aria-label={`Lines in the output voltage. At the switching frequency: ${percent(run.lines[0])} of the line one phase alone would leave. At four times that frequency: ${percent(run.lines[3])}.`}>
                {run.lines.map((v, i) => (
                  <path key={i} d={`M${50 + 100 * i} 100V${(100 - height(v)).toFixed(2)}`} className="trace stroke-trace-1" style={{ strokeWidth: 9 }} strokeLinecap="butt" />
                ))}
                <path d={`M325 ${(100 - height(run.balanced)).toFixed(2)}H375`} className="trace stroke-screen-quiet" style={{ strokeWidth: 2 }} strokeDasharray="5 5" />
              </svg>
            </div>
            <div className="border-t border-screen-line pb-3 pt-2 text-small text-screen-quiet">
              <div className="grid grid-cols-4 text-center">
                {["1×", "2×", "3×", "4×"].map((t) => (
                  <span key={t} className="tabular">{t}</span>
                ))}
              </div>
              <p className="mt-0.5 text-center">the switching frequency</p>
            </div>
          </div>
          <div className="grid grid-cols-[4.25rem_minmax(0,1fr)_4.25rem] items-center gap-x-1 border-t border-screen-line px-3 py-5 md:border-l md:border-t-0">
            {end(0, "col-start-2")}
            {end(3, "col-start-1 row-start-2")}
            <svg viewBox="-106 -106 212 212" className="col-start-2 row-start-2 mx-auto my-2 block w-full max-w-[15rem]" role="img" aria-label={`Compass of the four phases. ${said}.${run.drifted ? ` Chances: ${run.chances.map((c, k) => `phase ${k + 1} ${percent(c)}`).join(", ")}.` : ""}`}>
              <circle r={100} className="fill-none stroke-screen-line" strokeWidth={1.5} />
              <circle r={50} className="fill-none stroke-screen-line" strokeWidth={1.5} />
              {spoke.map(([sx, sy], k) => (
                <line key={k} x1={0} y1={0} x2={100 * sx} y2={100 * sy} className={stroke[k]} strokeWidth={2.5} strokeOpacity={0.75} />
              ))}
              <line x1={0} y1={0} x2={x} y2={y} className="stroke-trace-warm" strokeWidth={5} strokeLinecap="round" />
              <circle cx={x} cy={y} r={ring} className="fill-trace-warm stroke-trace-warm" fillOpacity={0.24} strokeWidth={1.5} />
            </svg>
            {end(1, "col-start-3 row-start-2")}
            {end(2, "col-start-2 row-start-3")}
          </div>
        </div>
      }
      readings={
        <>
          <Reading label="inductance, from the voltage alone" wide>{said}</Reading>
          <Reading label="size of the change, 95% interval if the phase is right" wide>
            {run.drifted ? `${signed(run.interval[0])} to ${signed(run.interval[1])}` : "Too small to see"}
          </Reading>
          <Reading label="chance of the likeliest phase">{run.drifted ? percent(run.chances[run.best]) : "None named"}</Reading>
          <Reading label="fall it catches half the time">{percent(run.half)}</Reading>
        </>
      }
      controls={
        <>
          <Choice label="Phase that drifts" value={phase} onChange={setPhase} options={[1, 2, 3, 4].map((n) => ({ value: n, label: String(n) }))} />
          <Slider label="Change in its inductance" min={-40} max={40} value={change} onChange={setChange} text={change === 0 ? "none" : signed(change / 100)} />
          <Slider label="Duty cycle" min={8} max={92} value={duty} onChange={setDuty} text={`${duty}% on`} />
          <div className="flex flex-wrap items-end gap-4">
            <div className="min-w-[14rem] flex-1">
              <Slider label="Noise" min={5} max={100} step={5} value={noise} onChange={setNoise} text={`${noise}% of a ripple`} />
            </div>
            <Button size="small" variant="outline" className="flex-none" onClick={() => setSeed((s) => s + 1)}>
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Read again
            </Button>
          </div>
        </>
      }
    />
  );
}
