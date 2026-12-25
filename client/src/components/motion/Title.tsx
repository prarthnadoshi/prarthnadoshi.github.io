import { useEffect, useRef, type HTMLAttributes } from "react";
import { usePrefs } from "@/app/providers";

/** A section heading. Below the fold and with motion on, it comes up line by line as it scrolls into view (rise.ts). */
export function Title({ as: Tag = "h2", ...rest }: HTMLAttributes<HTMLHeadingElement> & { as?: "h2" | "h3" }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const { motion } = usePrefs();
  useEffect(() => {
    const el = ref.current!;
    if (!motion || document.documentElement.dataset.motion === "off") return;
    let stop = () => {};
    let gone = false;
    void import("./rise").then(({ riseWhenSeen }) => {
      if (!gone) stop = riseWhenSeen(el);
    });
    return () => {
      gone = true;
      stop();
    };
  }, [motion]);
  return <Tag ref={ref} {...rest} />;
}
