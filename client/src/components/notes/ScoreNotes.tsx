import { useMemo } from "react";
import { actFrom, calibration, cases, costAt } from "@shared/lab/notes";
import { Choice, Instrument, LineKey, percent, Reading, ScreenHead, Slider } from "@/components/lab/kit";
import { useSettings } from "./kit";

const W = 640;

/* ---- What the model says, and how often it is right ---- */

const H = 300;
const x = (said: number) => 24 + ((said - 0.5) / 0.5) * (W - 48);
/** From 40% at the bottom to 100% at the top. */
const y = (right: number) => H - 14 - ((right - 0.4) / 0.6) * (H - 28);

/** A reliability diagram of simulated answers, with the one number that can straighten it. */
export function CalibrationNote({ scene }: { scene: { temperature: number; room: "known" | "new" } }) {
  const [{ temperature, room }, change] = useSettings(scene, ["temperature"]);
  const c = useMemo(() => calibration(temperature / 10, room === "new"), [temperature, room]);
  const groups = c.groups.filter((g) => g.n > 20);
  return (
    <Instrument
      label="Stated confidence against how often the model was right"
      caption="Simulated: 6,000 answers, in ten groups by confidence. A larger dot holds more answers."
      screen={
        <>
          <ScreenHead>
            <LineKey stroke="stroke-trace-warm" dashed>
              As often as it says
            </LineKey>
            <LineKey stroke="stroke-trace-alert">The gap</LineKey>
          </ScreenHead>
          <div className="relative">
            <span className="absolute left-4 text-small text-screen-quiet" style={{ top: `${(100 * (y(1) + 5)) / H}%` }}>
              Right every time
            </span>
            <span className="absolute right-4 -translate-y-full text-small text-screen-quiet" style={{ top: `${(100 * (y(0.5) - 3)) / H}%` }}>
              Right half the time
            </span>
            <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full lg:max-h-[38svh]" role="img" aria-label={`The model says ${percent(c.said)} on average and is right ${percent(c.right)} of the time.`} fill="none">
            {[0.5, 0.6, 0.7, 0.8, 0.9, 1].map((v) => (
              <path key={v} d={`M${x(v)} 0V${H}M0 ${y(v)}H${W}`} className="stroke-screen-line" strokeWidth="1" strokeOpacity="0.8" />
            ))}
            <path d={`M${x(0.5)} ${y(0.5)}L${x(1)} ${y(1)}`} className="stroke-trace-warm" strokeWidth="2.5" strokeDasharray="8 7" />
            <path d={groups.map((g) => `M${x(g.said).toFixed(1)} ${y(g.said).toFixed(1)}V${y(g.right).toFixed(1)}`).join("")} className="stroke-trace-alert" strokeWidth="5" strokeLinecap="round" />
            {groups.map((g) => (
              <circle key={g.said} cx={x(g.said).toFixed(1)} cy={y(g.right).toFixed(1)} r={(4 + Math.sqrt(g.n) / 4.4).toFixed(1)} className="fill-trace-1 stroke-screen" strokeWidth="2" />
            ))}
            </svg>
          </div>
          <div className="flex justify-between border-t border-screen-line px-4 py-1.5 text-small text-screen-quiet">
            <span>It says 50%</span>
            <span>It says 100%</span>
          </div>
        </>
      }
      readings={
        <>
          <Reading label="is what it says, on average">{percent(c.said)}</Reading>
          <Reading label="is how often it is right">{percent(c.right)}</Reading>
          <Reading label="average gap">{percent(c.error)}</Reading>
        </>
      }
      controls={
        <>
          <Choice
            label="Where it is used"
            value={room}
            onChange={(v) => change({ room: v })}
            options={[
              { value: "known", label: "Known room" },
              { value: "new", label: "New room" },
            ]}
          />
          <Slider label="Temperature" min={10} max={40} value={temperature} onChange={(v) => change({ temperature: v })} text={(temperature / 10).toFixed(1)} />
        </>
      }
    />
  );
}

/* ---- Where to act ---- */

/** Cases stacked in 40 groups by probability. */
const stacked = (() => {
  const tall = Array(40).fill(0);
  return cases.map(({ p, is }) => {
    const bin = Math.min(39, Math.floor(p * 40));
    return { p, is, x: 8 + 16 * bin, y: 224 - 8.6 * tall[bin]++ };
  });
})();

/** Two hundred cases with a probability each. The limit decides which ones raise an alarm, and what the mistakes cost. */
export function ThresholdNote({ scene }: { scene: { miss: number; limit: number } }) {
  const [{ miss, limit }, change] = useSettings(scene, ["miss", "limit"]);
  const now = costAt(limit / 100, miss);
  const best = actFrom(miss);
  const dots = (test: (c: (typeof stacked)[number]) => boolean, draw = (c: { x: number; y: number }) => `M${c.x} ${c.y.toFixed(1)}h.01`) => stacked.filter(test).map(draw).join("");
  const acts = (c: { p: number }) => c.p >= limit / 100;
  return (
    <Instrument
      label="Where to set the limit for an alarm"
      caption="Simulated cases whose probabilities are right. The cost counts one false alarm as 1."
      screen={
        <>
          <ScreenHead>
            <span className="inline-flex items-center gap-2">
              <span aria-hidden="true" className="h-3 w-3 rounded-full border-2 border-trace-warm" />
              False alarm
            </span>
            <span className="inline-flex items-center gap-2">
              <svg aria-hidden="true" viewBox="0 0 12 12" className="h-3 w-3 stroke-trace-alert" strokeWidth="2.6" strokeLinecap="round">
                <path d="M2 2l8 8M10 2l-8 8" />
              </svg>
              Missed
            </span>
          </ScreenHead>
          <div className="relative">
            <svg viewBox={`0 0 ${W} 236`} className="block h-auto w-full lg:max-h-[34svh]" role="img" aria-label={`With an alarm from ${limit}%, 100 cases bring ${now.alarms.toFixed(0)} false alarms and ${now.misses.toFixed(0)} misses.`} fill="none" strokeLinecap="round">
              <rect x={(W * limit) / 100} width={W - (W * limit) / 100} height="236" className="fill-trace-1/10" />
              <path d={dots((c) => !acts(c) && !c.is)} className="stroke-screen-quiet" strokeOpacity="0.45" strokeWidth="6" />
              <path d={dots((c) => acts(c) && c.is)} className="stroke-trace-1" strokeWidth="7.4" />
              {/* A false alarm is a ring and a miss a cross, as well as another color. */}
              <path d={dots((c) => acts(c) && !c.is, (c) => `M${c.x - 2.9} ${c.y.toFixed(1)}a2.9 2.9 0 1 0 5.8 0a2.9 2.9 0 1 0-5.8 0`)} className="stroke-trace-warm" strokeWidth="2" />
              <path d={dots((c) => !acts(c) && c.is, (c) => `M${c.x - 3.6} ${(c.y - 3.6).toFixed(1)}l7.2 7.2m0-7.2l-7.2 7.2`)} className="stroke-trace-alert" strokeWidth="2.6" />
              <path d={`M${(W * limit) / 100} 0V236`} className="stroke-screen-ink" strokeWidth="2.5" />
              <path d={`M${(W * best).toFixed(1)} 236l-8-12h16z`} className="fill-trace-warm" />
            </svg>
          </div>
          <div className="flex justify-between border-t border-screen-line px-4 py-1.5 text-small text-screen-quiet">
            <span>Sure it is nothing</span>
            <span className="inline-flex items-center gap-2 text-screen-ink">
              <span aria-hidden="true" className="h-0 w-0 border-x-[6px] border-b-[9px] border-x-transparent border-b-trace-warm" />
              Cheapest limit
            </span>
            <span>Sure it is something</span>
          </div>
        </>
      }
      readings={
        <>
          <Reading label="false alarms in 100 cases">{now.alarms.toFixed(0)}</Reading>
          <Reading label="misses in 100 cases">{now.misses.toFixed(1)}</Reading>
          <Reading label="what they cost">{now.cost.toFixed(0)}</Reading>
        </>
      }
      controls={
        <>
          <Slider label="A miss costs" min={1} max={20} value={miss} onChange={(v) => change({ miss: v })} text={miss === 1 ? "1 false alarm" : `${miss} false alarms`} />
          <Slider label="Alarm from" min={2} max={98} value={limit} onChange={(v) => change({ limit: v })} text={`${limit}%`} />
        </>
      }
    />
  );
}
