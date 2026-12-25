import { useMemo, useState } from "react";
import { useOnScreen } from "@/hooks/use-on-screen";
import { phaseRipple, phaseWave, type Point } from "@shared/lab/buck";
import { startsOf, sumOf, swing } from "@shared/lab/notes";
import { Choice, Instrument, line, percent, Reading, Slider } from "@/components/lab/kit";
import { MovingHead, useSettings } from "./kit";

/** Three periods are visible at once; the drawn wave is one period longer, so that it can loop. */
const SHOWN = 3;
const W = 1000;
const strokes = ["stroke-trace-1", "stroke-trace-2", "stroke-trace-3", "stroke-trace-4"];
const toPath = (wave: Point[], mid: number) => line(wave.map((p) => ({ x: (p.t / SHOWN) * W, y: mid - p.i * 640 })));
/** The curve reaches from no ripple at the bottom to 1.3 times the ripple of one phase at the top. */
const height = (ratio: number) => 100 - Math.min(1, ratio / 1.3) * 100;

/** The currents of a buck converter's phases, their sum, and what is left of the ripple at every duty cycle. */
export function InterleaveNote({ scene }: { scene: { phases: number; duty: number; late: number } }) {
  const [{ phases, duty, late }, change] = useSettings(scene, ["duty", "late"]);
  const [paused, setPaused] = useState(false);
  const [scope, onScreen] = useOnScreen<SVGSVGElement>();
  const d = duty / 100;
  const off = phases > 1 && late > 0;

  const starts = useMemo(() => startsOf(phases, late), [phases, late]);
  const curve = useMemo(() => line(Array.from({ length: 85 }, (_, i) => (8 + i) / 100).map((x) => ({ x: x * W, y: height(swing(sumOf(starts, x, 1)) / phaseRipple(x)) }))), [starts]);
  const sum = sumOf(starts, d, SHOWN + 1);
  const ratio = swing(sum) / phaseRipple(d);

  return (
    <Instrument
      label="Live model of an interleaved buck converter"
      caption="Computed for ideal parts and equal coils."
      screen={
        <>
          <MovingHead paused={paused} onPause={setPaused}>
            {phases === 1 ? "Current in one coil" : "Current in each coil"}
          </MovingHead>
          <div className="graticule relative h-[210px] sm:h-[240px] lg:h-[clamp(170px,25svh,300px)]">
            <svg ref={scope} viewBox={`0 0 ${W} 400`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full" role="img" aria-label={`Ripple currents of ${phases} ${phases === 1 ? "phase" : "phases"} at a duty cycle of ${duty}%. ${percent(ratio)} of one phase’s ripple is left in the sum.`}>
              <g className="sweep" data-paused={paused || !onScreen} style={{ "--sweep": `${-W / SHOWN}px` } as React.CSSProperties}>
                {starts.map((s, k) => (
                  <path key={k} d={toPath(phaseWave(d, s, SHOWN + 1), 92)} className={`trace ${off && k === 1 ? "stroke-trace-alert" : (strokes[k] ?? "stroke-screen-quiet")}`} />
                ))}
                <path d={toPath(sum, 312)} className="trace stroke-trace-warm" style={{ strokeWidth: 3.5 }} />
              </g>
            </svg>
            <span className="absolute left-5 top-1/2 -translate-y-1/2 bg-screen pr-2 text-small leading-snug md:left-7">{phases === 1 ? "The output" : "All of them added up"}</span>
          </div>
          <div className="border-t border-screen-line px-5 pb-3 pt-2 md:px-7">
            <p className="text-small">Ripple left at every duty cycle</p>
            <div className="relative mt-2 h-12 border-b border-screen-line">
              <svg viewBox={`0 0 ${W} 100`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
                <path d={curve} className="trace stroke-trace-warm" />
              </svg>
              <span className="absolute h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-screen bg-screen-ink outline outline-2 outline-screen-ink" style={{ left: `${duty}%`, top: `${height(ratio)}%` }} />
            </div>
          </div>
        </>
      }
      readings={
        <>
          <Reading label="of one coil’s ripple is left">{percent(ratio)}</Reading>
          <Reading label={phases === 1 || off ? "ripple in every cycle" : "ripples in every cycle"}>{off ? 1 : phases}</Reading>
        </>
      }
      controls={
        <>
          <Choice label="Phases" value={phases} onChange={(v) => change({ phases: v })} options={[1, 2, 3, 4, 6].map((n) => ({ value: n, label: String(n) }))} />
          <Slider label="Duty cycle" min={8} max={92} value={duty} onChange={(v) => change({ duty: v })} text={`${duty}% on`} />
          <div className="sm:col-span-2">
            <Slider label="The second phase is late by" min={0} max={45} value={late} onChange={(v) => change({ late: v })} text={`${late}°`} />
          </div>
        </>
      }
    />
  );
}
