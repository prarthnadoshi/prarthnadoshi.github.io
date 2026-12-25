import { gsap } from "gsap";
import { enter } from "@/lib/stages";

export interface Play {
  tl: gsap.core.Timeline;
  /** The parts of the drawing with this name in data-a. */
  $: (name: string) => Element[];
  /** One unit of the drawing in pixels, down and across; every drawing is 48 units wide and 30 high. */
  u: number;
  ux: number;
}
export type Build = (p: Play) => void;

const ROUNDS = 3;

export interface Start {
  /** Drawn up over another one: it builds itself from the first moment, without showing the finished picture before. */
  fresh?: boolean;
  /** Seconds the finished picture stands before the first round. */
  wait?: number;
}

/**
 * Plays a drawing in a loop while it is on screen. The markup is the finished picture, so without scripts, or with
 * motion off, it stands there complete. Before the first round it fades out. A round starts at more than twice its speed
 * and settles, so the frame is never empty for long, and it ends on the finished picture, held long enough to be read.
 * After three rounds it rests there, so nothing goes on moving beside a text that is being read. It plays again when it
 * comes back on screen or when its button is pressed.
 */
export function play(stage: HTMLElement, build: Build, onRest: (resting: boolean) => void, { fresh = false, wait = 0 }: Start = {}) {
  const inside = stage.firstElementChild as HTMLElement;
  let context: gsap.Context | undefined;
  let tl: gsap.core.Timeline | undefined;
  let [chosen, held, resting, gone, width, round] = [false, false, false, false, 0, 1];

  const rush = () => void gsap.fromTo(tl!, { timeScale: 2.4 }, { timeScale: 1, duration: 1.7, ease: "power1.in", overwrite: true });
  const next = () => {
    round++;
    rush();
  };
  const rest = (on: boolean) => {
    resting = on;
    if (!on) round = 0;
    onRest(on);
  };
  const make = () => {
    if (tl) gsap.killTweensOf(tl);
    context?.revert();
    width = stage.clientWidth;
    context = gsap.context((self) => {
      tl = gsap.timeline({ paused: true, repeat: -1, onRepeat: next, defaults: { duration: 0.6, ease: "power3.out" } });
      tl.fromTo(inside, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "none" }, 0);
      build({ tl, u: stage.clientHeight / 30, ux: width / 48, $: (name) => self.selector!(`[data-a~="${name}"]`) });
      tl.addLabel("done", ">");
      // One that is no longer the nearest finishes its round and stops on the finished picture.
      tl.call(
        () => {
          if (chosen && round < ROUNDS) return;
          tl!.pause();
          if (chosen) rest(true);
        },
        undefined,
        "done+=0.1",
      );
      tl.to(inside, { opacity: 0, duration: 0.3, ease: "none" }, "done+=3");
    }, stage);
  };

  const run = (now: boolean, seen: boolean) => {
    if (!seen && resting) rest(false);
    if (now === chosen && seen) return;
    chosen = now;
    if (held || resting || gone) return;
    if (!now) {
      if (!seen) tl?.pause();
      return;
    }
    if (tl) return void tl.play();
    gsap.to(inside, { opacity: 0, duration: fresh ? 0 : 0.25, delay: wait, ease: "none", overwrite: true, onComplete: begin });
    [fresh, wait] = [false, 0];
  };
  const begin = () => {
    if (gone) return;
    // Left or paused in the meantime: the finished picture stays.
    if (!chosen || held) return finished();
    make();
    tl!.play(0);
    rush();
  };
  const finished = () => {
    gsap.killTweensOf(inside);
    inside.style.opacity = "";
  };

  if (fresh) {
    inside.style.opacity = "0";
    // Not the nearest one on screen, so it does not start: show it complete.
    gsap.delayedCall(0.5, () => !tl && !gone && finished());
  }

  const leave = enter({ el: stage, run });
  const resized = new ResizeObserver(() => {
    if (!tl || Math.abs(stage.clientWidth - width) < 2) return;
    const [time, still] = [tl.time(), tl.paused()];
    make();
    tl.time(time);
    if (!still) tl.play();
  });
  resized.observe(stage);

  return {
    hold(on: boolean) {
      held = on;
      if (resting) rest(false);
      if (on && !tl) finished();
      else if (on) tl!.pause();
      else if (tl) tl.play();
      else if (chosen) {
        chosen = false;
        run(true, true);
      }
    },
    end() {
      gone = true;
      leave();
      resized.disconnect();
      gsap.killTweensOf([inside, tl].filter(Boolean));
      context?.revert();
      inside.style.opacity = "";
    },
  };
}
