import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { Viz } from "./Viz";

/** The visual that belongs to the active row of a list beside it. A new one is drawn up over the one before. */
export function VizStage({ slug, className }: { slug: string; className?: string }) {
  const [shown, setShown] = useState([slug]);
  useEffect(() => setShown((s) => (s[s.length - 1] === slug ? s : [s[s.length - 1], slug])), [slug]);
  return (
    <div className={cn("viz-swap", className)}>
      {shown.map((s, i) => (
        <div key={s} data-new={i > 0 || undefined} onAnimationEnd={(e) => i > 0 && e.target === e.currentTarget && setShown((all) => all.slice(-1))}>
          <Viz slug={s} fresh={i > 0} />
        </div>
      ))}
    </div>
  );
}
