import { useEffect } from "react";
import { usePrefs } from "@/app/providers";
import { setSmooth, smooth } from "@/lib/smooth";

/** Turns the steps of a mouse wheel into one movement. Touch, keyboard and scroll bar stay the browser's own. */
export function Smooth({ paused }: { /** A dialog is open: the page under it stands still. */ paused: boolean }) {
  const { motion } = usePrefs();
  useEffect(() => {
    if (!motion || document.documentElement.dataset.motion === "off" || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let gone = false;
    void import("lenis").then(({ default: Lenis }) => {
      if (gone) return;
      setSmooth(new Lenis({ autoRaf: true, lerp: 0.14, wheelMultiplier: 1, prevent: (node) => !!node.closest("[role=dialog], [data-scrolls]") }));
    });
    return () => {
      gone = true;
      smooth()?.destroy();
      setSmooth(null);
    };
  }, [motion]);
  useEffect(() => {
    if (paused) smooth()?.stop();
    else smooth()?.start();
  }, [paused]);
  return null;
}
