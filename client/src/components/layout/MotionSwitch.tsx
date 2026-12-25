import { usePrefs } from "@/app/providers";
import { cn } from "@/lib/utils";

/** Turns all movement on the site on or off. It starts from the system's own setting. */
export function MotionSwitch({ className }: { className?: string }) {
  const { motion, setMotion } = usePrefs();
  return (
    <button type="button" role="switch" aria-checked={motion} onClick={() => setMotion(!motion)} className={cn("motion-switch", className)}>
      <span aria-hidden="true" className="motion-track" />
      Animations
    </button>
  );
}
