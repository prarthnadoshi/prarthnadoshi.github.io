import { useMemo, useState } from "react";
import { Pause, Play } from "lucide-react";
import { useOnScreen } from "@/hooks/use-on-screen";
import { cancellationCurve, outputWave, phaseWave, rippleRatio, type Point } from "@shared/lab/buck";
import { Choice, Instrument, line, LineKey, percent, Reading, ScreenHead, Slider } from "./kit";

/** Switching periods visible at once; the drawn wave is one period longer, so the sweep can loop. */
const SHOWN = 3;
const W = 1000;
const H = 400;
const SCALE = 640;
/** Center lines of the phases and of their sum. The largest ripple reaches 80 to either side, so a band between them stays free. */
const EACH = 92;
const SUM = 312;
const strokes = ["stroke-trace-1", "stroke-trace-2", "stroke-trace-3", "stroke-trace-4"];

const toPath = (wave: Point[], mid: number) => line(wave.map((p) => ({ x: (p.t / SHOWN) * W, y: mid - p.i * SCALE })));

/**
 * A multiphase buck converter's inductor currents, computed from shared/lab/buck.ts: each phase at the top, their sum
 * at the bottom on the same scale. The home page shows the short version; the lab adds more phases and the curve.
 */
export function BuckScope({ full = false, caption }: { full?: boolean; caption?: React.ReactNode }) {
  const [duty, setDuty] = useState(30);
  const [phases, setPhases] = useState(4);
  const [paused, setPaused] = useState(false);
  const [scope, onScreen] = useOnScreen<SVGSVGElement>();
  const d = duty / 100;

  const waves = useMemo(
    () => ({
      each: Array.from({ length: phases }, (_, k) => toPath(phaseWave(d, k / phases, SHOWN + 1), EACH)),
      sum: toPath(outputWave(phases, d, SHOWN + 1), SUM),
    }),
    [d, phases],
  );
  const ratio = rippleRatio(phases, d);

  return (
    <Instrument
      label="Live model of a multiphase buck converter"
      caption={caption}
      screen={
        <>
          <div className="flex h-12 items-center justify-between border-b border-screen-line pl-5 pr-2 text-small md:pl-7 md:pr-4">
            <span>{phases === 1 ? "Current in one phase" : "Current in each phase"}</span>
            <button type="button" onClick={() => setPaused((p) => !p)} className="inline-flex h-10 items-center gap-2 rounded-md px-3 font-semibold hover:bg-screen-line">
              {paused ? <Play className="h-4 w-4" aria-hidden="true" /> : <Pause className="h-4 w-4" aria-hidden="true" />}
              {paused ? "Run" : "Pause"}
            </button>
          </div>
          <div className="graticule relative h-[240px] sm:h-[290px] lg:h-[330px]">
          <svg ref={scope} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full" role="img" aria-label={`Ripple currents of ${phases} ${phases === 1 ? "phase" : "phases"} at a duty cycle of ${duty}%. ${percent(ratio)} of one phase's ripple is left in the sum.`}>
            <g className="sweep" data-paused={paused || !onScreen} style={{ "--sweep": `${-W / SHOWN}px` } as React.CSSProperties}>
              {waves.each.map((p, k) => (
                <path key={k} d={p} className={`trace ${strokes[k] ?? "stroke-screen-quiet"}`} strokeOpacity={k < 4 ? 1 : 0.75} />
              ))}
              <path d={waves.sum} className="trace stroke-trace-warm" style={{ strokeWidth: 3.5 }} />
            </g>
          </svg>
            <span className="absolute left-5 -translate-y-1/2 bg-screen pr-2 text-small leading-snug md:left-7" style={{ top: `${(50 * (EACH + SUM)) / H}%` }}>
              {phases === 1 ? "Output, with nothing to cancel it" : "All of them added up"}
            </span>
          </div>
        </>
      }
      readings={
        <>
          <Reading label="of one phase’s ripple reaches the output">{percent(ratio)}</Reading>
          <Reading label="output ripple frequency, against one switch">{phases}×</Reading>
          {full && <Reading wide label="duty cycles where the ripple cancels fully">{phases === 1 ? "None" : Array.from({ length: phases - 1 }, (_, i) => percent((i + 1) / phases, phases === 8 ? 1 : 0)).slice(0, 3).join(", ") + (phases > 4 ? " and on" : "")}</Reading>}
        </>
      }
      controls={
        <>
          <Slider label="Duty cycle" min={8} max={92} value={duty} onChange={setDuty} text={`${duty}% on`} />
          <Choice label="Phases" value={phases} onChange={setPhases} options={(full ? [1, 2, 3, 4, 6, 8] : [1, 2, 4]).map((n) => ({ value: n, label: String(n) }))} />
        </>
      }
    />
  );
}

/** How much ripple is left at every duty cycle, for one, two and four phases. */
export function CancellationCurve() {
  const curves = useMemo(
    () =>
      ([
        [1, "stroke-trace-1"],
        [2, "stroke-trace-3"],
        [4, "stroke-trace-warm"],
      ] as const).map(([n, stroke]) => ({ n, stroke, d: line(cancellationCurve(n).map((p) => ({ x: p.duty * W, y: 24 + (1 - p.ratio) * 340 }))) })),
    [],
  );
  return (
    <figure className="m-0" aria-label="Ripple left at the output against duty cycle">
      <div className="screen">
        <ScreenHead>
          <span className="flex flex-wrap gap-x-6">
            {curves.map((c) => (
              <LineKey key={c.n} stroke={c.stroke}>{c.n === 1 ? "1 phase" : `${c.n} phases`}</LineKey>
            ))}
          </span>
        </ScreenHead>
        <div className="graticule relative h-[230px] sm:h-[270px]">
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full" role="img" aria-label="With one phase all the ripple is left at every duty cycle. With two phases it falls to zero at 50%. With four phases it falls to zero at 25%, 50% and 75%.">
            {curves.map((c) => (
              <path key={c.n} d={c.d} className={`trace ${c.stroke}`} />
            ))}
          </svg>
        </div>
        <div className="flex justify-between border-t border-screen-line px-4 py-2 text-small text-screen-quiet">
          <span>0% on</span>
          <span>Duty cycle</span>
          <span>100% on</span>
        </div>
      </div>
      <figcaption className="mt-3 max-w-text text-small text-quiet">Share of one phase’s ripple left at the output. The curve touches zero wherever the phases line up to cancel.</figcaption>
    </figure>
  );
}
