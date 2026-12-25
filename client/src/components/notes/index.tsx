import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { FigureId, PostPart } from "@shared/content/model";
import { useOpens } from "@/hooks/use-opens";
import { cn } from "@/lib/utils";
import { CleanNote, RecordNote, RunsNote } from "./AgentNotes";
import { InterleaveNote } from "./InterleaveNote";
import { BusbarNote, StagesNote } from "./PowerNotes";
import { RippleNote } from "./RippleNote";
import { CalibrationNote, ThresholdNote } from "./ScoreNotes";
import { TraceNote } from "./TraceNote";
import { TripsNote } from "./TripsNote";
import "./notes.css";

const drawings: Record<FigureId, (props: { scene: never }) => JSX.Element> = {
  record: RecordNote,
  runs: RunsNote,
  clean: CleanNote,
  trips: TripsNote,
  interleave: InterleaveNote,
  trace: TraceNote,
  calibration: CalibrationNote,
  threshold: ThresholdNote,
  busbar: BusbarNote,
  stages: StagesNote,
  ripple: RippleNote,
};
const never = () => () => {};

/**
 * The live drawing of one part of a post. With `from`, it starts there and moves to its scene once it can be seen:
 * at once when scrolling has brought it up, or when a phone reaches it.
 */
export function NoteFigure({ of, className }: { of: PostPart; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const open = useOpens(box);
  // False while the page takes over the prerendered HTML, true for a drawing that comes up later.
  const later = useSyncExternalStore(never, () => true, () => false);
  const [first, setFirst] = useState(later);
  useEffect(() => setFirst(false), []);
  const Drawing = drawings[of.figure];
  return (
    <div ref={box} className={cn("note", className)}>
      <Drawing scene={(first || !open ? { ...of.scene, ...of.from } : of.scene) as never} />
    </div>
  );
}
