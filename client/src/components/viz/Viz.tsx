import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { visuals } from "@shared/content/visuals";
import { usePrefs } from "@/app/providers";
import { cn } from "@/lib/utils";
import { scenes } from "./scenes";
import "./viz.css";

/**
 * What a project does, drawn and moving. Every project has its own drawing (scenes/), in one frame with its name and a
 * pause button. Screen readers get the description instead of the parts. At the top of a page a sentence under it says
 * whether the data is measured, simulated or made up.
 */
interface Props {
  slug: string;
  /** At the top of the project's own page: the drawing in a list turns into this one. */
  top?: boolean;
  /** With the sentence about its data. */
  noted?: boolean;
  /** "Fig. 02": the frame then numbers the drawing and holds that sentence, too. */
  figure?: string;
  /** Takes the place of another drawing (VizStage). */
  fresh?: boolean;
  className?: string;
}

export function Viz({ slug, top = false, noted = top, figure, fresh = false, className }: Props) {
  const { title, note, alt } = visuals[slug];
  const { draw, play: build } = scenes[slug];
  const stage = useRef<HTMLDivElement>(null);
  const player = useRef<{ hold: (on: boolean) => void; end: () => void }>();
  const [held, setHeld] = useState(false);
  // How it starts is decided when it appears. At the top of a page the finished picture stands for a moment first.
  const start = useRef({ fresh, wait: noted ? 1 : 0 });
  const { motion } = usePrefs();

  useEffect(() => {
    if (!motion || document.documentElement.dataset.motion === "off") return;
    let gone = false;
    void import("./play").then(({ play }) => {
      if (!gone) player.current = play(stage.current!, build, setHeld, start.current);
    });
    return () => {
      gone = true;
      player.current?.end();
      player.current = undefined;
      setHeld(false);
    };
  }, [motion, build]);

  const hold = () => {
    player.current?.hold(!held);
    setHeld(!held);
  };
  const drawing = (
    <figure className={cn("viz", top && "viz-travel", className)} data-viz={slug}>
      <div className="viz-bar">
        <figcaption className={cn(figure && "viz-marked")}>{title}</figcaption>
        {figure && <span className="viz-figure tabular">{figure}</span>}
        <button type="button" className="viz-hold no-print" onClick={hold} aria-label={held ? `Play the animation: ${title}` : `Pause the animation: ${title}`}>
          {held ? <Play className="h-4 w-4" aria-hidden="true" /> : <Pause className="h-4 w-4" aria-hidden="true" />}
        </button>
      </div>
      <div ref={stage} className="viz-stage" role="img" aria-label={alt}>
        {/* aria-hidden: the label above says what the parts show. */}
        <div className="viz-in" aria-hidden="true">
          {draw()}
        </div>
      </div>
      {figure && <p className="viz-foot">{note}</p>}
    </figure>
  );
  if (!noted || figure) return drawing;
  return (
    <div>
      {drawing}
      <p className="mt-3 text-small text-quiet">{note}</p>
    </div>
  );
}
