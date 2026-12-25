import { useDeferredValue, useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";
import { drive, matchNearest, matchViterbi, nodes, rightCount, roads, type Snap } from "@shared/lab/viterbi";
import { Button } from "@/components/ui/button";
import { Choice, Instrument, MapLabel, percent, Reading, Slider } from "./kit";

const W = 900;
/** The part of the map in view: from TOP, H tall. */
const TOP = 62;
const H = 376;
/** A height on the map, in percent of the part in view. */
const at = (y: number) => (100 * (y - TOP)) / H;
type Method = "nearest" | "viterbi";

/** Dots drawn as zero-length strokes, so they keep their size in pixels at any width. */
const dots = (ps: { x: number; y: number }[]) => ps.map((p) => `M${p.x.toFixed(1)} ${p.y.toFixed(1)}h.01`).join("");

/** GPS points on a small road network, matched point by point or with a hidden Markov model (shared/lab/viterbi.ts). */
export function MapMatch({ caption }: { caption?: React.ReactNode }) {
  const [noise, setNoise] = useState(20);
  const [seed, setSeed] = useState(4);
  const [method, setMethod] = useState<Method>("nearest");
  const n = useDeferredValue(noise);

  const run = useMemo(() => {
    const points = drive(n, 45, seed);
    const nearest = matchNearest(points);
    const viterbi = matchViterbi(points, n);
    return { points, nearest, viterbi, share: { nearest: rightCount(points, nearest) / points.length, viterbi: rightCount(points, viterbi) / points.length } };
  }, [n, seed]);

  const match: Snap[] = run[method];
  const right = match.filter((m, i) => m.road === run.points[i].truth);
  const wrong = match.filter((m, i) => m.road !== run.points[i].truth);

  return (
    <Instrument
      label="Live model of map matching"
      caption={caption}
      screen={
        <div className="relative">
          <svg viewBox={`0 ${TOP} ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={`A drive of ${run.points.length} GPS points along a highway, off at a ramp and down a street. Matched to the right road: ${percent(run.share.nearest)} by nearest road, ${percent(run.share.viterbi)} by the hidden Markov model.`}>
            {roads.map((r) => (
              <line key={r.id} x1={nodes[r.from][0]} y1={nodes[r.from][1]} x2={nodes[r.to][0]} y2={nodes[r.to][1]} className="stroke-screen-line" strokeWidth={r.name === "Highway" ? 15 : 9} strokeLinecap="round" />
            ))}
            <path d={run.points.map((p, i) => `M${p.x.toFixed(1)} ${p.y.toFixed(1)}L${match[i].x.toFixed(1)} ${match[i].y.toFixed(1)}`).join("")} className="stroke-screen-quiet" strokeOpacity={0.75} strokeWidth={1.25} vectorEffect="non-scaling-stroke" />
            <path d={dots(run.points)} className="stroke-trace-warm" strokeWidth={6} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            <path d={dots(right)} className="stroke-trace-1" strokeWidth={9} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            {/* Wrong matches are crosses as well as another color. */}
            <path d={wrong.map((p) => `M${(p.x - 8).toFixed(1)} ${(p.y - 8).toFixed(1)}l16 16m0 -16l-16 16`).join("")} className="stroke-trace-alert" strokeWidth={3} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          </svg>
          {/* Named where nobody drives: past the exit, and under the service road. */}
          <MapLabel x={98} y={at(202)} on="above" end>Highway</MapLabel>
          <MapLabel x={30} y={at(260)} on="below">Service road</MapLabel>
        </div>
      }
      readings={
        <>
          <Reading label="on the right road, nearest road">{percent(run.share.nearest)}</Reading>
          <Reading label="on the right road, hidden Markov model">{percent(run.share.viterbi)}</Reading>
        </>
      }
      legend={
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-small text-screen-quiet">
          <span className="inline-flex items-center gap-2"><span aria-hidden="true" className="h-2 w-2 rounded-full bg-trace-warm" />GPS point</span>
          <span className="inline-flex items-center gap-2"><span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-trace-1" />Right road</span>
          <span className="inline-flex items-center gap-2"><span aria-hidden="true" className="text-[1.05rem] font-bold leading-none text-trace-alert">×</span>Wrong road</span>
        </div>
      }
      controls={
        <>
          <Choice label="Show the match by" value={method} onChange={setMethod} options={[{ value: "nearest", label: "Nearest road" }, { value: "viterbi", label: "Hidden Markov model" }]} />
          <div className="flex flex-wrap items-start gap-4">
            <div className="min-w-[7.75rem] flex-1">
              <Slider label="GPS error" min={4} max={40} value={noise} onChange={setNoise} text={`${noise} m`} />
            </div>
            {/* As far down as the choices on the left: one line of text and a gap. */}
            <Button size="small" variant="outline" className="flex-none min-[360px]:mt-[2.2rem]" onClick={() => setSeed((s) => s + 1)}>
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              New drive
            </Button>
          </div>
        </>
      }
    />
  );
}
