import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Build } from "./play";

/** A drawing: its finished picture and how it plays. */
export interface Scene {
  draw: () => ReactNode;
  play: Build;
}

const W = 48;
const H = 30;
const share = (v: number, of: number) => `${+((100 * v) / of).toFixed(3)}%`;

/** A place on the drawing, in its units. Sizes follow the frame. */
export const at = (x: number, y: number, w?: number, h?: number): CSSProperties => ({
  left: share(x, W),
  top: share(y, H),
  ...(w !== undefined && { width: share(w, W) }),
  ...(h !== undefined && { height: share(h, H) }),
});

type BoxProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & { x: number; y: number; w?: number; h?: number; a?: string; children?: ReactNode };

/** Anything set at a place: a panel, a line of text, a button. `a` is its name for the player. */
export function B({ x, y, w, h, a, className, style, ...rest }: BoxProps) {
  return <div className={cn("v-b", className)} data-a={a} style={{ ...at(x, y, w, h), ...style }} {...rest} />;
}

/** A round thing at its center. It stays round in a wide frame. */
export function Dot({ d, className, style, ...rest }: Omit<BoxProps, "w" | "h"> & { d: number }) {
  return <B {...rest} className={cn("v-dot", className)} style={{ "--d": d, ...style } as CSSProperties} />;
}

/** Lines and shapes, ten times finer than the units: 480 by 300. They stretch with the frame; .v-true keeps a shape as it is. */
export const Svg = ({ children, a }: { children: ReactNode; a?: string }) => (
  <svg className="v-svg" viewBox="0 0 480 300" preserveAspectRatio="none" data-a={a} focusable="false">
    {children}
  </svg>
);

export type P = [x: number, y: number];
export const path = (points: P[]) => points.map(([x, y], i) => `${i ? "L" : "M"}${+x.toFixed(1)} ${+y.toFixed(1)}`).join("");

/** A mark that something passed or was refused: an icon, never a color alone. */
export const Mark = ({ ok = true, className }: { ok?: boolean; className?: string }) =>
  ok ? <Check className={cn("v-mark tx k1", className)} strokeWidth={3} /> : <X className={cn("v-mark tx ka", className)} strokeWidth={3} />;

/** The pointer of a mouse, drawn at the point it points to. `gone`: the finished picture has none. */
export const Cursor = ({ x, y, a = "cursor", gone = false }: { x: number; y: number; a?: string; gone?: boolean }) => (
  <div className="v-b v-cursor" data-a={a} style={{ ...at(x, y), ...(gone && { opacity: 0 }) }}>
    <svg viewBox="0 0 20 24" focusable="false">
      <path d="M2 1.5v18.2l4.7-4.3 3.1 7 3.3-1.5-3-6.8h6.5z" fill="#fff" stroke="#15171c" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  </div>
);

/** The same numbers on every visit: a drawing must look alike on the server and in the browser. */
export function dice(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}
