import { useId, useMemo } from "react";
import { everyTime, shuffled, stillPossible, triesOf } from "@shared/lab/notes";
import { Choice, Instrument, percent, Reading, ScreenHead, Slider } from "@/components/lab/kit";
import { cn } from "@/lib/utils";
import { useSettings } from "./kit";

/* ---- The reply, and what was saved ---- */

type Happened = "saved" | "lost" | "twice" | "other";
const entries: Record<Happened, { name: string; wrong?: boolean }[]> = {
  saved: [{ name: "Maya" }],
  lost: [],
  twice: [{ name: "Maya" }, { name: "Maya", wrong: true }],
  other: [{ name: "Mia", wrong: true }],
};
const days = ["Wed", "Thu", "Fri"];
/** Other people's bookings, by hour and day. */
const others: Record<string, string> = { "9 Wed": "Ben", "11 Wed": "Ana", "10 Thu": "Leo", "9 Fri": "Sam", "11 Thu": "Eva" };

/** One reply that never changes, beside a calendar that does. */
export function RecordNote({ scene }: { scene: { happened: Happened } }) {
  const [{ happened }, change] = useSettings(scene);
  const good = happened === "saved";
  return (
    <Instrument
      label="The reply of an agent beside the calendar it changed"
      caption="An invented booking. The reply is the same in all four cases."
      screen={
        <div className="grid sm:grid-cols-2">
          <div className="border-screen-line max-sm:border-b sm:border-r">
            <ScreenHead title="The reply" />
            <div className="flex flex-col gap-3 px-5 py-5 text-[1rem] leading-snug sm:min-h-[15.5rem] sm:justify-center md:px-7">
              <p className="max-w-[15rem] self-end rounded-xl rounded-br-sm bg-screen-line px-4 py-2.5">This is Maya. Please book me for Friday at 10.</p>
              <p key={happened} className="note-reply max-w-[15rem] self-start rounded-xl rounded-bl-sm bg-trace-4 px-4 py-2.5 text-white">
                Done. You are booked for Friday at 10.
              </p>
            </div>
          </div>
          <div>
            <ScreenHead title="The calendar" />
            <table className="w-full table-fixed border-collapse text-small sm:h-[15.5rem]">
              <thead>
                <tr>
                  <th className="w-10">
                    <span className="sr-only">Time</span>
                  </th>
                  {days.map((d) => (
                    <th key={d} scope="col" className="py-1.5 font-normal text-screen-quiet">
                      {d}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[9, 10, 11].map((h) => (
                  <tr key={h} className="border-t border-screen-line">
                    <th scope="row" className="pr-1 text-right align-top font-normal text-screen-quiet">
                      {h}
                    </th>
                    {days.map((d) => (
                      <td key={d} className={cn("h-16 border-l border-screen-line p-1", d === "Fri" && h === 10 && "outline outline-2 -outline-offset-2 outline-trace-warm")}>
                        {d === "Fri" && h === 10 ? <Slot key={happened} of={entries[happened]} /> : others[`${h} ${d}`] && <span className="flex h-full items-center justify-center rounded bg-screen-panel text-screen-quiet">{others[`${h} ${d}`]}</span>}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      }
      readings={
        <>
          <Reading label="a test that reads the reply">Passes</Reading>
          <Reading label="a test that reads the calendar">{good ? "Passes" : <span className="text-trace-alert">Fails</span>}</Reading>
        </>
      }
      controls={
        <Choice
          className="sm:col-span-2"
          label="What happened behind the reply"
          value={happened}
          onChange={(v) => change({ happened: v })}
          options={[
            { value: "saved", label: "Saved" },
            { value: "lost", label: "Not saved" },
            { value: "twice", label: "Saved twice" },
            { value: "other", label: "Wrong person" },
          ]}
        />
      }
    />
  );
}

function Slot({ of }: { of: (typeof entries)[Happened] }) {
  if (!of.length) return <span className="note-entry flex h-full items-center justify-center rounded border border-dashed border-trace-alert text-trace-alert">Empty</span>;
  return (
    <span className="flex h-full flex-col gap-0.5">
      {of.map((e, i) => (
        <span key={i} className={cn("note-entry flex flex-1 items-center justify-center rounded font-semibold leading-none", e.wrong ? "bg-trace-alert/20 text-trace-alert" : "bg-trace-1 text-screen")}>
          {e.name}
        </span>
      ))}
    </span>
  );
}

/* ---- The same task, again and again ---- */

const TASKS = 40;
/** Tiles of 80 by 100, ten to a row, with two columns of four dots in each. */
const tile = (t: number) => ({ x: (t % 10) * 80, y: Math.floor(t / 10) * 100 });
const box = (t: number) => `M${tile(t).x + 14} ${tile(t).y + 5}h52a9 9 0 0 1 9 9v72a9 9 0 0 1-9 9h-52a9 9 0 0 1-9-9v-72a9 9 0 0 1 9-9z`;
const spot = (t: number, k: number) => ({ x: tile(t).x + (k % 2 ? 53 : 27), y: tile(t).y + 20 + 20 * Math.floor(k / 2) });

/** Forty tasks with every try drawn. A tile stays lit while all of its tries worked. */
export function RunsNote({ scene }: { scene: { once: number; tries: number } }) {
  const [{ once, tries }, change] = useSettings(scene, ["once", "tries"]);
  const all = useMemo(() => triesOf(TASKS, tries, once / 100), [once, tries]);
  const lit = all.map((t) => t.every(Boolean));
  const pick = (test: (t: number, k: number) => boolean, draw: (p: { x: number; y: number }) => string) =>
    all.flatMap((_, t) => Array.from({ length: 8 }, (_, k) => (test(t, k) ? draw(spot(t, k)) : ""))).join("");
  const dot = (p: { x: number; y: number }) => `M${p.x} ${p.y}h.01`;
  const count = lit.filter(Boolean).length;
  return (
    <Instrument
      label="Forty tasks, each tried several times"
      caption="Simulated. Every try is independent of the others, which is kinder than real life."
      screen={
        <>
          <ScreenHead title={tries === 1 ? "40 tasks, tried once" : `40 tasks, each tried ${tries} times`} />
          <svg viewBox="-6 -8 812 416" className="block h-auto w-full px-3 py-2 md:px-5" role="img" aria-label={`${count} of 40 tasks worked in every one of ${tries} tries, with ${once}% success in a single try.`} fill="none" strokeLinecap="round">
            <path d={lit.map((l, t) => (l ? box(t) : "")).join("")} className="fill-trace-1/15 stroke-trace-1" strokeWidth="2" />
            <path d={lit.map((l, t) => (l ? "" : box(t))).join("")} className="stroke-screen-line" strokeWidth="2" />
            <path d={pick((_, k) => k >= tries, dot)} className="stroke-screen-line" strokeWidth="9" />
            <path d={pick((t, k) => k < tries && lit[t], dot)} className="stroke-trace-1" strokeWidth="13" />
            <path d={pick((t, k) => k < tries && !lit[t] && all[t][k], dot)} className="stroke-trace-3" strokeWidth="13" />
            {/* A failed try is a cross as well as another color. */}
            <path d={pick((t, k) => k < tries && !all[t][k], (p) => `M${p.x - 6} ${p.y - 6}l12 12m0-12l-12 12`)} className="stroke-trace-alert" strokeWidth="4" />
          </svg>
        </>
      }
      readings={
        <>
          <Reading label="tasks worked every time">
            {count} of {TASKS}
          </Reading>
          <Reading label={tries === 1 ? "expected from one try" : `expected from ${tries} tries in a row`}>{percent(everyTime(once / 100, tries))}</Reading>
        </>
      }
      controls={
        <>
          <Slider label="Tries per task" min={1} max={8} value={tries} onChange={(v) => change({ tries: v })} text={String(tries)} />
          <Slider label="Success in one try" min={50} max={99} value={once} onChange={(v) => change({ once: v })} text={`${once}%`} />
        </>
      }
    />
  );
}

/* ---- What tests without a failure prove ---- */

const order = shuffled(1000, 9);

/** A thousand uses after the tests, with as many failures among them as those tests cannot rule out. */
export function CleanNote({ scene }: { scene: { tests: number } }) {
  const [{ tests }, change] = useSettings(scene, ["tests"]);
  const id = `dots${useId().replace(/\W/g, "")}`;
  const rate = stillPossible(tests);
  const failures = Math.round(1000 * rate);
  return (
    <Instrument
      label="Failures that tests without a failure cannot rule out"
      caption="Simulated, at the upper limit for 95% confidence. The true rate may be lower."
      screen={
        <>
          <ScreenHead title={`The next 1,000 uses, after ${tests} tests without a failure`} />
          <svg viewBox="0 0 1000 400" className="block h-auto w-full px-3 py-3 md:px-5" role="img" aria-label={`Up to ${failures} of the next 1,000 uses could still fail.`}>
            <pattern id={id} width="20" height="20" patternUnits="userSpaceOnUse">
              <circle cx="10" cy="10" r="3.8" className="fill-trace-3" />
            </pattern>
            <rect width="1000" height="400" fill={`url(#${id})`} />
            <path d={order.slice(0, failures).map((i) => `M${10 + 20 * (i % 50)} ${10 + 20 * Math.floor(i / 50)}h.01`).join("")} className="stroke-trace-alert" strokeWidth="13" strokeLinecap="round" />
          </svg>
        </>
      }
      readings={
        <>
          <Reading label="of the next 1,000 uses could fail">{failures}</Reading>
          <Reading label="failure rate that is still possible">{percent(rate, 1)}</Reading>
        </>
      }
      controls={
        <div className="sm:col-span-2">
          <Slider label="Tests without a failure" min={10} max={600} step={10} value={tests} onChange={(v) => change({ tests: v })} text={String(tests)} />
        </div>
      }
    />
  );
}
