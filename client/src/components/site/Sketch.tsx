import type { ReactNode } from "react";
import type { Area } from "@shared/content/model";
import { cn } from "@/lib/utils";
import "./sketch.css";

/**
 * A line drawing on squared paper, in the color of its field. Lines with `lead` are drawn as it comes into view, and
 * nodes lie on top. A `wide` one is drawn for a card over half the page.
 */
export function Sketch({ area, name, wide, children, className }: { area: Area; name?: string; wide?: boolean; children: ReactNode; className?: string }) {
  return (
    <div className={cn("sketch", className)} data-area={area}>
      {name && <p className="sketch-field text-small">{name}</p>}
      <svg viewBox={wide ? "0 0 1090 302" : "0 0 734 302"} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        {children}
      </svg>
    </div>
  );
}

/** Points where the lines of a drawing meet. */
export const nodes = (at: [number, number][], r = 8) => at.map(([x, y]) => <circle key={`${x} ${y}`} cx={x} cy={y} r={r} className="node" />);
