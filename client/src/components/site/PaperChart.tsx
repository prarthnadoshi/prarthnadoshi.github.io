import { useRef, useState, type PointerEvent } from "react";
import type { Paper } from "@shared/content/model";
import { milesPerDay, segmentsByDistance } from "@shared/content/paper-data";
import { LineKey, ScreenHead } from "@/components/lab/kit";
import { useOpens } from "@/hooks/use-opens";
import { cn } from "@/lib/utils";

/** A bar chart in shares of its plot: x from 0 to 1 across, height from 0 to 1 up. */
interface Chart {
  title: string;
  /** What the arrow keys step through. */
  unit: string;
  bars: { x: number; width: number; height: number }[];
  /** A bar in words. */
  say: (i: number) => string;
  grid: { at: number; label: string }[];
  ticks: { at: number; label: string }[];
  /** A tick names the stretch that starts there, or the point itself. */
  names: "stretch" | "point";
  marks: { at: number; label: string; stroke: string }[];
}

const YEAR = 365;
const MOST_MILES = 23.5;
const day = (i: number) => new Date(Date.UTC(2021, 7, 1 + i)).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });

const miles: Chart = {
  title: "Million miles per day",
  unit: "Day",
  bars: milesPerDay.map((v, i) => ({ x: i / YEAR, width: 0.9 / YEAR, height: v / MOST_MILES })),
  say: (i) => `${day(i)}: ${milesPerDay[i] < 0.05 ? "no data" : `${milesPerDay[i].toFixed(1)} million miles`}`,
  grid: [5, 10, 15, 20].map((v) => ({ at: v / MOST_MILES, label: String(v) })),
  ticks: [
    { at: 0, label: "Aug 2021" },
    { at: 92 / YEAR, label: "Nov" },
    { at: 184 / YEAR, label: "Feb 2022" },
    { at: 273 / YEAR, label: "May" },
  ],
  names: "stretch",
  marks: [],
};

const MOST_SEGMENTS = 285000;
/** From a tenth of a meter to a hundred meters, on a log scale. */
const onLog = (power: number) => (power + 1) / 3;
const { start, step, count } = segmentsByDistance;
const meters = (power: number) => (10 ** power).toFixed(power < 0 ? 2 : 1);

const distance: Chart = {
  title: "Thousand road segments",
  unit: "Distance",
  bars: count.map((n, i) => ({ x: onLog(start + i * step), width: (0.9 * step) / 3, height: n / MOST_SEGMENTS })),
  say: (i) => `${meters(start + i * step)} to ${meters(start + (i + 1) * step)} m: ${Number(count[i].toPrecision(3)).toLocaleString("en-US")} segments`,
  grid: [100, 200].map((v) => ({ at: (v * 1000) / MOST_SEGMENTS, label: String(v) })),
  ticks: [-1, 0, 1, 2].map((p) => ({ at: onLog(p), label: `${10 ** p} m` })),
  names: "point",
  marks: [
    { at: onLog(Math.log10(2.54)), label: "Median, 2.5 m", stroke: "stroke-trace-warm" },
    { at: onLog(Math.log10(12)), label: "98% below 12 m", stroke: "stroke-screen-ink" },
  ],
};

const charts = { miles, distance };

const outline = (b: Chart["bars"][number]) => (b.height ? `M${(1000 * b.x).toFixed(2)} 100V${(100 * (1 - b.height)).toFixed(2)}h${(1000 * b.width).toFixed(2)}V100Z` : "");

/** A figure from a paper, drawn again from its numbers. The strip above it reads out the bar under the pointer. */
export function PaperChart({ figure }: { figure: Paper["figure"] }) {
  const chart = charts[figure.chart];
  const box = useRef<HTMLDivElement>(null);
  const on = useOpens(box);
  const [bar, setBar] = useState<number | null>(null);
  const tallest = chart.bars.reduce((best, b, i) => (b.height > chart.bars[best].height ? i : best), 0);

  const point = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const first = chart.bars[0].x;
    const pitch = (chart.bars[chart.bars.length - 1].x - first) / (chart.bars.length - 1);
    const i = Math.floor((x - first) / pitch);
    setBar(i >= 0 && i < chart.bars.length ? i : null);
  };

  return (
    <figure className="m-0">
      <div ref={box} className="screen" data-on={on}>
        <ScreenHead title={bar === null ? chart.title : chart.say(bar)}>
          {chart.marks.length > 0 && (
            <span className="flex flex-wrap gap-x-5">
              {chart.marks.map((m) => (
                <LineKey key={m.label} stroke={m.stroke} dashed>{m.label}</LineKey>
              ))}
            </span>
          )}
        </ScreenHead>
        <div className="ml-12 mr-5 md:mr-7">
          <div className="relative h-[230px] touch-pan-y focus-within:outline focus-within:outline-2 focus-within:outline-trace-1 sm:h-[270px]" onPointerMove={point} onPointerDown={point} onPointerLeave={() => setBar(null)}>
            {chart.grid.map((g) => (
              <div key={g.label} aria-hidden="true" className="absolute inset-x-0 border-t border-screen-line" style={{ bottom: `${100 * g.at}%` }}>
                <span className="tabular absolute right-full top-0 -translate-y-1/2 pr-2.5 text-small leading-none text-screen-quiet">{g.label}</span>
              </div>
            ))}
            {chart.ticks.map((t) => (
              <div key={t.label} aria-hidden="true" className="absolute inset-y-0 border-l border-screen-line" style={{ left: `${100 * t.at}%` }} />
            ))}
            <svg viewBox="0 0 1000 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" role="img" aria-label={figure.alt}>
              <path d={chart.bars.map(outline).join("")} className="fill-trace-1" />
              {bar !== null && <path d={outline(chart.bars[bar])} className="fill-trace-warm" />}
              {chart.marks.map((m) => (
                <path key={m.label} d={`M${(1000 * m.at).toFixed(1)} 100V0`} className={cn("fill-none", m.stroke)} strokeWidth={2} strokeDasharray="5 5" vectorEffect="non-scaling-stroke" />
              ))}
            </svg>
            {/* For the arrow keys and for screen readers. */}
            <input
              type="range"
              className="pointer-events-none absolute inset-0 opacity-0"
              aria-label={`${chart.unit} to read out`}
              min={0}
              max={chart.bars.length - 1}
              value={bar ?? tallest}
              aria-valuetext={chart.say(bar ?? tallest)}
              onChange={(e) => setBar(Number(e.target.value))}
              onFocus={() => setBar(tallest)}
              onBlur={() => setBar(null)}
            />
          </div>
          <div aria-hidden="true" className="relative h-9 border-t border-screen-line text-small text-screen-quiet">
            {chart.ticks.map((t) => (
              <span
                key={t.label}
                className="tabular absolute top-1.5 whitespace-nowrap"
                style={{ left: `${100 * t.at}%`, transform: chart.names === "stretch" ? undefined : `translateX(${t.at === 1 ? "-100%" : t.at === 0 ? "0" : "-50%"})` }}
              >
                {t.label}
              </span>
            ))}
          </div>
        </div>
      </div>
      <figcaption className="mt-3 max-w-text text-small text-quiet">{figure.caption}</figcaption>
    </figure>
  );
}
