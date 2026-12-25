import { useId, useRef, type ReactNode } from "react";
import { useOpens } from "@/hooks/use-opens";
import { cn } from "@/lib/utils";

/**
 * The instrument every live model is drawn on: a dark screen with a graticule, a row of readings under it and the
 * controls below. One look for all of them, on the home page, the lab page and inside project pages. The screen writes
 * itself from left to right when it first comes into view (".screen[data-on]" in index.css).
 */
export function Instrument({ label, screen, readings, legend, controls, caption, className }: { label: string; screen: ReactNode; readings?: ReactNode; legend?: ReactNode; controls?: ReactNode; caption?: ReactNode; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const on = useOpens(box);
  return (
    <figure className={cn("m-0", className)} aria-label={label}>
      <div ref={box} className="overflow-hidden rounded-xl border border-screen-line bg-sheet text-ink">
        <div className="screen rounded-none" data-on={on}>
          {screen}
          {readings && (
            <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-4 border-t border-screen-line px-5 py-5 md:px-7">
              <dl className={cn("grid w-full grid-flow-row-dense grid-cols-2 gap-x-6 gap-y-5 xl:flex xl:w-auto xl:flex-wrap xl:gap-x-12", legend && "sm:w-auto sm:gap-x-12")}>{readings}</dl>
              {legend}
            </div>
          )}
        </div>
        {controls && <div className="grid gap-x-10 gap-y-5 bg-sheet px-5 py-6 sm:grid-cols-2 md:px-7">{controls}</div>}
      </div>
      {caption && <figcaption className="mt-4 max-w-text text-small text-quiet">{caption}</figcaption>}
    </figure>
  );
}

/** One reading: a value and what it measures. A wide one takes a full row on phones. */
export function Reading({ label, children, wide }: { label: string; children: ReactNode; wide?: boolean }) {
  return (
    <div className={cn("flex min-w-0 flex-col-reverse justify-end", wide && "col-span-2 sm:col-span-1")}>
      <dt className="mt-1 text-small leading-snug text-screen-quiet">{label}</dt>
      <dd className="tabular text-[1.625rem] font-semibold leading-none text-screen-ink md:text-[1.875rem]">{children}</dd>
    </div>
  );
}

export function Slider({ label, value, min, max, step = 1, onChange, text }: { label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void; text: string }) {
  const id = useId();
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="font-semibold">
          {label}
        </label>
        <output htmlFor={id} className="tabular whitespace-nowrap font-semibold">
          {text}
        </output>
      </div>
      <input id={id} type="range" className="slider mt-1" min={min} max={max} step={step} value={value} aria-valuetext={text} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  );
}

/** A small set of options, as radio buttons drawn as one control. */
export function Choice<T extends string | number>({ label, options, value, onChange, className }: { label: string; options: { value: T; label: string }[]; value: T; onChange: (v: T) => void; className?: string }) {
  const name = useId();
  // Single figures share one row evenly, so none of them ends up alone below the others on a narrow phone.
  const figures = options.every((o) => o.label.length < 3);
  return (
    <fieldset className={cn("min-w-0", className)}>
      <legend className="font-semibold">{label}</legend>
      <div className={cn("mt-2 flex gap-2", figures ? "max-w-xs" : "flex-wrap")}>
        {options.map((o) => (
          <label key={String(o.value)} className={cn("relative cursor-pointer", figures && "min-w-0 flex-1")}>
            <input type="radio" name={name} className="peer absolute inset-0 h-full w-full cursor-pointer opacity-0" checked={o.value === value} onChange={() => onChange(o.value)} />
            <span className={cn("inline-flex min-h-[2.5rem] items-center justify-center rounded-md border border-ink/40 bg-sheet text-[1rem] font-medium text-ink transition-colors duration-150 peer-checked:border-accent peer-checked:bg-accent peer-checked:text-accent-on peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus", figures ? "w-full" : "min-w-[2.5rem] px-3.5")}>
              {o.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** The strip above a chart: what it shows and what its lines are, so that no name has to stand on the data. */
export function ScreenHead({ title, children }: { title?: string; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-0.5 border-b border-screen-line px-5 py-2 text-small md:px-7">
      {title && <span>{title}</span>}
      {children}
    </div>
  );
}

/** A line of a chart and its name. */
export function LineKey({ stroke, dashed, children }: { stroke: string; dashed?: boolean; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap">
      <svg aria-hidden="true" viewBox="0 0 20 4" className="h-1 w-5 flex-none">
        <path d="M0 2H20" className={cn("fill-none", stroke)} strokeWidth={dashed ? 2 : 3} strokeDasharray={dashed ? "5 2.5" : undefined} />
      </svg>
      {children}
    </span>
  );
}

/** A name on a map, in percent of it. It stands on its point or hangs below it, and keeps that distance at any width. */
export function MapLabel({ x, y, on, end, children }: { x: number; y: number; on: "above" | "below"; end?: boolean; children: ReactNode }) {
  return (
    <span
      className="absolute whitespace-nowrap text-small leading-snug text-screen-ink"
      style={{ left: `${x}%`, top: `${y}%`, transform: `translate(${end ? "-100%" : "0"}, ${on === "above" ? "calc(-100% - 3px)" : "3px"})` }}
    >
      {children}
    </span>
  );
}

export const percent = (x: number, digits = 0) => `${(100 * x).toFixed(digits)}%`;

/** An SVG path through points. */
export const line = (points: { x: number; y: number }[]) => points.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join("");
