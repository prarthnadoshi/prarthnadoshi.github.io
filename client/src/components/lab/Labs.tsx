import { useState, type KeyboardEvent, type MouseEvent } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { labEntries } from "@shared/content/lab";
import type { LabEntry, ModelId } from "@shared/content/model";
import { LinkList, split } from "@/components/site/parts";
import { withTransition } from "@/lib/motion";
import { setHash, useHash } from "@/lib/nav";
import { glideTo } from "@/lib/smooth";
import { cn } from "@/lib/utils";
import { Model } from ".";
import { CancellationCurve } from "./BuckScope";
import "./labs.css";

/** The tab that a key leads to, counted from the one in focus. */
const keys: Record<string, (at: number) => number> = {
  ArrowRight: (at) => (at + 1) % labEntries.length,
  ArrowLeft: (at) => (at || labEntries.length) - 1,
  Home: () => 0,
  End: () => labEntries.length - 1,
};

/**
 * A tab for every live model, and the chosen one below. The address names it (/research#buck), so a link can open any of
 * them. Without scripts the tabs are links and the models stand one under the other (labs.css).
 */
export function Labs() {
  const [open, setOpen] = useState<ModelId>(labEntries[0].id);
  const named = useHash();
  const asked = labEntries.find((e) => e.id === named)?.id;
  if (asked && asked !== open) setOpen(asked);

  const show = (id: ModelId) => withTransition(() => setHash(id, { replace: true }));
  const press = (e: MouseEvent, id: ModelId) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    show(id);
  };
  /** From the edge of one lab to the start of another, which comes into sight with its tab. */
  const travel = (e: MouseEvent, id: ModelId) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    withTransition(() => {
      setHash(id, { replace: true });
      const tab = document.getElementById(`tab-${id}`)!;
      if (tab.parentElement!.getBoundingClientRect().top < 80) glideTo(document.getElementById(id)!, false);
      tab.focus({ preventScroll: true });
    });
  };
  const step = (e: KeyboardEvent<HTMLAnchorElement>, at: number) => {
    const to = keys[e.key]?.(at);
    if (to === undefined) return;
    e.preventDefault();
    show(labEntries[to].id);
    (e.currentTarget.parentElement!.children[to] as HTMLElement).focus();
  };

  return (
    <>
      <div role="tablist" aria-label="Live models" className="lab-tabs mt-9 md:mt-11">
        {labEntries.map((e, i) => (
          <a
            key={e.id}
            id={`tab-${e.id}`}
            role="tab"
            href={`#${e.id}`}
            aria-selected={e.id === open}
            aria-controls={e.id}
            tabIndex={e.id === open ? 0 : -1}
            className="lab-tab tabular"
            onClick={(event) => press(event, e.id)}
            onKeyDown={(event) => step(event, i)}
          >
            {`0${i + 1}`} <span className="ml-0.5">{e.tab}</span>
          </a>
        ))}
      </div>
      {labEntries.map((e, i) => (
        <div key={e.id} id={e.id} role="tabpanel" aria-labelledby={`tab-${e.id}`} data-closed={e.id !== open || undefined} className="lab-panel">
          <Lab entry={e} at={i} travel={travel} />
        </div>
      ))}
    </>
  );
}

type Travel = (e: MouseEvent, id: ModelId) => void;

const isLast = (at: number) => at === labEntries.length - 1;

/** The way to the next lab, a light beside the card. The last lab leads back to the one before it. */
function WayOn({ at, travel }: { at: number; travel: Travel }) {
  const last = isLast(at);
  const to = labEntries[last ? at - 1 : at + 1];
  const Arrow = last ? ArrowLeft : ArrowRight;
  return (
    <div className="lab-way no-print">
      <a href={`#${to.id}`} onClick={(e) => travel(e, to.id)} className="lab-step">
        <Arrow aria-hidden="true" />
        <span>{last ? "Previous" : "Next"}</span>
        <span className="sr-only"> lab: {to.tab}</span>
      </a>
    </div>
  );
}

/** One model with what it shows, how it is computed and where the idea is used. */
function Lab({ entry: e, at, travel }: { entry: LabEntry; at: number; travel: Travel }) {
  return (
    <>
      <div className={`${split} gap-y-5 pb-9`}>
        <h2 className="text-h2">{e.title}</h2>
        <div className="space-y-4">
          {e.text.map((t) => (
            <p key={t}>{t}</p>
          ))}
        </div>
      </div>
      <div className={cn("lab-stage", isLast(at) && "back")}>
        <Model id={e.id} />
        <WayOn at={at} travel={travel} />
      </div>
      <div className="mt-8 grid gap-x-16 gap-y-5 md:grid-cols-2">
        <p className="ruled pt-5">
          <strong>How it is computed.</strong> {e.method}
        </p>
        <p className="ruled pt-5">
          <strong>The work behind it.</strong> <LinkList links={e.usedIn} />.
        </p>
      </div>
      {e.id === "buck" && (
        <div className="mt-10">
          <CancellationCurve />
        </div>
      )}
    </>
  );
}
