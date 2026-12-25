import { useEffect, useRef, useState, type ReactNode } from "react";
import { person } from "@shared/content/person";
import { usePrefs } from "@/app/providers";
import { Picture } from "@/components/media/Figure";
import { cn } from "@/lib/utils";
import "./studio.css";

/**
 * The portrait in its studio. The gray wall behind the person runs on across the whole page, and the text stands in
 * front of it. On the home page (`pinned`) it fills the first screen. A soft light follows the mouse.
 */
export function Studio({ children, pinned = false, className }: { children: ReactNode; pinned?: boolean; className?: string }) {
  const wall = useRef<HTMLDivElement>(null);
  const light = useRef<HTMLDivElement>(null);
  const edge = useRef<HTMLSpanElement>(null);
  const { motion } = usePrefs();
  /**
   * The header over the wall (index.css, .site-header): only words while the wall stands still, and the color of the
   * wall as soon as the portrait and the text move up behind it.
   */
  const [under, setUnder] = useState(true);
  const [still, setStill] = useState(true);

  useEffect(() => {
    const behind = new IntersectionObserver(([seen]) => setUnder(seen.isIntersecting), { rootMargin: "-72px 0px -90% 0px" });
    behind.observe(wall.current!.parentElement!);
    const moved = new IntersectionObserver(([seen]) => setStill(seen.intersectionRatio > 0.5), { threshold: [0, 0.5, 1] });
    moved.observe(edge.current!);
    return () => {
      behind.disconnect();
      moved.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!motion || document.documentElement.dataset.motion === "off" || !window.matchMedia("(hover: hover) and (min-width: 1024px)").matches) return;
    const area = wall.current!.parentElement!;
    let gone = false;
    let leave = () => {};
    void import("gsap").then(({ gsap }) => {
      if (gone) return;
      const x = gsap.quickTo(light.current, "x", { duration: 0.9, ease: "power3" });
      const y = gsap.quickTo(light.current, "y", { duration: 0.9, ease: "power3" });
      const follow = (e: PointerEvent) => {
        x(e.clientX);
        y(e.clientY - wall.current!.getBoundingClientRect().top);
        light.current!.dataset.on = "true";
      };
      area.addEventListener("pointermove", follow, { passive: true });
      leave = () => area.removeEventListener("pointermove", follow);
    });
    return () => {
      gone = true;
      leave();
    };
  }, [motion]);

  return (
    <section aria-label={person.name} data-under-header={under ? (still ? "clear" : "wall") : undefined} className={cn("studio on-dark", pinned && "studio-pinned", className)}>
      <div ref={wall} className="studio-wall">
        <span ref={edge} className="absolute left-0 top-0 h-4 w-px" aria-hidden="true" />
        <div className="studio-photo">
          <Picture base="/images/studio" widths={[480, 800, 1600]} width={800} height={800} alt={`Portrait of ${person.name}`} sizes="(min-width: 1024px) min(100svh - 4.5rem, 50vw, max(56rem, 70svh)), min(100vw, 60svh, 34rem)" eager />
        </div>
        <div ref={light} className="studio-light" aria-hidden="true" />
        <div className="studio-dusk" aria-hidden="true" />
      </div>
      {pinned && <div className="studio-curtain" aria-hidden="true" />}
      <div className="studio-text">{children}</div>
    </section>
  );
}

/** A headline whose words come up one after the other as the page opens. `from` counts the words before this part. */
export function Rising({ children, from = 0 }: { children: string; from?: number }) {
  return (
    <>
      {children.split(" ").map((word, i) => (
        <span key={i}>
          {i > 0 && " "}
          <span className="word">
            <span style={{ "--i": from + i } as React.CSSProperties}>{word}</span>
          </span>
        </span>
      ))}
    </>
  );
}
