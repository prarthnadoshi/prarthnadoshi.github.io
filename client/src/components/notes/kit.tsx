import { useEffect, useRef, useState, type ReactNode } from "react";
import { Pause, Play } from "lucide-react";
import { motionAllowed } from "@/lib/motion";

export type Settings = Record<string, number | string>;

/**
 * What a drawing is set to. The part of the text being read sets it, and the reader can change it at any time. The
 * numbers in `gliding` move to their new value, everything else changes at once.
 */
export function useSettings<S extends Settings>(scene: S, gliding: (keyof S)[] = []) {
  const [now, setNow] = useState(scene);
  const latest = useRef(now);
  latest.current = now;
  const frame = useRef(0);
  const shown = useRef(JSON.stringify(scene));
  const next = JSON.stringify(scene);
  useEffect(() => {
    if (shown.current === next) return;
    shown.current = next;
    if (!gliding.length || !motionAllowed()) return setNow(scene);
    const from = latest.current;
    let start = 0;
    const step = (t: number) => {
      start ||= t;
      const x = Math.min(1, (t - start) / 800);
      const eased = 1 - (1 - x) ** 3;
      setNow({ ...scene, ...Object.fromEntries(gliding.map((k) => [k, Math.round(Number(from[k]) + (Number(scene[k]) - Number(from[k])) * eased)])) });
      if (x < 1) frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  }, [next]);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  const change = (some: Partial<S>) => {
    cancelAnimationFrame(frame.current);
    setNow((n) => ({ ...n, ...some }));
  };
  return [now, change] as const;
}

/** The strip above a drawing that keeps moving: what it shows, and the button that stops it. */
export function MovingHead({ children, paused, onPause }: { children: ReactNode; paused: boolean; onPause: (paused: boolean) => void }) {
  const Icon = paused ? Play : Pause;
  return (
    <div className="flex h-12 items-center justify-between border-b border-screen-line pl-5 pr-2 text-small md:pl-7 md:pr-4">
      <span>{children}</span>
      <button type="button" onClick={() => onPause(!paused)} className="inline-flex h-10 items-center gap-2 rounded-md px-3 font-semibold hover:bg-screen-line">
        <Icon className="h-4 w-4" aria-hidden="true" />
        {paused ? "Run" : "Pause"}
      </button>
    </div>
  );
}
